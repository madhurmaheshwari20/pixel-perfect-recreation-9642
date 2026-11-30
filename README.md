# Raksha (रक्षा) – scam call protection for elderly parents

Raksha protects elderly parents in India from scam phone calls.

During a suspicious call the parent taps the floating green **Raksha** button. Raksha listens quietly.
If it hears scam patterns (OTP or payment demands, "digital arrest", "kisi ko mat batana"…) together
with pressure to act fast, the phone **vibrates**, the button **turns red and pulses**, and a big message says
**"Fraud call. Call kaat dijiye."** When the call ends, Raksha explains in simple Hindi what happened
("Ye call fraud tha. Bank kabhi phone par OTP nahi maangta. Aapne sahi kiya.") and alerts the family.

Front-end only: React + Vite + TypeScript. No backend, no login, no database.

## One-command start

```bash
docker compose up --build
```

Open **http://localhost:3000**. That's it — no API keys and no `.env` file are needed.

The Node 20 build stage installs the committed Bun lockfile and runs
`RAKSHA_STATIC_BUILD=1 bun run build` (the Dockerfile supplies this flag automatically).
The static SPA output is **`dist/client`**, including **`index.html`**; no separate
`guardian/index.html` or `settings/index.html` is required. nginx serves this folder
with `try_files $uri $uri/ /index.html`, so opening or refreshing `/guardian` and
`/settings` works on port **3000** (`3000:80`). No production Node server is needed.

Publishing from Lovable uses the default build instead: it keeps the hosted dependency
bundler and prerenders the three public pages. Do not set `RAKSHA_STATIC_BUILD` in
Lovable; it is only for the nginx Docker image, not a required environment file.

(Without Docker: `bun install && bun run dev`, then open the printed URL.)

## Try demo mode (works without a mic or keys)

1. On the **Parent** screen (माता-पिता), pick a demo call:
   - बैंक KYC वाला कॉल – fake bank KYC asking for an OTP
   - नकली पुलिस – "digital arrest" by fake police
   - बेटे का एक्सीडेंट – family-emergency money request
   - पार्सल डिलीवरी – a normal delivery call that must **not** trigger an alert
2. The caller's lines are spoken with Hindi text-to-speech.
3. Tap the green **रक्षा** button (you can drag it anywhere). Every line Raksha hears is shown in the live
   transcript and fed to the detector, exactly as if heard live.
4. On a scam the button turns red, the phone vibrates and "Fraud call" appears. End the call to hear the
   Hindi explanation.

**See the family alert live:** open http://localhost:3000/guardian in a second tab (or click
**परिवार / Guardian**). Alerts arrive in real time through `BroadcastChannel` + `localStorage`.

On the Guardian screen you can also:
- choose who gets alerts for Mummy and Papa,
- turn on **Auto-guard unknown numbers** (Raksha starts listening by itself on calls from unknown numbers),
- send a **Practice call** – the Parent tab starts ringing so the parent can learn what the vibration means.

**Live mic mode:** tap "लाइव माइक से सुनें" on the Parent screen, then tap Raksha. It uses the browser's
speech recognition with `hi-IN`, which handles Hinglish.

## What needs a key

| Feature | Key needed? |
| --- | --- |
| Demo calls, offline scam rules, vibration, Hindi explanation, Guardian alerts, practice calls | No |
| Live mic mode | No (needs a browser with speech recognition) |
| AI second opinion | Yes – optional |

AI mode: open **Settings** (gear icon), paste a key for any OpenAI-compatible API, choose the model and
(optionally) the base URL. Every few seconds while Raksha is listening, the transcript is sent to
`/chat/completions` and the reply `{ isScam, scamType, confidence, reason }` can raise the alarm too.
The key is stored only in your browser's `localStorage`. Without a key the app shows
"AI key not set – using offline rules" and keeps working.

`.env.example` lists optional defaults for the Settings form only; nothing is required.

## Best on Android Chrome

Microphone (speech recognition) and vibration work best on **Android Chrome** over **localhost or https**.
Browsers block the microphone on plain-http addresses other than localhost, and desktop browsers and iOS
do not vibrate. Hindi text-to-speech uses whatever Hindi voice your device has installed.

### Android Chrome device test checklist

Run these checks on a **physical Android phone in Chrome**, not a desktop browser or emulator.
No AI key is needed. Use test phrases only; never speak a real OTP or account details.

