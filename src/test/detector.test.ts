import { describe, expect, it } from "vitest";

import { parseVerdict } from "@/lib/raksha/ai-detector";
import { DEMO_SCRIPTS } from "@/lib/raksha/demo-scripts";
import { detectScam } from "@/lib/raksha/detector";

const fullText = (id: string) =>
  (DEMO_SCRIPTS.find((s) => s.id === id)?.lines ?? []).map((l) => l.text).join(" ");

describe("offline scam detector", () => {
  it("flags the fake bank KYC call as a bank/KYC scam", () => {
    const d = detectScam(fullText("bank-kyc"));
    expect(d.isScam).toBe(true);
    expect(d.scamType).toBe("bank_kyc");
  });

  it("flags the fake police call as digital arrest", () => {
    const d = detectScam(fullText("digital-arrest"));
    expect(d.isScam).toBe(true);
    expect(d.scamType).toBe("digital_arrest");
  });

  it("flags the family emergency money request", () => {
    const d = detectScam(fullText("family-emergency"));
    expect(d.isScam).toBe(true);
    expect(d.scamType).toBe("family_emergency");
  });

  it("does not alert on the normal delivery call", () => {
    expect(detectScam(fullText("delivery")).isScam).toBe(false);
  });

  it("does not alert on a strong signal without urgency", () => {
    // OTP mentioned, but nobody is rushing anyone.
    expect(detectScam("delivery ke time OTP dikhana padega, shaam ko aaunga").isScam).toBe(false);
  });

  it("does not alert on urgency alone", () => {
    expect(detectScam("beta jaldi ghar aa jao, abhi khana thanda ho jayega").isScam).toBe(false);
  });

  it("alerts when an OTP demand comes with urgency in Roman Hinglish", () => {
    const d = detectScam("aapka KYC pending hai, OTP abhi bataiye warna account block ho jayega");
    expect(d.isScam).toBe(true);
    expect(d.scamType).toBe("bank_kyc");
  });

  it("alerts on a payment demand with urgency (paise bhejo, abhi transfer)", () => {
    expect(detectScam("paise bhejo, abhi transfer karo, kisi ko mat batana").isScam).toBe(true);
  });

  it("types an electricity threat with payment demand", () => {
    const d = detectScam("aaj raat bijli kat jayegi, turant 500 rupaye UPI se bhejo");
    expect(d.isScam).toBe(true);
    expect(d.scamType).toBe("electricity");
  });

  it("keeps every demo script's expectation in sync with the detector", () => {
    for (const s of DEMO_SCRIPTS) {
      expect(detectScam(fullText(s.id)).isScam, s.id).toBe(s.isScam);
    }
  });
});

describe("AI verdict parsing", () => {
  it("reads the JSON object even when wrapped in text", () => {
    const v = parseVerdict(
      'Here: {"isScam": true, "scamType": "bank_kyc", "confidence": 0.92, "reason": "OTP maanga"}',
    );
    expect(v).toEqual({
      isScam: true,
      scamType: "bank_kyc",
      confidence: 0.92,
      reason: "OTP maanga",
    });
  });

  it("rejects an unknown scam type and clamps confidence", () => {
    const v = parseVerdict('{"isScam": false, "scamType": "lottery", "confidence": 3}');
    expect(v?.scamType).toBeNull();
    expect(v?.confidence).toBe(1);
  });

  it("returns null for a reply without JSON", () => {
    expect(parseVerdict("sorry, I cannot help")).toBeNull();
  });
});
