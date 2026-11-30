import { Mic, PhoneCall, Truck, Siren, HeartPulse, Landmark, Smartphone } from "lucide-react";

import type { CallSession } from "@/hooks/use-call-session";
import { DEMO_SCRIPTS } from "@/lib/raksha/demo-scripts";
import { cn } from "@/lib/utils";

import { Bi } from "./Bi";

const ICONS: Record<string, typeof PhoneCall> = {
  "bank-kyc": Landmark,
  "digital-arrest": Siren,
  "family-emergency": HeartPulse,
  delivery: Truck,
};

/** The parent's phone before a call: try a simulated call or start live mic mode. */
export function CallHome({ session }: { session: CallSession }) {
  const person = session.person;
  return (
    <div className="flex h-full flex-col overflow-y-auto bg-card px-4 pb-6 pt-5">
      {person && (
        <p className="mx-auto flex items-center gap-2 rounded-full bg-muted px-4 py-1 text-sm text-muted-foreground">
          <Smartphone className="size-4 shrink-0" aria-hidden />
          <span>
            <span lang="hi">{person.nameHi} का फ़ोन</span> · {person.name}'s phone
          </span>
        </p>
      )}
      <div className="mt-4 text-center">
        <p className="font-display text-2xl font-bold" lang="hi">
          कॉल आज़माइए
        </p>
        <p className="text-muted-foreground">Try a call – no mic or key needed</p>
      </div>

      <ul className="mt-5 space-y-3">
        {DEMO_SCRIPTS.map((script) => {
          const Icon = ICONS[script.id] ?? PhoneCall;
          return (
            <li key={script.id}>
              <button
                type="button"
                onClick={() => session.startDemo(script.id)}
                className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border-2 bg-background px-4 py-3 text-left transition-colors hover:border-primary focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
              >
                <span
                  className={cn(
                    "grid size-12 shrink-0 place-items-center rounded-xl",
                    script.isScam ? "bg-accent text-accent-foreground" : "bg-safe-soft text-safe",
                  )}
                >
                  <Icon className="size-6" aria-hidden />
                </span>
                <Bi
                  hi={script.title}
                  en={script.titleEn}
                  hiClassName="text-lg"
                  enClassName="text-sm"
                />
                <PhoneCall className="size-6 shrink-0 text-primary" aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>

      <div className="my-5 flex items-center gap-3 text-sm text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        <span lang="hi">या · or</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <button
        type="button"
        onClick={session.startLive}
        className="flex w-full items-center justify-center gap-3 rounded-2xl bg-primary px-4 py-4 text-primary-foreground shadow-soft focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
      >
        <Mic className="size-7 shrink-0" aria-hidden />
        <Bi hi="लाइव माइक से सुनें" en="Live mic mode (real call audio)" hiClassName="text-xl" />
      </button>
      <p className="mt-2 text-center text-sm text-muted-foreground">
        Mic works best on Android Chrome (localhost or https).
      </p>
    </div>
  );
}
