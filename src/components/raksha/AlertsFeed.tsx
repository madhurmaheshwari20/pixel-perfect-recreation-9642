import { format } from "date-fns";
import { BellRing, GraduationCap, ShieldAlert, Trash2 } from "lucide-react";

import type { RakshaAlert } from "@/lib/raksha/alert-sync";
import { cn } from "@/lib/utils";

import { Bi } from "./Bi";

export function AlertsFeed({
  alerts,
  freshId,
  onClear,
}: {
  alerts: RakshaAlert[];
  freshId: string | null;
  onClear: () => void;
}) {
  return (
    <section aria-labelledby="alerts-heading" className="space-y-3">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
        <h2 id="alerts-heading" className="font-display text-2xl font-bold">
          <Bi hi="लाइव अलर्ट" en="Live alerts" enClassName="font-sans text-base" />
        </h2>
        {alerts.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:bg-secondary"
          >
            <Trash2 className="size-4" aria-hidden /> Clear
          </button>
        )}
      </div>

      {alerts.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed bg-card p-6 text-center">
          <BellRing className="mx-auto size-10 text-muted-foreground" aria-hidden />
          <p className="mt-2 text-lg font-semibold" lang="hi">
            अभी कोई अलर्ट नहीं
          </p>
          <p className="text-muted-foreground">
            No alerts yet. Open the Parent view in another tab and play a demo scam call – the alert
            lands here instantly.
          </p>
        </div>
      ) : (
        <ul className="space-y-3" aria-live="polite">
          {alerts.map((a) => (
            <li
              key={a.id}
              data-testid="alert-card"
              className={cn(
                "rounded-3xl border-2 bg-card p-4 shadow-soft",
                a.practice ? "border-border" : "border-danger/60",
                a.id === freshId && "ring-4 ring-danger/30",
              )}
            >
              <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                <span
                  className={cn(
                    "grid size-12 shrink-0 place-items-center rounded-2xl",
                    a.practice
                      ? "bg-secondary text-secondary-foreground"
                      : "bg-danger text-danger-foreground",
                  )}
                >
                  {a.practice ? (
                    <GraduationCap className="size-6" aria-hidden />
                  ) : (
                    <ShieldAlert className="size-6" aria-hidden />
                  )}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <p className="text-lg font-bold">{a.personName} got a scam call</p>
                    {a.practice && (
                      <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold">
                        <span lang="hi">अभ्यास</span> · Practice
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {format(a.at, "h:mm a, d MMM")} · {a.callerNumber}
                  </p>
                  <p className="mt-2 inline-block rounded-full bg-danger-soft px-2.5 py-0.5 text-sm font-semibold text-danger">
                    {a.scamLabel} · {Math.round(a.confidence * 100)}%
                    {a.source === "ai" ? " · AI" : ""}
                  </p>
                  <p className="mt-2 leading-snug">{a.summary[0]}</p>
                  <p className="leading-snug text-muted-foreground">{a.summary[1]}</p>
                  {a.sentTo.length > 0 && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Sent to: {a.sentTo.join(", ")}
                    </p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
