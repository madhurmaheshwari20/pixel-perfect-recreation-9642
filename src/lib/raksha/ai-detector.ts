/**
 * Optional AI check: sends the running transcript to any OpenAI-compatible
 * /chat/completions endpoint, straight from the browser, using the key the
 * user pasted in Settings. Never required — offline rules always run too.
 */
import type { ScamType } from "./detector";
import type { AiSettings } from "./settings";

export interface AiVerdict {
  isScam: boolean;
  scamType: ScamType | null;
  confidence: number;
  reason: string;
}

const SCAM_TYPES: ScamType[] = [
  "bank_kyc",
  "digital_arrest",
  "family_emergency",
  "courier_customs",
  "electricity",
  "payment_fraud",
];

const SYSTEM_PROMPT = `You protect elderly people in India from phone scams.
You get a partial, live transcript of a phone call in Hindi/Hinglish (speech-to-text, may have errors).
Decide if the caller is running a scam. Typical scams: fake bank KYC asking for OTP, "digital arrest" by fake police/CBI,
family emergency money requests, courier/customs parcel threats, electricity disconnection threats, remote-access apps.
Genuine calls (deliveries, relatives chatting, doctors) must NOT be flagged.
Reply with JSON only: {"isScam": boolean, "scamType": one of ${SCAM_TYPES.join(", ")} or null,
"confidence": number 0..1, "reason": one short sentence in simple Hinglish (Roman script) describing what the caller did}.`;

export function parseVerdict(raw: string): AiVerdict | null {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    const obj = JSON.parse(raw.slice(start, end + 1)) as Record<string, unknown>;
    const type = obj["scamType"];
    const conf = Number(obj["confidence"]);
    return {
      isScam: obj["isScam"] === true,
      scamType:
        typeof type === "string" && (SCAM_TYPES as string[]).includes(type)
          ? (type as ScamType)
          : null,
      confidence: Number.isFinite(conf) ? Math.max(0, Math.min(1, conf)) : 0,
      reason: typeof obj["reason"] === "string" ? obj["reason"].slice(0, 200) : "",
    };
  } catch {
    return null;
  }
}

export async function askAi(
  transcript: string,
  settings: AiSettings,
  signal?: AbortSignal,
): Promise<AiVerdict> {
  const url = `${settings.baseUrl.replace(/\/+$/, "")}/chat/completions`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${settings.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: settings.model,
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Transcript so far:\n${transcript}` },
      ],
    }),
    ...(signal ? { signal } : {}),
  });
  if (!res.ok) throw new Error(`AI request failed (${res.status})`);
  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const content = data.choices?.[0]?.message?.content ?? "";
  const verdict = parseVerdict(content);
  if (!verdict) throw new Error("AI reply was not valid JSON");
  return verdict;
}

/** AI only raises an alert when it is fairly sure. */
export const AI_ALERT_CONFIDENCE = 0.7;
