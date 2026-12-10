# Profe Call Operating Standard (v240)

Scope: the Profe video call (`tools/vcall.js`, `tools/vcall.css`, embedded by `tools/patch_vcall.py`), plus the page code it depends on
(`utter()`, `streamSpeaker`, `tSend()`, `natChat()`, `micGuard()`), and the Android bridges (`TtsBridge`, `SttBridge`, `LlmBridge`, `bridge.js`).

## 1. Architecture (what "video" is here)

There is no streamed video and no paid avatar service. "Video" = a **locally drawn SVG character** animated on the phone.

| Stage | Component | Notes |
|---|---|---|
| Mic capture + recognition | Android `SttBridge` (one shared `SpeechRecognizer`, segmented sessions) behind `bridge.js`; browsers: Web Speech `SpeechRecognition` | Every recogniser is wrapped by `micGuard()` (one owner at a time). Language: `es-US`/`es-ES` plus `en-US` multi-language where the phone supports it |
| Turn detection | `vcListen()` + `vcEot()` (adaptive pause) + `vcHold()` (continuation while thinking) | Provisional words shown as provisional |
| Interpretation / reply | `tSend()` → commands, dictionary, then AI (`natChat` on-device Gemma/Qwen via `LlmBridge`, or a cloud engine if configured) | Replies stream (`part` events) |
| Speech | `streamSpeaker` → `speakMixed` → `utter()` → `speechSynthesis` (Android: `TtsBridge` = the phone's default TTS engine) | Voice chosen by `vxRank()`: variety first, then the look's gender, then quality, then "reports word positions" |
| Lip-sync | `hookSpeech()` wraps `speechSynthesis.speak/cancel`; `onstart`/`onboundary`/`onend` drive `AV` | Timing source = the TTS engine's word events (Android `onRangeStart`, tied to playback); text-paced fallback only when the engine sends none |
| Render | `vcScene()` (SVG, built once per call) + `vcAnimate()` (one `requestAnimationFrame` loop, attribute updates only) | No WebGL, no network assets |
| State / lifecycle | `VC.st` (connecting, listening, thinking, speaking, paused) + independent `VC.muted`, `VC.cc`, camera | `VC.gen` invalidates stale callbacks |

Failure boundaries: TTS engine (voices, word events), recogniser (availability, language packs, errors), on-device model (load time, generation speed), the page's main thread (shared with the rest of the app).

## 2. The standard

| # | Rule | Why | Where | Test |
|---|---|---|---|---|
| A | One call at a time; one mic owner; the chat's `listen()`/`hfCapture()`/`autoAgain()`/`afterSpeech()` stand down while `__vcOn` | Competing recognisers truncate speech | `vcOpen`, `micGuard`, patch_vcall hooks | sVC, sMG, stress test (re-entry ×8: one root, no owner leak) |
| B | Explicit states; mute/captions/camera are separate flags | "Muted while speaking" must stay valid | `vcSet()`, `VC.muted` | sVC (states, mute) |
| C | Mouth timing comes from the engine's word events for the utterance being played; text pacing only as fallback | Lip-sync must follow audio | `hookSpeech`, `avWord`, `avKeys` | sVC lip-sync (median ~13 ms, p95 30–70 ms in automation) |
| D | A turn ends only after a learner-length pause; unfinished sentences wait longer; speech during "thinking" continues the turn | No truncation | `vcEot`, `vcHold`, `VC.contDrop` | sVC #17 |
| E | Interrupt/end bump `VC.gen` and `SPK_GEN`, abort the generation (`tCtl`), cancel speech, close the mouth | No stale audio/animation | `vcInterrupt`, `vcEnd` | stress test A/B: 0 utterances after interrupt/end; sVC interrupt <400 ms |
| F | Bounded work: one animation loop; no page-wide DOM churn; caption buffer is one turn | Jank, battery, delayed speech events | `vcAnimate`, `CAP`, sIDLE | sIDLE (idle screens 0 work; call ≤70 frames/s) |
| G | Degrade: audio-only if the scene fails; reduced motion stops sway/gaze | Keep the conversation | `vcxHTML` (`VC.audioOnly`), `reduce` | sVC (forced face failure → audio only) |
| H | Observable without content: timings per turn (`eot`, `lat`, `total`) in call settings; no raw audio stored | Diagnose privately | `VC.metrics`, `vcSheet` | sVC |
| I | Done = end-to-end evidence (tests below + real-device checks), not a moving face | — | this file | — |
| J | Honest about the platform: no background/locked-screen listening claimed; camera optional and asked only when turned on; voices limited to what the phone has | Trust | `vcCam`, `accVoiceLine`, `pvVoiceMatch` | sVC camera, sACC |

Platform references: Web Speech API (W3C draft, MDN `SpeechSynthesisUtterance.onboundary`, `SpeechRecognition`), Android `UtteranceProgressListener.onRangeStart` (API 26+), Android `SpeechRecognizer` (segmented sessions API 33+), `requestAnimationFrame` (HTML Living Standard).

## 3. Issue register (v239 audit)

| ID | Pri | Issue | Evidence | Root cause | Status |
|---|---|---|---|---|---|
| I-1 | P0 | Whole app busy every frame: ~360 observer callbacks/s, each re-scanning the page (unquote, prose formatting, phrase marking) | rAF/mutation counter: idle lesson page 360 rAF/s; call 22 fps at 4× CPU throttle | `raTopUI()` compared `innerHTML` with its own string (SVG re-serialised → never equal) and rewrote the Listen button; `gpBtns()` rewrote labels; both fed MutationObservers → infinite loop (since v219) | **Fixed** (0/s idle on 18 screens; call 31 fps at 4×) |
| I-2 | P1 | Call replies silent until fully written | Code: `streamSpeaker.feed` returned when the chat panel was hidden (always, in a call) | Gate for the chat panel | Fixed v237 (sNAT) |
| I-3 | P1 | Two caption words lit at once | Screenshot | `capMark` cleared only the first `.on` | **Fixed** |
| I-4 | P1 | Learner cut off at pauses | v235 analysis | Fixed pause thresholds | Fixed v235/v237 (`vcEot`, `vcHold`) |
| I-5 | P1 | Voice ≠ look | v235 | No gender in voice choice | Fixed v235/v238 (Readium table, Samsung `SMTf/SMTm`) |
| I-6 | P1 | Highlight/mouth drift with some voices | Field report | Engines that send no word events (often online voices) | Mitigated v237 (learned and down-ranked) |
| I-7 | P2 | Response time depends on on-device model speed | Not measurable here | Gemma prefill/generation on the phone | Open: needs device measurement (call settings shows it) |
| I-8 | P2 | Mixed English/Spanish recognition quality | Not testable here | Phone recogniser | Open: device test |

## 3b. v240: sustained lip-sync, Spanish first, coaching, thinking

**Lip-sync stopping mid-reply — root cause (reproduced in `sLIP.js`).** When the voice engine stops sending word positions
partway through a long utterance (chunked engines report only the first words), or sends none and speaks slower than the
app's assumed pace, the text-paced fallback reached the last word early and closed the mouth while the audio kept playing.
Before the fix, with a 23 s reply, the mouth was open in only 17–20 % of the last third (vs ~70 % at the start).
Fix (`avWord`, `vcAnimate`): word events never move the position backwards (positions that restart per sentence count as
«next word»); the voice's real pace is learned from word events, or from how long each utterance took when there are none
(`AV.mpc`); the fallback places the mouth by elapsed time over the text left, with pauses at punctuation, and stretches
when the voice is slower, so it can't run out before `onend`. After: open 64–80 % in every third for all four engine
behaviours; position error median 0 ms with word events, ≈0.7 s with no word events at all (an estimate; real phones
that report positions get the exact timing).

**Spanish first (default «Spanish first» mode, `VC_LANG.bilingual`).** Profe speaks Spanish all call, doesn't translate,
answers English with the Spanish way to say it and an invitation to try («Puedes decir: “Perdí el autobús”…»), and treats
one English word as not a switch. Bilingual confirmations drop their English half (`vcSay`). One Spanish voice says the
whole reply (`vcVoiceTag`); Profe's English voice (same gender as the look) is used only for a coaching sentence of 5+
English words when coaching is on (`vcEnOK`: explicit request this turn, a repeated mistake, or «Mostly English» mode).

**English coaching for repeated mistakes.** Each learner turn is checked offline (`quickFixes`); a mistake type seen
N times (Settings › English help: 2, 3 (default) or only when asked) adds a one-turn coaching instruction to the brief
(say what goes wrong in English, give the Spanish in an example, invite a retry, back to Spanish; check it isn't a
recognition error). The count resets after coaching.

**Thinking.** «Thinking…» state + brows/eyes; on about half the turns (never two in a row), once the wait passes 0.9 s, a
hand rests under the chin (to the side, below the mouth) and leaves at once when speech starts, the learner talks
(`vcHold`), or the call ends. Hidden with reduced motion. Driven by the real state only (`VC.st`), never a delay.

## 3c. v397 audit: Tab S9 FE call, 9 Dec 2026 22:33–22:56 (23 min, translation practice, build 202612100158 = v396)

Checked against §2 and tools/CORRECTION_SPEC.md (the learner: «my answers were being deliberately misinterpreted without much clue on
what to say or how to improve… the teacher cut away from questions I was getting wrong»).

| Time | What happened | Standard | Fix (v397) |
|---|---|---|---|
| 22:40:44 | Retry wrong → «Bien, lo practicaremos otra vez más tarde» + next sentence | Teach until understood; the learner decides when to move on | No automatic move-on: 2nd wrong try gives the words + why; still wrong → built piece by piece; «siguiente» moves on |
| 22:40:59 | The learner said the previous sentence again → «Creo que eso no era para mí» | Never treat a real attempt as off-task | An answer to the previous sentence is marked against it |
| 22:41:43, 22:48:04, 22:53:10 | «Casi. Revisa preg… / compramos: aquí va otra forma del verbo» | Say what is wrong, why, and how to improve | Word-by-word breakdown in English: what works + the rule; what to fix + meaning + rule + clue |
| 22:42:31–22:43:51 | App-owned mic audio failing: sessions ending every 0.3–3 s, the learner unheard for 52 s | §2 A (one working mic) | Own audio off for the run after 3 empty sessions < 1.5 s apart |
| 22:43:58 | «(no) comprendo, ¿puedes repetir?» → «Creo que eso no era para mí» | «repite / no entiendo» → repeat / explain | Repeat requests anywhere in a short turn; «no entiendo» also explains the task |
| 22:44:57 | «la fiesta fui la fiesta fui La fiesta fue» → «Revisa el artículo la» (the article was right) | Never correct what was right | The last start of a restarted answer is graded |
| 22:48:04 | «Ya compramos los billetes» (normal in Latin America) → «Revisa compramos» | Accept valid regional answers (v387 policy) | With the LatAm variety, haber + participle answers accept the preterite, with a note |
| 22:54:35 | «I un problema, no puedes comprenderme» → «Creo que eso no era para mí» | Respond to the learner, not the transcript | An apology and the slow way, piece by piece |
| 22:54:56 | «traduce para mí» → «para mí en inglés es: as far as I know» | Requests about the sentence on screen go to the exercise | Help: a start + key words, then the whole answer with why |
| 22:55:17 | «no sé» → answer + next sentence | Teach, don't skip | «no sé» teaches the answer, then «Now you say it» |
| all call | «Un momento… el micrófono se reinicia» every ~5 s of silence (57×) | §2 B: states shown are real states | Routine silent restarts show nothing |
| 22:41–23:05 | «lighter canvas» while thinking / after the background → the face stayed soft | §2 F/G | Only speaking/listening frames count; quality comes back |

## 4. Measurements (automation, desktop Chromium emulating a Pixel 7; NOT a real phone)

| Metric | Before | After |
|---|---|---|
| Idle page animation callbacks/s | 360 | 0 |
| Idle page DOM mutations/s | ~180 | 0 |
| Call frame rate, 4× CPU throttle | 22 fps (p95 frame 67 ms) | 31 fps (p95 50 ms) |
| Stop after interrupt (tap) | <400 ms | <400 ms |
| Utterances after interrupt / after end during generation | — | 0 / 0 |
| Re-entry ×8 | — | 1 root, 0 mic owners left, 1 loop |
| First speech after end of turn (mock model writing 1 sentence/450 ms) | whole answer (≈4 s) | ≈ end-of-turn wait + first sentence (sNAT) |

## 5. Test matrix

| Area | Status | How |
|---|---|---|
| Sustained lip-sync (4 engine behaviours × start/middle/end, closes after) | PASSED | sLIP (4) — mocked engines |
| Spanish-first voice, brief, repeated-mistake coaching, English request, thinking gesture | PASSED | sSPA (6) — automation |
| Call states, mute, captions, camera, end, re-entry, layout, lip-sync timing | PASSED | sVC (43) — automation with mocked speech/mic/camera |
| Streaming replies, preload, short answers | PASSED | sNAT (5) — mocked on-device model |
| Variety + gender voice choice | PASSED | sACC (40) — mocked voice lists |
| Idle work / loop regression | PASSED | sIDLE (3) |
| Interrupt/end during generation, re-entry, navigation | PASSED | stress script (automation) |
| Real microphone, accents, noise, speakerphone vs headphones | NOT TESTED | needs the phone |
| Real on-device model latency, 30-min session, thermal | NOT TESTED | needs the phone |
| iOS | NOT TESTED | no device |

## 6. Rollout and rollback

- Ships with the web app (no APK change). Rollback: revert the commit, or `VC_FLAG = false` / `TS.vcall = false` to hide the call.
- Monitor: call settings timing line (per call), learner reports with screenshots of call settings.
- Next validation on a real phone: a 15-minute call with the four example sentences, an interrupt, «Barcelona es la capital de España», and a lesson command; read the timing line after.

## §3d v398: listening to a non-native speaker, prosody, mouth by sound, thinking
- What the learner said is read in context:
  - the phone's alternatives are checked against Profe's last words;
  - a word that sounds like a word Profe just said is that word («Hugo / yugo / Google» → «jugo»);
  - learner forms of irregular verbs are understood, then corrected.
- Teaching replies use learner-directed prosody: a brighter voice for praise, pauses before each fix, a slower voice for the Spanish words of a fix.
- Visemes are built from each letter's sound, with dominance blending. Thinking follows the gaze-aversion research: one look away, then back to eye contact.
