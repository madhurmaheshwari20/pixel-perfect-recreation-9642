/**
 * Orchestrates one phone call on the Parent view: demo playback or live mic,
 * Raksha listening, offline + optional AI detection, the danger alarm,
 * the family alert and the spoken explanation after the call.
 */
import { useCallback, useEffect, useRef, useState } from "react";

import { askAi, AI_ALERT_CONFIDENCE } from "@/lib/raksha/ai-detector";
import { emit, newId, publishAlert, subscribe, type CallStatus } from "@/lib/raksha/alert-sync";
import {
  getScript,
  PRACTICE_SCRIPT_ID,
  type DemoScript,
  type Speaker,
} from "@/lib/raksha/demo-scripts";
import { detectScam, type Detection, type ScamType } from "@/lib/raksha/detector";
import { copyFor, guardianSummary, SAFE_SPOKEN, SAFE_SPOKEN_ROMAN } from "@/lib/raksha/explain";
import { DEFAULT_PEOPLE, enabledRecipients, loadPeople, type Person } from "@/lib/raksha/people";
import {
  DEFAULT_AI_SETTINGS,
  hasAiKey,
  loadAiSettings,
  type AiSettings,
} from "@/lib/raksha/settings";
import {
  speakHindi,
  startListening,
  stopSpeaking,
  vibrateDanger,
  warmUpVoices,
  type Listener,
} from "@/lib/raksha/speech";

export type CallPhase = "idle" | "ringing" | "in-call" | "ended";
export type CallMode = "demo" | "live";
export type AiStatus = "no-key" | "ready" | "checking" | "error";

export interface HeardLine {
  id: number;
  speaker: Speaker | "mic";
  text: string;
}

export interface Danger {
  scamType: ScamType | null;
  confidence: number;
  source: "rules" | "ai";
  reason: string;
}

export interface CallOutcome {
  isScam: boolean;
  listened: boolean;
  scamType: ScamType | null;
  spoken: string;
  spokenRoman: string;
  alertedFamily: string[];
}

const AI_INTERVAL_MS = 4000;
const NOT_LISTENED_SPOKEN = "रक्षा ने ये कॉल नहीं सुनी। अगली बार शक हो, तो रक्षा बटन दबाइए।";
const NOT_LISTENED_ROMAN =
  "Raksha ne ye call nahi suni. Agli baar shak ho, to Raksha button dabaiye.";

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(t);
      resolve();
    });
  });

