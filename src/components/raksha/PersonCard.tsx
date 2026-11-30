import { ChevronDown, GraduationCap, PhoneCall, Radio, ShieldAlert } from "lucide-react";
import { useState } from "react";

import { Switch } from "@/components/ui/switch";
import type { CallStatus } from "@/lib/raksha/alert-sync";
import type { Person } from "@/lib/raksha/people";
import { cn } from "@/lib/utils";

import { Bi } from "./Bi";

const STATUS_COPY: Record<CallStatus["state"], { hi: string; en: string }> = {
  idle: { hi: "सुरक्षित", en: "Safe – not on a call" },
  "on-call": { hi: "कॉल पर हैं", en: "On a call" },
  listening: { hi: "रक्षा सुन रहा है", en: "On a call – Raksha listening" },
  danger: { hi: "फ्रॉड कॉल पकड़ी गई!", en: "Scam call detected!" },
};

export function PersonCard({
  person,
  status,
  onChange,
  onPractice,
}: {
  person: Person;
  status: CallStatus["state"];
  onChange: (next: Person) => void;
  onPractice: () => void;
}) {
  const [open, setOpen] = useState(false);
  const copy = STATUS_COPY[status];
  const autoId = `auto-${person.id}`;

  return (
    <article
      className={cn(
        "rounded-3xl border-2 bg-card p-4 shadow-soft transition-colors",
        status === "danger" && "border-danger",
      )}
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
        <span
          className={cn(
            "grid size-16 shrink-0 place-items-center rounded-2xl font-display text-2xl font-bold",
            status === "danger"
              ? "bg-danger text-danger-foreground"
              : "bg-accent text-accent-foreground",
          )}
          lang="hi"
          aria-hidden
        >
          {person.nameHi.slice(0, 1)}
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-2xl font-bold leading-tight">
            <span lang="hi">{person.nameHi}</span>{" "}
            <span className="text-base font-normal text-muted-foreground">{person.name}</span>
          </h3>
          <p className="truncate text-sm text-muted-foreground">{person.phone}</p>
          <p
            className={cn(
              "mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm",
              status === "danger"
                ? "bg-danger text-danger-foreground"
                : status === "idle"
                  ? "bg-safe-soft text-safe"
                  : "bg-accent text-accent-foreground",
            )}
          >
            {status === "danger" ? (
              <ShieldAlert className="size-4" aria-hidden />
            ) : status === "idle" ? null : status === "listening" ? (
              <Radio className="size-4" aria-hidden />
            ) : (
              <PhoneCall className="size-4" aria-hidden />
            )}
            <span lang="hi">{copy.hi}</span> · {copy.en}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-background p-3">
        <label htmlFor={autoId} className="min-w-0 cursor-pointer">
          <Bi
            hi="अनजान नंबर पर अपने-आप सुनें"
            en="Auto-guard unknown numbers"
            hiClassName="text-lg"
          />
        </label>
        <Switch
          id={autoId}
          checked={person.autoGuard}
          onCheckedChange={(v) => onChange({ ...person, autoGuard: v })}
        />
      </div>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="mt-3 grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-background p-3 text-left"
      >
        <Bi
          hi="अलर्ट किसे जाए?"
          en={`Who gets alerts · ${person.recipients.filter((r) => r.enabled).length} on`}
          hiClassName="text-lg"
        />
        <ChevronDown
          className={cn("size-6 transition-transform", open && "rotate-180")}
          aria-hidden
        />
      </button>
      {open && (
        <ul className="mt-2 space-y-2 px-1">
          {person.recipients.map((r) => {
            const id = `rcpt-${person.id}-${r.id}`;
            return (
              <li
                key={r.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-2 py-1"
              >
                <label htmlFor={id} className="min-w-0 cursor-pointer">
                  <span className="block text-lg font-semibold">{r.name}</span>
                  <span className="block text-sm text-muted-foreground">{r.relation}</span>
                </label>
                <Switch
                  id={id}
                  checked={r.enabled}
                  onCheckedChange={(v) =>
                    onChange({
                      ...person,
                      recipients: person.recipients.map((x) =>
                        x.id === r.id ? { ...x, enabled: v } : x,
                      ),
                    })
                  }
                />
              </li>
            );
          })}
        </ul>
      )}

      <button
        type="button"
        onClick={onPractice}
        className="mt-3 flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-primary px-4 py-3 text-primary hover:bg-safe-soft"
      >
        <GraduationCap className="size-6 shrink-0" aria-hidden />
        <Bi hi="अभ्यास कॉल भेजें" en={`Practice call for ${person.name}`} hiClassName="text-lg" />
      </button>
    </article>
  );
}
