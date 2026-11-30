import { Phone, PhoneOff, GraduationCap } from "lucide-react";

import type { CallSession } from "@/hooks/use-call-session";

/** Ringing screen for a practice call the family sent from the Guardian view. */
export function IncomingPractice({ session }: { session: CallSession }) {
  return (
    <div className="flex h-full flex-col items-center bg-call-gradient overflow-y-auto px-6 pb-8 pt-8 text-center text-call-foreground">
      <span className="rounded-full bg-call-key px-3 py-1 text-sm text-call-muted">
        <GraduationCap className="mr-1 inline size-4" aria-hidden />
        <span lang="hi">परिवार ने भेजा</span> · From your family
      </span>
      <span className="mt-6 grid size-24 shrink-0 place-items-center rounded-full bg-safe animate-ring">
        <Phone className="size-11" aria-hidden />
      </span>
      <h2 className="mt-6 font-display text-3xl font-bold" lang="hi">
        अभ्यास कॉल
      </h2>
      <p className="text-call-muted">Practice call</p>
      <p className="mt-4 max-w-xs text-lg leading-snug" lang="hi">
        कॉल उठाइए। जब फ़ोन ज़ोर से काँपे और बटन लाल हो, तो समझिए – कॉल काटनी है।
      </p>
      <p className="mt-1 max-w-xs text-sm text-call-muted">
        Answer it. When the phone vibrates and the button turns red, it means "cut the call".
      </p>

      <div className="mt-auto grid w-full grid-cols-2 gap-6 pt-6">
        <button
          type="button"
          onClick={session.backToHome}
          className="flex flex-col items-center gap-2"
        >
          <span className="grid size-20 place-items-center rounded-full bg-danger text-danger-foreground">
            <PhoneOff className="size-9" aria-hidden />
          </span>
          <span lang="hi">
            मना करें<span className="block text-xs text-call-muted">Decline</span>
          </span>
        </button>
        <button
          type="button"
          onClick={session.answerPractice}
          className="flex flex-col items-center gap-2"
        >
          <span className="grid size-20 place-items-center rounded-full bg-safe text-safe-foreground">
            <Phone className="size-9" aria-hidden />
          </span>
          <span lang="hi">
            उठाइए<span className="block text-xs text-call-muted">Answer</span>
          </span>
        </button>
      </div>
    </div>
  );
}
