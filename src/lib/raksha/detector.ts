/**
 * Raksha offline scam detector.
 *
 * Scores a call transcript against hand-written signal rules. Works fully offline.
 * Speech recognition in hi-IN returns a mix of Devanagari and Latin words
 * ("आपका OTP बताइए"), so every signal lists both spellings.
 *
 * Alert rule: at least one STRONG signal (an OTP / payment / arrest demand)
 * together with at least one URGENCY signal, and a total score over the threshold.
 * A delivery call that mentions a parcel, or a relative who says "jaldi aao",
 * therefore stays quiet.
 */

export type ScamType =
  | "bank_kyc"
  | "digital_arrest"
  | "family_emergency"
  | "courier_customs"
  | "electricity"
  | "payment_fraud";

export type SignalCategory =
  | "otp"
  | "kyc"
  | "account_block"
  | "payment"
  | "arrest"
  | "secrecy"
  | "courier"
  | "utility"
  | "family"
  | "remote_app"
  | "authority";

export interface Signal {
  id: string;
  label: string;
  category: SignalCategory;
  /** strong signals are demands a genuine caller never makes on the phone */
  strong: boolean;
  weight: number;
  patterns: RegExp[];
}

export interface UrgencySignal {
  id: string;
  label: string;
  weight: number;
  patterns: RegExp[];
}

export interface Detection {
  isScam: boolean;
  score: number;
  /** 0..1 */
  confidence: number;
  scamType: ScamType | null;
  matched: Signal[];
  urgency: UrgencySignal[];
  hasStrong: boolean;
}

/** Urgency words count this many times their weight. */
export const URGENCY_MULTIPLIER = 1.5;
export const ALERT_THRESHOLD = 6;

const SIGNALS: Signal[] = [
  {
    id: "otp",
    label: "OTP maanga",
    category: "otp",
    strong: true,
    weight: 4,
    patterns: [
      /\bo\.?\s?t\.?\s?p\b/i,
      /ओटीपी/,
      /one time password/i,
      /\bpin\b/i,
      /पिन/,
      /\bcvv\b/i,
    ],
  },
  {
    id: "kyc",
    label: "KYC update",
    category: "kyc",
    strong: false,
    weight: 2,
    patterns: [
      /\bk\.?\s?y\.?\s?c\b/i,
      /केवाईसी/,
      /pan card/i,
      /पैन कार्ड/,
      /aadhaar|aadhar/i,
      /आधार/,
    ],
  },
  {
    id: "account_block",
    label: "Account block ki dhamki",
    category: "account_block",
    strong: false,
    weight: 3,
    patterns: [
      /account\s*(block|band|freeze|suspend)/i,
      /(खाता|अकाउंट|account)\s*(ब्लॉक|बंद|फ्रीज़|फ्रीज)/,
      /(ब्लॉक|बंद)\s*हो\s*जा(एगा|येगा)/,
      /block ho jayega|band ho jayega/i,
    ],
  },
  {
    id: "payment",
    label: "Paise bhejne ko kaha",
    category: "payment",
    strong: true,
    weight: 4,
    patterns: [
      /paise?\s*(bhejo|bhej do|bhejiye|transfer)/i,
      /पैसे?\s*(भेजो|भेज दो|भेजिए|भेजिये|ट्रांसफर|डाल)/,
      /(abhi|turant)\s*transfer/i,
      /ट्रांसफर\s*(करो|कीजिए|करिए|कर दो|कर दीजिए)/,
      /\bupi\b|यूपीआई|g ?pay|गूगल पे|phone ?pe|फ़ोन ?पे|फोनपे|paytm|पेटीएम/i,
      /(₹|rs\.?|रुपये|रुपए)\s*\d|\d[\d,]*\s*(रुपये|रुपए|rupaye|rupees?|hazaar|हज़ार|हजार|lakh|लाख)/i,
      /(जुर्माना|fine|penalty|security deposit|सिक्योरिटी)/i,
      /scan\s*(karo|kijiye)|qr\s*code|क्यूआर/i,
    ],
  },
  {
    id: "arrest",
    label: "Digital arrest / police ki dhamki",
    category: "arrest",
    strong: true,
    weight: 5,
    patterns: [
      /digital\s*arrest/i,
      /डिजिटल\s*(अरेस्ट|गिरफ़्तार|गिरफ्तार)/,
      /(arrest|giraftar|गिरफ़्तार|गिरफ्तार|अरेस्ट)/i,
      /(warrant|वारंट|fir|एफआईआर|money laundering|मनी लॉन्ड्रिंग)/i,
    ],
  },
  {
    id: "authority",
    label: "Police / CBI / bank officer bana",
    category: "authority",
    strong: false,
    weight: 1,
    patterns: [
      /\b(police|cbi|crime branch|cyber cell|customs officer|bank manager)\b/i,
      /(पुलिस|सीबीआई|क्राइम ब्रांच|साइबर सेल|बैंक मैनेजर|बैंक से)/,
    ],
  },
  {
    id: "secrecy",
    label: "Kisi ko mat batana",
    category: "secrecy",
    strong: false,
    weight: 3,
    patterns: [
      /kisi\s*(ko|se)\s*(mat|na)\s*(batana|bataiye|bolna)/i,
      /किसी\s*(को|से)\s*(मत|ना|न)\s*(बताना|बताइए|बताइये|बोलना|कहना)/,
      /(call|phone|फ़ोन|फोन|कॉल)\s*(mat|मत)\s*(kaatna|kaatiye|काटना|काटिए|काटिये)/i,
    ],
  },
  {
    id: "courier",
    label: "Courier / customs parcel",
    category: "courier",
    strong: false,
    weight: 1,
    patterns: [
      /customs|कस्टम/i,
      /courier|कूरियर|कुरियर/i,
      /parcel|पार्सल/i,
      /fedex|फेडेक्स/i,
      /drugs|ड्रग्स/i,
    ],
  },
  {
    id: "utility",
    label: "Bijli kat jayegi",
    category: "utility",
    strong: false,
    weight: 3,
    patterns: [
      /bijli\s*(kat|cut)/i,
      /बिजली\s*(कट|काट)/,
      /(electricity|light)\s*(connection\s*)?(cut|kat)/i,
      /बिजली\s*का\s*बिल/,
    ],
  },
  {
    id: "family",
    label: "Rishtedaar musibat mein",
    category: "family",
    strong: false,
    weight: 2,
    patterns: [
      /accident|एक्सीडेंट|हादसा/i,
      /hospital|अस्पताल|हॉस्पिटल/i,
      /(beta|beti|पोता|बेटा|बेटी|भतीजा)\s*.{0,20}(pakda|पकड़ा|पकड़ लिया|thane|थाने|मुसीबत)/i,
      /(main|मैं)\s*(musibat|मुसीबत)/i,
    ],
  },
  {
    id: "remote_app",
    label: "App download karwaya",
    category: "remote_app",
    strong: true,
    weight: 4,
    patterns: [
      /anydesk|एनीडेस्क|teamviewer|टीमव्यूअर|quick ?support/i,
      /screen\s*share|स्क्रीन शेयर/i,
      /(apk|एपीके)/i,
    ],
  },
];

