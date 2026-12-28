# Profe's natural voice and live conversation (v451, 28 Dec 2026)

Request: «you have a natural sounding voice aura and I would love for Profe to benefit from that… use the latest tech based on research».
Code: `tools/livevoice.js`, embedded before the call block by `python3 tools/patch_livevoice.py index.html`. Test: `node tools/profe-tests/sNV.js`
(28 checks) against `gemlive.js`, a stand-in for the service. **It has never been run against the real Google service from here** (the
workspace can't reach it): the learner's session vitals are the check. First one, 28 Dec: 23 of 28 lines natural, first sound 0.7 s; fixes in v452.

## What was compared (Dec 2026)
| Option | Verdict |
|---|---|
| Gemini 4 Live (2 Dec 2026) | Chosen. Free tier (65,000 tokens a minute; requests per day not published), ~0.4 s to first sound (Google's figure), one voice for both languages, hears and speaks |
| Gemini 3.8 Flash TTS | Better at reading a script, but the free tier is 10 requests a day |
| Groq Orpheus | No Spanish |
| Supertonic 3 on the phone (sherpa-onnx) | Best free offline candidate; needs APK work and a 100–380 MB download. Next step for people without a key |
| Kokoro in the browser | Too slow on phones |

## 1. Natural voice (`NV`) — on when a Gemini key is saved
- Only utterances from `profeUtter()` (`u.__pv`). Texts read aloud, drills and the picture dictionary keep the phone's voices.
- One session: the brief makes it a voice actor; each line is `<line>…</line>` and nothing else (v452: a fresh session read «TONE / SAY» aloud), after four seeded example lines. Same events as speech synthesis, plus loudness, F1/F2 and the exact start, so lips and captions follow the sound itself.
- The phone's voice takes the line when: no sound in 2.2 s, other words than the line (`nvWrong`, from the output transcript), connection lost. A stumble is said again on a fresh connection first (v452); three silences in a row → 1 min pause; free limit → 15 min; refused key → 2 h; option refused (1007) → once more with the basic request.
- Each line re-bills what the session already holds, so a fresh session starts after 30 lines or 2 min of speech, between lines.
- `turnComplete` arrives long after `generationComplete` (often during the next line): it never closes the next line (`NV.owed`).
- The AudioContext is closed after the last line and before any microphone (Android's recogniser refuses to open beside one). «Interrupt by voice» is therefore off with this voice; tapping works, and Live allows talking over him.
- Voice gender always fits the picture (`NV_LOOK`, `NV_VOICES`); speeds use WSOLA, which keeps the pitch.

## 2. Live conversation (`LVT`) — opt-in, Call settings › Conversation
- Free conversation only (`lvWant`): with an exercise, an open correction or a check on, the app's own loop runs, in the same voice.
- The app decides first on every turn heard: conduct policy, goodbye, exercise requests. Tools: `start_practice`, `note_correction` (panel + review), `end_call`. The app's checker adds what Profe let pass to the review.
- Echo: while Profe speaks, silence is sent unless something clearly louder than his echo lasts 0.15 s; then the learner's words go through from their start.
- Any failure → the call carries on step by step, with a one-line reason.
