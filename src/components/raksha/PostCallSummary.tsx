import { ShieldAlert, ShieldCheck, ShieldQuestion, Volume2, Users } from "lucide-react";

import type { CallSession } from "@/hooks/use-call-session";
import { copyFor } from "@/lib/raksha/explain";
import { cn } from "@/lib/utils";

import { Bi } from "./Bi";

/** After the call: Raksha's verdict, spoken explanation and whether family was told. */
export function PostCallSummary({ session }: { session: CallSession }) {
  const o = session.outcome;
  if (!o) return null;
  const tone = o.isScam ? "danger" : o.listened ? "safe" : "neutral";
  const Icon = tone === "danger" ? ShieldAlert : tone === "safe" ? ShieldCheck : ShieldQuestion;

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-card px-5 pb-6 pt-6">
      <div
        className={cn(
          "rounded-3xl px-5 py-6 text-center",
          tone === "danger" && "bg-danger text-danger-foreground",
          tone === "safe" && "bg-safe text-safe-foreground",
          tone === "neutral" && "bg-secondary text-secondary-foreground",
        )}
      >
        <Icon className="mx-auto size-14" aria-hidden />
        <p className="mt-2 font-display text-3xl font-bold" lang="hi">
          {tone === "danger" ? "ये कॉल फ्रॉड था" : tone === "safe" ? "कॉल सुरक्षित थी" : "कॉल खत्म"}
        </p>
        <p className="text-lg opacity-90">
          {tone === "danger"
            ? "This call was a fraud"
            : tone === "safe"
              ? "This call looked safe"
              : "Call ended"}
        </p>
        {o.isScam && (
          <p className="mt-2 inline-block rounded-full bg-danger-foreground/20 px-3 py-0.5 text-sm">
            {copyFor(o.scamType).label} · {copyFor(o.scamType).labelEn}
          </p>
        )}
      </div>

      <div className="mt-5 rounded-2xl bg-background p-4">
        <p className="text-xl leading-snug" lang="hi">
          {o.spoken}
        </p>
        <p className="mt-1 text-muted-foreground">{o.spokenRoman}</p>
        <button
          type="button"
          onClick={session.replayExplanation}
          className="mt-3 flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-secondary-foreground"
        >
          <Volume2 className="size-5" aria-hidden />
          <Bi hi="फिर से सुनिए" en="Hear again" />
        </button>
      </div>

      {o.isScam && (
        <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl border-2 border-safe/40 bg-safe-soft p-4">
          <Users className="size-7 text-safe" aria-hidden />
          <Bi
            hi={
              session.practice
                ? "ये अभ्यास था – परिवार को अभ्यास अलर्ट गया"
                : "परिवार को बता दिया गया है"
            }
            en={
              o.alertedFamily.length > 0
                ? `Alert sent to ${o.alertedFamily.join(", ")}`
                : "Family alert shown in the Guardian view"
            }
            hiClassName="text-lg"
          />
        </div>
      )}

      <div className="mt-auto pt-5">
        <button
          type="button"
          onClick={session.backToHome}
          className="w-full rounded-2xl bg-primary px-4 py-4 text-primary-foreground shadow-soft"
        >
          <Bi hi="ठीक है" en="Done" align="center" hiClassName="text-xl" />
        </button>
      </div>
    </div>
  );
}
