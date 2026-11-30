import { Mic, MicOff, PhoneOff, Volume2, VolumeX, UserRound, AlertTriangle } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import type { CallSession } from "@/hooks/use-call-session";
import { cn } from "@/lib/utils";

import { RakshaButton } from "./RakshaButton";

function useElapsed(startedAt: number | null): string {
  const [now, setNow] = useState(() => startedAt ?? 0);
  useEffect(() => {
    if (!startedAt) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [startedAt]);
  const secs = startedAt ? Math.max(0, Math.floor((now - startedAt) / 1000)) : 0;
  return `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
}

function CallKey({
  label,
  labelEn,
  active,
  onClick,
  children,
}: {
  label: string;
  labelEn: string;
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={labelEn}
      className="flex flex-col items-center gap-1.5 text-call-foreground"
    >
      <span
        className={cn(
          "grid size-16 place-items-center rounded-full transition-colors",
          active ? "bg-call-foreground text-call" : "bg-call-key",
        )}
      >
        {children}
      </span>
      <span className="text-sm leading-tight" lang="hi">
        {label}
        <span className="block text-xs text-call-muted">{labelEn}</span>
      </span>
    </button>
  );
}

export function CallScreen({ session }: { session: CallSession }) {
  const s = session;
  const elapsed = useElapsed(s.startedAt);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const isDanger = s.danger !== null;
  const rakshaState = isDanger ? "danger" : s.listening ? "listening" : "idle";
  const reasons =
    s.danger?.source === "ai"
      ? [s.danger.reason].filter(Boolean)
      : [...(s.detection?.matched ?? []), ...(s.detection?.urgency ?? [])].map((m) => m.label);

  useEffect(() => {
    transcriptRef.current?.scrollTo({
      top: transcriptRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [s.heard.length, s.interim]);

  return (
    <div
      className={cn(
        "relative flex h-full flex-col overflow-hidden text-call-foreground transition-colors duration-500",
        isDanger ? "bg-danger-call-gradient" : "bg-call-gradient",
      )}
    >
      {/* Caller – left-aligned so the floating Raksha button has room on the right */}
      <div className="shrink-0 px-5 pr-36 pt-6">
        <span className="inline-block rounded-full bg-call-key px-3 py-0.5 text-xs text-call-muted">
          {s.mode === "demo"
            ? s.practice
              ? "अभ्यास · Practice"
              : "नमूना कॉल · Simulated call"
            : "लाइव माइक · Live mic"}
        </span>
        <div className="mt-4 flex items-center gap-3">
          <span className="hidden size-14 shrink-0 place-items-center rounded-full bg-call-key sm:grid">
            <UserRound className="size-8 text-call-muted" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-semibold leading-tight" lang="hi">
              अनजान नंबर
            </h2>
            <p className="text-sm text-call-muted">Unknown caller</p>
          </div>
        </div>
        <p className="mt-3 text-xl tracking-wide">{s.script?.callerNumber ?? "+91 •••• ••••"}</p>
        <p className="font-mono text-lg text-call-muted" aria-label="Call duration">
          {elapsed}
        </p>
      </div>

      {/* Danger message */}
      {isDanger && (
        <div className="mt-4 min-h-0 flex-1 overflow-y-auto px-4 pb-4">
          <div
            role="alert"
            className="rounded-3xl bg-danger px-5 py-4 text-center text-danger-foreground shadow-phone"
          >
            <AlertTriangle className="mx-auto size-9" aria-hidden />
            <p className="mt-1 font-display text-3xl font-bold leading-tight" lang="hi">
              धोखाधड़ी कॉल!
              <br />
              कॉल काट दीजिए
            </p>
            <p className="mt-1 text-lg font-medium">Fraud call. Call kaat dijiye.</p>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              {reasons.slice(0, 3).map((r) => (
                <span
                  key={r}
                  className="rounded-full bg-danger-foreground/20 px-2.5 py-0.5 text-sm"
                >
                  {r}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={s.finishCall}
              className="mt-4 flex w-full items-center justify-center gap-3 rounded-2xl bg-danger-foreground px-4 py-4 text-danger"
            >
              <PhoneOff className="size-8 shrink-0" aria-hidden />
              <span className="text-left leading-tight">
                <span className="block text-2xl font-bold" lang="hi">
                  अभी काटिए
                </span>
                <span className="block text-sm font-medium">Cut the call now</span>
              </span>
            </button>
          </div>
        </div>
      )}

      {/* What Raksha heard */}
      <div className={cn("mt-auto px-4", isDanger && "hidden")}>
        {s.listening || s.heard.length > 0 ? (
          <div className="rounded-2xl bg-call-key p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-call-muted">
              <span lang="hi">रक्षा ने सुना</span> · Live transcript
            </p>
            <div
              ref={transcriptRef}
              className="mt-1 max-h-24 space-y-0.5 overflow-y-auto text-sm leading-snug"
              aria-live="polite"
            >
              {s.heard.length === 0 && !s.interim && (
                <p className="text-call-muted">
                  {s.mode === "live" ? "बोलिए… (Listening to the mic)" : "सुन रहा है… (Listening)"}
                </p>
              )}
              {s.heard.map((line) => (
                <p key={line.id} lang="hi">
                  {line.speaker !== "mic" && (
                    <span className="text-call-muted">
                      {line.speaker === "caller" ? "कॉलर: " : "आप: "}
                    </span>
                  )}
                  {line.text}
                </p>
              ))}
              {s.interim && <p className="italic text-call-muted">{s.interim}</p>}
            </div>
            {s.micError && <p className="mt-1 text-sm text-saffron">{s.micError}</p>}
          </div>
        ) : (
          <p className="text-base text-call-muted" lang="hi">
            कॉल पर शक हो, तो हरा रक्षा बटन दबाइए।
            <span className="block text-sm">Suspicious? Tap the green Raksha button.</span>
          </p>
        )}
      </div>

      {/* Call keys */}
      <div className={cn("grid grid-cols-3 items-end gap-2 px-6 pb-8 pt-5", isDanger && "hidden")}>
        <CallKey label="म्यूट" labelEn="Mute" active={s.muted} onClick={() => s.setMuted(!s.muted)}>
          {s.muted ? (
            <MicOff className="size-7" aria-hidden />
          ) : (
            <Mic className="size-7" aria-hidden />
          )}
        </CallKey>
        <button
          type="button"
          onClick={s.finishCall}
          aria-label="End call"
          className="flex flex-col items-center gap-1.5 text-call-foreground"
        >
          <span className="grid size-20 place-items-center rounded-full bg-danger text-danger-foreground shadow-phone">
            <PhoneOff className="size-9" aria-hidden />
          </span>
          <span className="text-sm leading-tight" lang="hi">
            कॉल काटें
            <span className="block text-xs text-call-muted">End call</span>
          </span>
        </button>
        <CallKey
          label="स्पीकर"
          labelEn="Speaker"
          active={s.speakerOn}
          onClick={() => s.setSpeakerOn(!s.speakerOn)}
        >
          {s.speakerOn ? (
            <Volume2 className="size-7" aria-hidden />
          ) : (
            <VolumeX className="size-7" aria-hidden />
          )}
        </CallKey>
      </div>

      <RakshaButton state={rakshaState} onTap={s.toggleListening} />
    </div>
  );
}
