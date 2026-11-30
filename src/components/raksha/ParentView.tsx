import { useEffect } from "react";

import { useCallSession } from "@/hooks/use-call-session";
import { cn } from "@/lib/utils";

import { AiBadge } from "./AiBadge";
import { CallHome } from "./CallHome";
import { CallScreen } from "./CallScreen";
import { IncomingPractice } from "./IncomingPractice";
import { PostCallSummary } from "./PostCallSummary";

/** Screen 1: the parent's phone during a call. */
export function ParentView({
  practiceFor,
  onPracticeHandled,
}: {
  practiceFor?: string;
  onPracticeHandled?: () => void;
}) {
  const session = useCallSession();
  const { phase, people, person, setPersonId, ringPractice } = session;

  // Opened from the Guardian's "Practice call" button in this same tab.
  useEffect(() => {
    if (practiceFor) {
      setPersonId(practiceFor);
      ringPractice();
      onPracticeHandled?.();
    }
    // Run once per practice request; the callback identity is irrelevant.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [practiceFor, setPersonId, ringPractice]);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3 px-3 pb-8 pt-3 sm:pt-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <p className="min-w-0 text-sm text-muted-foreground">
          <span lang="hi">किसका फ़ोन?</span> · Whose phone
        </p>
        <div className="flex rounded-full bg-secondary p-1" role="group" aria-label="Whose phone">
          {people.map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={phase === "in-call"}
              onClick={() => setPersonId(p.id)}
              aria-pressed={person?.id === p.id}
              className={cn(
                "rounded-full px-4 py-1 text-base disabled:cursor-not-allowed",
                person?.id === p.id ? "bg-card font-semibold shadow-soft" : "text-muted-foreground",
              )}
            >
              <span lang="hi">{p.nameHi}</span>
            </button>
          ))}
        </div>
      </div>

      <div
        className="relative h-[min(720px,calc(100dvh-10.5rem))] min-h-[600px] overflow-hidden rounded-[2.25rem] border-[6px] border-foreground/85 shadow-phone"
        data-testid="phone"
      >
        {phase === "idle" && <CallHome session={session} />}
        {phase === "ringing" && <IncomingPractice session={session} />}
        {phase === "in-call" && <CallScreen session={session} />}
        {phase === "ended" && <PostCallSummary session={session} />}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <AiBadge status={session.aiStatus} model={session.aiSettings.model} />
        <span className="rounded-full bg-safe-soft px-3 py-1 text-sm text-safe">
          <span lang="hi">हर कॉल पर रक्षा अपने-आप सुनता है</span> · Raksha listens on every call
        </span>
      </div>
      <p className="text-center text-sm text-muted-foreground">
        Tip: open the <span className="font-semibold">Guardian</span> view in a second tab to watch
        alerts arrive live.
      </p>
    </div>
  );
}