export function useCallSession() {
  const [people, setPeople] = useState<Person[]>(DEFAULT_PEOPLE);
  const [personId, setPersonId] = useState("mummy");
  const [phase, setPhase] = useState<CallPhase>("idle");
  const [mode, setMode] = useState<CallMode>("demo");
  const [script, setScript] = useState<DemoScript | null>(null);
  const [practice, setPractice] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState<HeardLine[]>([]);
  const [interim, setInterim] = useState("");
  const [detection, setDetection] = useState<Detection | null>(null);
  const [danger, setDanger] = useState<Danger | null>(null);
  const [aiSettings, setAiSettings] = useState<AiSettings>(DEFAULT_AI_SETTINGS);
  const [aiStatus, setAiStatus] = useState<AiStatus>("no-key");
  const [micError, setMicError] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [outcome, setOutcome] = useState<CallOutcome | null>(null);

  // Refs mirror state for async loops and event handlers.
  const listeningRef = useRef(false);
  const everListenedRef = useRef(false);
  const heardTextRef = useRef<string[]>([]);
  const lineIdRef = useRef(0);
  const dangerRef = useRef<Danger | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const listenerRef = useRef<Listener | null>(null);
  const phaseRef = useRef<CallPhase>("idle");
  const scriptRef = useRef<DemoScript | null>(null);
  const practiceRef = useRef(false);
  const speakerRef = useRef(true);
  const lastAiTextRef = useRef("");
  const personRef = useRef<Person | undefined>(undefined);

  const person = people.find((p) => p.id === personId) ?? people[0];
  personRef.current = person;
  phaseRef.current = phase;
  speakerRef.current = speakerOn;

  // Browser-only state loads after hydration.
  useEffect(() => {
    setPeople(loadPeople());
    const ai = loadAiSettings();
    setAiSettings(ai);
    setAiStatus(hasAiKey(ai) ? "ready" : "no-key");
    warmUpVoices();
  }, []);

  const sendStatus = useCallback((state: CallStatus["state"]) => {
    const p = personRef.current;
    if (p) emit({ type: "call-status", status: { personId: p.id, state, at: Date.now() } });
  }, []);

  const raiseDanger = useCallback(
    (d: Danger) => {
      if (dangerRef.current) return;
      dangerRef.current = d;
      setDanger(d);
      vibrateDanger();
      sendStatus("danger");
      const p = personRef.current;
      if (!p) return;
      publishAlert({
        id: newId(),
        personId: p.id,
        personName: p.name,
        callerNumber: scriptRef.current?.callerNumber ?? "Unknown number",
        at: Date.now(),
        scamType: d.scamType,
        scamLabel: copyFor(d.scamType).labelEn,
        summary: guardianSummary(d.scamType, p.name, d.source === "ai" ? d.reason : undefined),
        confidence: d.confidence,
        source: d.source,
        practice: practiceRef.current,
        sentTo: enabledRecipients(p).map((r) => r.name),
      });
    },
    [sendStatus],
  );

  /** A line Raksha actually heard: show it and run the offline rules on everything heard so far. */
  const hear = useCallback(
    (speaker: HeardLine["speaker"], text: string) => {
      if (!text) return;
      heardTextRef.current.push(text);
      lineIdRef.current += 1;
      const id = lineIdRef.current;
      setHeard((prev) => [...prev, { id, speaker, text }]);
      const result = detectScam(heardTextRef.current.join(" "));
      setDetection(result);
      if (result.isScam) {
        raiseDanger({
          scamType: result.scamType,
          confidence: result.confidence,
          source: "rules",
          reason: result.matched.map((m) => m.label).join(", "),
        });
      }
    },
    [raiseDanger],
  );

  const stopMic = useCallback(() => {
    listenerRef.current?.stop();
    listenerRef.current = null;
    setInterim("");
  }, []);

  const startRakshaListening = useCallback(
    (callMode: CallMode) => {
      if (listeningRef.current) return;
      listeningRef.current = true;
      everListenedRef.current = true;
      setListening(true);
      sendStatus(dangerRef.current ? "danger" : "listening");
      if (callMode === "live") {
        setMicError(null);
        listenerRef.current = startListening({
          onFinal: (t) => hear("mic", t),
          onInterim: setInterim,
          onError: (msg) => setMicError(msg),
        });
      }
    },
    [hear, sendStatus],
  );

  const stopRakshaListening = useCallback(() => {
    listeningRef.current = false;
    setListening(false);
    stopMic();
    sendStatus(dangerRef.current ? "danger" : "on-call");
  }, [sendStatus, stopMic]);

  const finishCall = useCallback(() => {
    if (phaseRef.current !== "in-call") return;
    abortRef.current?.abort();
    abortRef.current = null;
    stopMic();
    stopSpeaking();
    listeningRef.current = false;
    setListening(false);
    phaseRef.current = "ended";
    setPhase("ended");
    sendStatus("idle");

    const d = dangerRef.current;
    const listened = everListenedRef.current;
    const copy = copyFor(d?.scamType ?? null);
    const p = personRef.current;
    const result: CallOutcome = d
      ? {
          isScam: true,
          listened,
          scamType: d.scamType,
          spoken: copy.spoken,
          spokenRoman: copy.spokenRoman,
          alertedFamily: p ? enabledRecipients(p).map((r) => r.name) : [],
        }
      : {
          isScam: false,
          listened,
          scamType: null,
          spoken: listened ? SAFE_SPOKEN : NOT_LISTENED_SPOKEN,
          spokenRoman: listened ? SAFE_SPOKEN_ROMAN : NOT_LISTENED_ROMAN,
          alertedFamily: [],
        };
    setOutcome(result);
    // Give the call audio a moment to stop before Raksha speaks.
    setTimeout(() => void speakHindi(result.spoken, { rate: 0.9 }), 500);
  }, [sendStatus, stopMic]);

  const resetCall = useCallback(() => {
    heardTextRef.current = [];
    lineIdRef.current = 0;
    dangerRef.current = null;
    everListenedRef.current = false;
    listeningRef.current = false;
    lastAiTextRef.current = "";
    setHeard([]);
    setInterim("");
    setDetection(null);
    setDanger(null);
    setListening(false);
    setMicError(null);
    setMuted(false);
    setOutcome(null);
  }, []);

  const playScript = useCallback(
    async (s: DemoScript, signal: AbortSignal) => {
      await sleep(900, signal);
      for (const line of s.lines) {
        if (signal.aborted) return;
        if (listeningRef.current) hear(line.speaker, line.text);
        // Keep each line on screen long enough to read, even when a device has no Hindi voice.
        const minMs = Math.min(4000, Math.max(1500, line.text.length * 55));
        await Promise.all([
          speakHindi(line.text, {
            pitch: line.speaker === "caller" ? 0.85 : 1.3,
            rate: line.speaker === "caller" ? 1.0 : 0.9,
            volume: speakerRef.current ? 1 : 0.35,
            signal,
          }),
          sleep(minMs, signal),
        ]);
        await sleep(350, signal);
      }
      if (signal.aborted) return;
      // The caller hangs up once the script is over.
      await sleep(1500, signal);
      if (!signal.aborted) finishCall();
    },
    [finishCall, hear],
  );

  const startDemo = useCallback(
    (scriptId: string, opts: { practice?: boolean } = {}) => {
      const s = getScript(scriptId);
      if (!s) return;
      stopSpeaking();
      resetCall();
      const ai = loadAiSettings();
      setAiSettings(ai);
      setAiStatus(hasAiKey(ai) ? "ready" : "no-key");
      scriptRef.current = s;
      practiceRef.current = opts.practice ?? false;
      setScript(s);
      setPractice(opts.practice ?? false);
      setMode("demo");
      setStartedAt(Date.now());
      phaseRef.current = "in-call";
      setPhase("in-call");
      sendStatus("on-call");
      if (personRef.current?.autoGuard) startRakshaListening("demo");
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      void playScript(s, ctrl.signal);
    },
    [playScript, resetCall, sendStatus, startRakshaListening],
  );

  const startLive = useCallback(() => {
    stopSpeaking();
    resetCall();
    const ai = loadAiSettings();
    setAiSettings(ai);
    setAiStatus(hasAiKey(ai) ? "ready" : "no-key");
    scriptRef.current = null;
    practiceRef.current = false;
    setScript(null);
    setPractice(false);
    setMode("live");
    setStartedAt(Date.now());
    phaseRef.current = "in-call";
    setPhase("in-call");
    sendStatus("on-call");
    if (personRef.current?.autoGuard) startRakshaListening("live");
  }, [resetCall, sendStatus, startRakshaListening]);

  const toggleListening = useCallback(() => {
    if (phaseRef.current !== "in-call") return;
    if (listeningRef.current) stopRakshaListening();
    else startRakshaListening(mode);
  }, [mode, startRakshaListening, stopRakshaListening]);

  const answerPractice = useCallback(
    () => startDemo(PRACTICE_SCRIPT_ID, { practice: true }),
    [startDemo],
  );

  const ringPractice = useCallback(() => {
    if (phaseRef.current === "in-call") return;
    stopSpeaking();
    resetCall();
    phaseRef.current = "ringing";
    setPhase("ringing");
  }, [resetCall]);

  const backToHome = useCallback(() => {
    stopSpeaking();
    resetCall();
    setScript(null);
    setStartedAt(null);
    phaseRef.current = "idle";
    setPhase("idle");
  }, [resetCall]);

  const replayExplanation = useCallback(() => {
    if (outcome) {
      stopSpeaking();
      void speakHindi(outcome.spoken, { rate: 0.9 });
    }
  }, [outcome]);

  // Optional AI check every few seconds while Raksha is listening.
  useEffect(() => {
    if (phase !== "in-call" || !listening || !hasAiKey(aiSettings)) return;
    const ctrl = new AbortController();
    const tick = async () => {
      const text = heardTextRef.current.join(" ");
      if (!text || text === lastAiTextRef.current || dangerRef.current) return;
      lastAiTextRef.current = text;
      setAiStatus("checking");
      try {
        const v = await askAi(text, aiSettings, ctrl.signal);
        setAiStatus("ready");
        if (v.isScam && v.confidence >= AI_ALERT_CONFIDENCE) {
          raiseDanger({
            scamType: v.scamType,
            confidence: v.confidence,
            source: "ai",
            reason: v.reason,
          });
        }
      } catch {
        if (!ctrl.signal.aborted) setAiStatus("error");
      }
    };
    const id = setInterval(() => void tick(), AI_INTERVAL_MS);
    return () => {
      clearInterval(id);
      ctrl.abort();
    };
  }, [phase, listening, aiSettings, raiseDanger]);

  // Live updates from the Guardian tab: settings changes and practice calls.
  useEffect(
    () =>
      subscribe((event) => {
        if (event.type === "people-updated") setPeople(loadPeople());
        if (event.type === "practice-request") {
          setPersonId(event.personId);
          ringPractice();
        }
      }),
    [ringPractice],
  );

  // Stop everything if the page goes away mid-call.
  useEffect(
    () => () => {
      abortRef.current?.abort();
      listenerRef.current?.stop();
      stopSpeaking();
    },
    [],
  );

  return {
    people,
    person,
    setPersonId,
    phase,
    mode,
    script,
    practice,
    startedAt,
    listening,
    heard,
    interim,
    detection,
    danger,
    aiStatus,
    aiSettings,
    micError,
    muted,
    setMuted,
    speakerOn,
    setSpeakerOn,
    outcome,
    startDemo,
    startLive,
    toggleListening,
    finishCall,
    ringPractice,
    answerPractice,
    backToHome,
    replayExplanation,
  };
}

export type CallSession = ReturnType<typeof useCallSession>;
