/**
 * Thin wrappers over the browser speech APIs. Nothing here records or stores audio:
 * recognition gives us text, synthesis speaks text.
 */

// ---------- Text to speech ----------

let cachedVoice: SpeechSynthesisVoice | null | undefined;

function pickHindiVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  return (
    voices.find((v) => v.lang === "hi-IN" && /google/i.test(v.name)) ??
    voices.find((v) => v.lang === "hi-IN") ??
    voices.find((v) => v.lang.startsWith("hi")) ??
    null
  );
}

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function warmUpVoices(): void {
  if (!canSpeak()) return;
  cachedVoice = pickHindiVoice();
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = pickHindiVoice();
  };
}

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  volume?: number;
  signal?: AbortSignal;
}

/**
 * Speak Hindi text. Always resolves — on end, on error, on abort, or after a
 * time-based fallback (some browsers never fire `onend`, and headless ones have no voices).
 */
export function speakHindi(text: string, opts: SpeakOptions = {}): Promise<void> {
  const estimateMs = Math.max(1800, text.length * 75);
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(finish, estimateMs * 1.3 + 800);
    opts.signal?.addEventListener("abort", () => {
      if (canSpeak()) window.speechSynthesis.cancel();
      finish();
    });

    if (!canSpeak()) {
      clearTimeout(timer);
      setTimeout(finish, estimateMs);
      return;
    }
    if (cachedVoice === undefined) cachedVoice = pickHindiVoice();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "hi-IN";
    if (cachedVoice) u.voice = cachedVoice;
    u.rate = opts.rate ?? 0.95;
    u.pitch = opts.pitch ?? 1;
    u.volume = opts.volume ?? 1;
    u.onend = finish;
    u.onerror = finish;
    window.speechSynthesis.speak(u);
  });
}

export function stopSpeaking(): void {
  if (canSpeak()) window.speechSynthesis.cancel();
}

// ---------- Speech recognition ----------

interface RecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string };
}
interface RecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<RecognitionResultLike>;
}
interface RecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: RecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
type RecognitionCtor = new () => RecognitionLike;

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  return (w["SpeechRecognition"] ?? w["webkitSpeechRecognition"] ?? null) as RecognitionCtor | null;
}

export function canRecognize(): boolean {
  return getRecognitionCtor() !== null;
}

export interface Listener {
  stop(): void;
}

export interface ListenHandlers {
  onFinal: (text: string) => void;
  onInterim: (text: string) => void;
  onError: (message: string) => void;
}

/** Continuous hi-IN recognition that restarts itself when Chrome stops after silence. */
export function startListening(handlers: ListenHandlers): Listener | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    handlers.onError("Is browser mein speech recognition nahi hai. Android Chrome use kijiye.");
    return null;
  }
  let active = true;
  const rec = new Ctor();
  rec.lang = "hi-IN";
  rec.continuous = true;
  rec.interimResults = true;
  rec.onresult = (e) => {
    let interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (!r) continue;
      if (r.isFinal) handlers.onFinal(r[0].transcript.trim());
      else interim += r[0].transcript;
    }
    handlers.onInterim(interim.trim());
  };
  rec.onerror = (e) => {
    if (e.error === "no-speech" || e.error === "aborted") return;
    if (e.error === "not-allowed" || e.error === "service-not-allowed") {
      active = false;
      handlers.onError("Microphone ki permission nahi mili. Browser settings mein allow kijiye.");
      return;
    }
    handlers.onError(`Mic error: ${e.error}`);
  };
  rec.onend = () => {
    if (active) {
      try {
        rec.start();
      } catch {
        /* already started */
      }
    }
  };
  try {
    rec.start();
  } catch {
    handlers.onError("Mic shuru nahi ho paya.");
    return null;
  }
  return {
    stop() {
      active = false;
      rec.onend = null;
      try {
        rec.stop();
      } catch {
        /* ignore */
      }
    },
  };
}

// ---------- Vibration ----------

/** One long alarm pattern (ms on/off) that clearly means "cut the call". */
export const DANGER_VIBRATION = [900, 150, 900, 150, 1600];

export function vibrateDanger(): boolean {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return false;
  return navigator.vibrate(DANGER_VIBRATION);
}
