/** AI settings, stored only in this browser's localStorage. */

export interface AiSettings {
  apiKey: string;
  baseUrl: string;
  model: string;
}

const KEY = "raksha.ai-settings.v1";

const envBaseUrl = import.meta.env["VITE_RAKSHA_DEFAULT_AI_BASE_URL"] as string | undefined;
const envModel = import.meta.env["VITE_RAKSHA_DEFAULT_AI_MODEL"] as string | undefined;

export const DEFAULT_AI_SETTINGS: AiSettings = {
  apiKey: "",
  baseUrl: envBaseUrl && envBaseUrl.length > 0 ? envBaseUrl : "https://api.openai.com/v1",
  model: envModel && envModel.length > 0 ? envModel : "gpt-4o-mini",
};

export const MODEL_SUGGESTIONS = ["gpt-4o-mini", "gpt-4.1-mini", "gpt-4o", "llama-3.1-8b-instant"];

export function loadAiSettings(): AiSettings {
  if (typeof window === "undefined") return DEFAULT_AI_SETTINGS;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_AI_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AiSettings>;
    return { ...DEFAULT_AI_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_AI_SETTINGS;
  }
}

export function saveAiSettings(settings: AiSettings): void {
  window.localStorage.setItem(KEY, JSON.stringify(settings));
}

export function clearAiSettings(): void {
  window.localStorage.removeItem(KEY);
}

export function hasAiKey(settings: AiSettings): boolean {
  return settings.apiKey.trim().length > 0;
}
