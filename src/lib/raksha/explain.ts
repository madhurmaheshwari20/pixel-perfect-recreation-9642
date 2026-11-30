/**
 * Plain-Hindi explanations that Raksha speaks after a call, plus the
 * two-line summary sent to the family. Only this short text is ever kept.
 */
import type { ScamType } from "./detector";

interface ScamCopy {
  label: string;
  labelEn: string;
  /** spoken to the parent after the call (Devanagari for the Hindi voice) */
  spoken: string;
  /** shown under the spoken text, in Roman Hinglish */
  spokenRoman: string;
  /** first line of the guardian summary */
  whatHappened: string;
}

export const SCAM_COPY: Record<ScamType, ScamCopy> = {
  bank_kyc: {
    label: "नकली बैंक / KYC",
    labelEn: "Fake bank KYC / OTP",
    spoken: "ये कॉल फ्रॉड था। बैंक कभी फ़ोन पर OTP नहीं माँगता। आपने सही किया।",
    spokenRoman: "Ye call fraud tha. Bank kabhi phone par OTP nahi maangta. Aapne sahi kiya.",
    whatHappened: "Caller ne khud ko bank wala bataya, KYC ke naam par OTP maanga.",
  },
  digital_arrest: {
    label: "डिजिटल अरेस्ट",
    labelEn: "Digital arrest (fake police)",
    spoken:
      "ये कॉल फ्रॉड था। पुलिस कभी फ़ोन पर गिरफ़्तार नहीं करती और पैसे नहीं माँगती। आपने सही किया।",
    spokenRoman:
      "Ye call fraud tha. Police kabhi phone par giraftar nahi karti aur paise nahi maangti. Aapne sahi kiya.",
    whatHappened: "Caller ne police banke 'digital arrest' ki dhamki di aur paise maange.",
  },
  family_emergency: {
    label: "परिवार के नाम पर",
    labelEn: "Family emergency money request",
    spoken:
      "ये कॉल फ्रॉड था। कोई अपना मुसीबत में हो, तो पहले उसे खुद फ़ोन कीजिए। अनजान नंबर पर पैसे मत भेजिए।",
    spokenRoman:
      "Ye call fraud tha. Koi apna musibat mein ho, to pehle use khud phone kijiye. Anjaan number par paise mat bhejiye.",
    whatHappened: "Caller ne kaha ghar ke kisi ka accident hua hai, turant paise maange.",
  },
  courier_customs: {
    label: "कूरियर / कस्टम",
    labelEn: "Courier / customs parcel",
    spoken: "ये कॉल फ्रॉड था। कूरियर वाले फ़ोन पर पैसे या OTP नहीं माँगते। आपने सही किया।",
    spokenRoman:
      "Ye call fraud tha. Courier wale phone par paise ya OTP nahi maangte. Aapne sahi kiya.",
    whatHappened: "Caller ne parcel ya customs ke naam par paise maange.",
  },
  electricity: {
    label: "बिजली बिल",
    labelEn: "Electricity disconnection",
    spoken: "ये कॉल फ्रॉड था। बिजली विभाग फ़ोन पर पैसे नहीं माँगता। बिल हमेशा ऑफिस या ऐप से भरिए।",
    spokenRoman:
      "Ye call fraud tha. Bijli vibhag phone par paise nahi maangta. Bill hamesha office ya app se bhariye.",
    whatHappened: "Caller ne 'bijli kat jayegi' kehkar turant payment maanga.",
  },
  payment_fraud: {
    label: "पैसों की माँग",
    labelEn: "Urgent payment demand",
    spoken: "ये कॉल फ्रॉड था। अनजान कॉल पर कभी पैसे या OTP मत दीजिए। आपने सही किया।",
    spokenRoman:
      "Ye call fraud tha. Anjaan call par kabhi paise ya OTP mat dijiye. Aapne sahi kiya.",
    whatHappened: "Caller ne jaldbaazi mein paise ya OTP maanga.",
  },
};

export const SAFE_SPOKEN = "ये कॉल ठीक लग रही थी। रक्षा को कुछ गलत नहीं मिला।";
export const SAFE_SPOKEN_ROMAN = "Ye call theek lag rahi thi. Raksha ko kuch galat nahi mila.";

export const DANGER_SPOKEN = "सावधान! ये फ्रॉड कॉल है। कॉल काट दीजिए।";

export function copyFor(type: ScamType | null): ScamCopy {
  return SCAM_COPY[type ?? "payment_fraud"];
}

/** Two-line summary for the family alert. Never contains the transcript itself. */
export function guardianSummary(
  type: ScamType | null,
  personName: string,
  reason?: string,
): [string, string] {
  const first = reason && reason.trim().length > 0 ? reason.trim() : copyFor(type).whatHappened;
  return [first, `Raksha ne ${personName} ka phone vibrate karke call kaatne ko kaha.`];
}