const URGENCY: UrgencySignal[] = [
  {
    id: "now",
    label: "Abhi / turant",
    weight: 2,
    patterns: [
      /\b(abhi|turant|fauran|jaldi)\b/i,
      /(अभी|तुरंत|फ़ौरन|फौरन|जल्दी)/,
      /immediately|urgent|right now/i,
    ],
  },
  {
    id: "deadline",
    label: "Time limit",
    weight: 2,
    patterns: [
      /\d+\s*(minute|min|मिनट|ghante|घंटे)/i,
      /(दस|पाँच|पांच|दो)\s*(मिनट|घंटे)/,
      /aaj\s*hi|आज\s*ही|last chance|आखिरी मौका|aakhri mauka/i,
    ],
  },
  {
    id: "threat",
    label: "Warna...",
    weight: 2,
    patterns: [
      /\b(warna|nahi to)\b/i,
      /(वरना|नहीं तो|नही तो)/,
      /(kat jayegi|block ho jayega|कट जाएगी|कट जायेगी)/i,
    ],
  },
];

const TYPE_PRIORITY: Array<{ type: ScamType; when: (cats: Set<SignalCategory>) => boolean }> = [
  { type: "digital_arrest", when: (c) => c.has("arrest") },
  { type: "family_emergency", when: (c) => c.has("family") },
  { type: "electricity", when: (c) => c.has("utility") },
  { type: "courier_customs", when: (c) => c.has("courier") },
  { type: "bank_kyc", when: (c) => c.has("otp") || c.has("kyc") || c.has("account_block") },
];

function matches(text: string, patterns: RegExp[]): boolean {
  return patterns.some((p) => p.test(text));
}

export function detectScam(transcript: string): Detection {
  const text = transcript.toLowerCase();
  const matched = SIGNALS.filter((s) => matches(text, s.patterns));
  const urgency = URGENCY.filter((u) => matches(text, u.patterns));

  const score =
    matched.reduce((sum, s) => sum + s.weight, 0) +
    urgency.reduce((sum, u) => sum + u.weight * URGENCY_MULTIPLIER, 0);

  const hasStrong = matched.some((s) => s.strong);
  const isScam = hasStrong && urgency.length > 0 && score >= ALERT_THRESHOLD;

  const cats = new Set(matched.map((s) => s.category));
  const typed = TYPE_PRIORITY.find((t) => t.when(cats));
  const scamType: ScamType | null =
    matched.length === 0 ? null : (typed?.type ?? (hasStrong ? "payment_fraud" : null));

  return {
    isScam,
    score,
    confidence: Math.min(0.99, Math.round((score / 14) * 100) / 100),
    scamType,
    matched,
    urgency,
    hasStrong,
  };
}