**Before testing**
- [ ] Open Raksha over **HTTPS**, or localhost served on the phone itself. A computer's
  `http://192.168…:3000` address is not a secure microphone origin; use an HTTPS address instead.
- [ ] Keep Chrome in the foreground, turn up **media volume**, and disconnect Bluetooth headphones
  if you want sound from the phone speaker. Note the phone model, Android version and Chrome version.

**1. Hindi voice playback**
- [ ] On **माता-पिता / Parent**, start **बैंक KYC वाला कॉल**. Confirm the caller's Hindi lines are audible,
  not just visible on screen; keep **Speaker** on.
- [ ] Tap the green **रक्षा** button. Once the fraud warning appears, end the call and confirm the
  Hindi explanation is spoken.
- [ ] If silent, check media volume and audio output, then check Android's text-to-speech settings
  for an installed Hindi voice (the settings location varies by phone). Reload and repeat.
  Visible transcript text alone does **not** pass the voice playback check.

**2. Physical vibration**
- [ ] Start the bank KYC demo again and tap **रक्षा** before the caller finishes. When the warning
  appears, confirm the phone physically vibrates and the Raksha button turns red and pulses.
- [ ] Repeat with **पार्सल डिलीवरी** and tap **रक्षा**. Confirm it stays safe with **no danger vibration**.
- [ ] If the red warning appears without vibration, check the phone's vibration settings and
  Do Not Disturb, keep Chrome visible, and retry after tapping Raksha. Record vibration as failed
  or unavailable on that device; the red warning alone does **not** pass this check.

**3. Microphone permission and live recognition**
- [ ] End any demo. Select **लाइव माइक से सुनें**, then tap **रक्षा**. When Chrome asks for microphone
  access, choose **Allow**. If already allowed, a new prompt may not appear.
- [ ] Say a harmless Hindi sentence near the phone, such as “नमस्ते, मैं घर पर हूँ।” Confirm your words
  appear in the live transcript. This checks microphone input, not capture of an actual telephone call.
- [ ] End the session. In Chrome's site controls, reset or block the site's microphone permission,
  then start live mode and tap Raksha again. Deny the prompt if shown; confirm a microphone-permission
  error appears rather than treating silence as a safe call.
- [ ] Restore access through Chrome **Settings → Site settings → Microphone** (or the site's controls).
  Also check Android **Settings → Apps → Chrome → Permissions → Microphone** and the system microphone
  privacy switch if available. Reload Raksha, start live mode, tap **रक्षा**, and repeat the sentence;
  confirm the transcript returns.
- [ ] If permission is allowed but no transcript appears, check the secure address and internet
  connection; Chrome speech recognition may depend on an online service. Demo calls must still work
  without microphone permission or an AI key. End the live session when finished.

Record **pass / fail / unavailable** for each of the three checks, with any error shown. Browser tests
cannot substitute for these physical-device checks.

## Privacy

Raksha never records or stores audio. Speech is turned into text in the browser, checked, and thrown away.
Only a two-line text summary of a detected scam is kept (in `localStorage`) for the family alert.

## Code map

| File | What it does |
| --- | --- |
| `src/lib/raksha/detector.ts` | Offline rules: scored signals + urgency weighting; alerts only on strong signal + urgency |
| `src/lib/raksha/demo-scripts.ts` | The four Hinglish demo calls |
| `src/lib/raksha/alert-sync.ts` | Cross-tab alerts via BroadcastChannel + localStorage |
| `src/lib/raksha/ai-detector.ts` | Optional OpenAI-compatible check |
| `src/lib/raksha/speech.ts` | Speech recognition, Hindi TTS, vibration |
| `src/lib/raksha/explain.ts` | Hindi explanations and family summaries |
| `src/hooks/use-call-session.ts` | Runs one call end to end |
| `src/components/raksha/ParentView.tsx` | Screen 1 – parent's phone |
| `src/components/raksha/GuardianView.tsx` | Screen 2 – guardian's phone |
| `src/components/raksha/SettingsView.tsx` | AI key and model |
| `Dockerfile`, `docker/nginx.conf`, `docker-compose.yml` | Node 20 build → nginx on port 3000 |

Tests: `bun run test` (detector rules and AI reply parsing).
