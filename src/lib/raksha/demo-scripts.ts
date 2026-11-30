/**
 * Pre-written Hinglish calls for demo mode.
 * Caller lines are spoken with Hindi text-to-speech and fed to the detector line by line,
 * exactly as if Raksha had heard them live. Text is in Devanagari (with English words such
 * as OTP and KYC kept in Latin) because that is what hi-IN speech recognition returns.
 */

export type Speaker = "caller" | "parent";

export interface ScriptLine {
  speaker: Speaker;
  text: string;
}

export interface DemoScript {
  id: string;
  title: string;
  titleEn: string;
  callerNumber: string;
  /** true when the detector is expected to raise an alert */
  isScam: boolean;
  lines: ScriptLine[];
}

export const DEMO_SCRIPTS: DemoScript[] = [
  {
    id: "bank-kyc",
    title: "बैंक KYC वाला कॉल",
    titleEn: "Fake bank KYC – asks for OTP",
    callerNumber: "+91 98301 47726",
    isScam: true,
    lines: [
      { speaker: "caller", text: "नमस्ते मैडम, मैं SBI बैंक के हेड ऑफिस से बोल रहा हूँ।" },
      { speaker: "parent", text: "हाँ जी, बोलिए।" },
      {
        speaker: "caller",
        text: "आपका KYC अपडेट नहीं हुआ है। आज रात बारह बजे आपका account block हो जाएगा।",
      },
      { speaker: "parent", text: "अरे, ऐसा क्यों? मैंने तो कुछ नहीं किया।" },
      {
        speaker: "caller",
        text: "घबराइए मत, मैं अभी ठीक कर देता हूँ। आपके फ़ोन पर एक OTP आया होगा।",
      },
      { speaker: "caller", text: "वो छह अंक का OTP जल्दी बताइए, वरना पेंशन भी रुक जाएगी।" },
      { speaker: "caller", text: "और ये बात किसी को मत बताना, ये बैंक का गोपनीय काम है।" },
    ],
  },
  {
    id: "digital-arrest",
    title: "नकली पुलिस – डिजिटल अरेस्ट",
    titleEn: '"Digital arrest" by fake police',
    callerNumber: "+91 70112 90385",
    isScam: true,
    lines: [
      { speaker: "caller", text: "मैं मुंबई क्राइम ब्रांच से इंस्पेक्टर राठौड़ बोल रहा हूँ।" },
      {
        speaker: "caller",
        text: "आपके आधार कार्ड से एक कूरियर पार्सल पकड़ा गया है, उसमें ड्रग्स मिले हैं।",
      },
      { speaker: "parent", text: "क्या? मेरा कोई पार्सल नहीं है साहब।" },
      { speaker: "caller", text: "आपके नाम पर वारंट निकला है। अब आप digital arrest में हैं।" },
      { speaker: "caller", text: "फ़ोन मत काटना, और घर में किसी को मत बताना।" },
      {
        speaker: "caller",
        text: "केस बंद करने के लिए अभी दो लाख रुपये सिक्योरिटी अकाउंट में ट्रांसफर कीजिए, वरना पुलिस घर आ जाएगी।",
      },
    ],
  },
  {
    id: "family-emergency",
    title: "बेटे का एक्सीडेंट – पैसे भेजो",
    titleEn: "Family emergency money request",
    callerNumber: "+91 88004 51209",
    isScam: true,
    lines: [
      { speaker: "caller", text: "हैलो आंटी, मैं रोहन का दोस्त बोल रहा हूँ।" },
      { speaker: "caller", text: "रोहन का एक्सीडेंट हो गया है, हम अस्पताल में हैं।" },
      { speaker: "parent", text: "हे भगवान! वो ठीक तो है?" },
      {
        speaker: "caller",
        text: "डॉक्टर कह रहे हैं ऑपरेशन तुरंत करना पड़ेगा। पचास हज़ार रुपये चाहिए।",
      },
      { speaker: "caller", text: "आप अभी इस नंबर पर UPI से पैसे भेज दो, दस मिनट में।" },
      { speaker: "caller", text: "अंकल को मत बताना, वो घबरा जाएँगे।" },
    ],
  },
  {
    id: "delivery",
    title: "पार्सल डिलीवरी (सामान्य कॉल)",
    titleEn: "Normal call – delivery confirmation",
    callerNumber: "+91 96207 33418",
    isScam: false,
    lines: [
      { speaker: "caller", text: "नमस्ते जी, मैं डेल्हीवरी से बोल रहा हूँ।" },
      { speaker: "caller", text: "आपका Amazon वाला पार्सल आया है, आज शाम को दे जाऊँगा।" },
      { speaker: "parent", text: "अच्छा, ठीक है। मैं घर पर ही हूँ।" },
      { speaker: "caller", text: "ठीक है जी, शाम छह बजे तक आता हूँ। गेट पर मिल जाइएगा।" },
      { speaker: "parent", text: "हाँ बेटा, धन्यवाद।" },
    ],
  },
];

export const PRACTICE_SCRIPT_ID = "bank-kyc";

export function getScript(id: string): DemoScript | undefined {
  return DEMO_SCRIPTS.find((s) => s.id === id);
}
