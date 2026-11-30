import { Eye, EyeOff, KeyRound, Lock } from "lucide-react";
import { useEffect, useState, type ChangeEvent } from "react";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  clearAiSettings,
  DEFAULT_AI_SETTINGS,
  hasAiKey,
  loadAiSettings,
  MODEL_SUGGESTIONS,
  saveAiSettings,
  type AiSettings,
} from "@/lib/raksha/settings";

import { Bi } from "./Bi";

export function SettingsView() {
  const [form, setForm] = useState<AiSettings>(DEFAULT_AI_SETTINGS);
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const s = loadAiSettings();
    setForm(s);
    setSaved(hasAiKey(s));
  }, []);

  const set = (k: keyof AiSettings) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5 px-4 pb-10 pt-5">
      <h1 className="font-display text-3xl font-bold">
        <Bi hi="सेटिंग" en="Settings" enClassName="font-sans text-lg" />
      </h1>

      <section className="rounded-3xl border-2 bg-card p-5 shadow-soft">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
          <KeyRound className="mt-1 size-7 text-primary" aria-hidden />
          <div className="min-w-0">
            <h2 className="text-xl font-bold">
              <Bi hi="AI जाँच (ज़रूरी नहीं)" en="AI check (optional)" />
            </h2>
            <p className="mt-1 text-muted-foreground">
              Raksha always works offline with its own rules. Paste a key for any OpenAI-compatible
              API to add a second, smarter check every few seconds.
            </p>
          </div>
        </div>

        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const clean = {
              ...form,
              apiKey: form.apiKey.trim(),
              baseUrl: form.baseUrl.trim(),
              model: form.model.trim(),
            };
            saveAiSettings(clean);
            setForm(clean);
            setSaved(hasAiKey(clean));
            toast.success(
              hasAiKey(clean) ? "AI key saved on this device" : "Saved – using offline rules",
            );
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="ai-key" className="text-base">
              API key
            </Label>
            <div className="relative">
              <Input
                id="ai-key"
                type={showKey ? "text" : "password"}
                autoComplete="off"
                spellCheck={false}
                placeholder="sk-..."
                value={form.apiKey}
                onChange={set("apiKey")}
                className="h-12 pr-12 text-base"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                aria-label={showKey ? "Hide key" : "Show key"}
                className="absolute right-1 top-1 grid size-10 place-items-center rounded-md text-muted-foreground"
              >
                {showKey ? (
                  <EyeOff className="size-5" aria-hidden />
                ) : (
                  <Eye className="size-5" aria-hidden />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ai-model" className="text-base">
              Model
            </Label>
            <Input
              id="ai-model"
              list="ai-models"
              value={form.model}
              onChange={set("model")}
              className="h-12 text-base"
            />
            <datalist id="ai-models">
              {MODEL_SUGGESTIONS.map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
            <div className="flex flex-wrap gap-2 pt-1">
              {MODEL_SUGGESTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, model: m }))}
                  className={
                    form.model === m
                      ? "rounded-full bg-primary px-3 py-1 text-sm text-primary-foreground"
                      : "rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground"
                  }
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ai-base" className="text-base">
              API base URL
            </Label>
            <Input
              id="ai-base"
              value={form.baseUrl}
              onChange={set("baseUrl")}
              className="h-12 text-base"
            />
            <p className="text-sm text-muted-foreground">
              Any OpenAI-compatible endpoint that serves <code>/chat/completions</code> (OpenAI,
              Groq, OpenRouter…).
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              className="rounded-2xl bg-primary px-6 py-3 text-lg font-semibold text-primary-foreground"
            >
              <Bi hi="सेव करें" en="Save" align="center" />
            </button>
            <button
              type="button"
              onClick={() => {
                clearAiSettings();
                setForm(DEFAULT_AI_SETTINGS);
                setSaved(false);
                toast("AI key removed – using offline rules");
              }}
              className="rounded-2xl bg-secondary px-6 py-3 text-lg text-secondary-foreground"
            >
              <Bi hi="हटाएँ" en="Remove key" align="center" />
            </button>
          </div>
          <p className="text-sm font-medium" aria-live="polite">
            {saved
              ? "Status: AI key set – AI + offline rules"
              : "Status: AI key not set – using offline rules"}
          </p>
        </form>
      </section>

      <section className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-3xl bg-safe-soft p-5">
        <Lock className="mt-1 size-7 text-safe" aria-hidden />
        <div className="min-w-0">
          <h2 className="text-xl font-bold">
            <Bi hi="आपकी निजता" en="Your privacy" />
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-secondary-foreground">
            <li>Raksha never records or stores audio.</li>
            <li>Only a two-line text summary of a scam call is kept, in this browser.</li>
            <li>
              Your key stays in this browser's localStorage and is sent only to the API URL above.
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
