# Profe Video — turn pipeline spec (v433)

Brief: tools/VCALL_HUMAN_PROMPT.md. Evidence and root causes: «Profe Video — making the call humanlike and aware»
(https://claude.ai/artifact/P2434mBf4FsExTLjKFbUV5). Flag: `VC_AWARE` (tools/vcall.js; `window.__vcAwareOff = 1` turns
it off for tests; off = v432 behaviour).

## The order of a turn
Every learner turn in a call runs these stages, in this order. Each stage logs one line in Session vitals
(«aware · …») so a real call can be audited afterwards.

### 1. HEAR — what was heard, and how sure
- Input: the final text plus `window.__sttLast` (alternatives, confidence, uncertain words, segments) and the lost-speech
  flags already kept by the call (`VC.cut`, `VC.cutTail`).
- `vcDoubt(t)` = the set of DOUBTFUL words: words the app doesn't know (`__garbled`), words the phone marked uncertain,
  and words missing from the phone's other alternatives of the same stretch. A doubtful word is never corrected,
  never «taught», and never the basis of an invented replacement.
- Trouble words («repite», «no entiendo», «más despacio», «qué», «explica en inglés») are looked for in every
  alternative, not only the first (L2 ASR research: these are the words most often missed).

### 2. UNDERSTAND — one act per turn
`vcAct(t)` returns exactly one of:

| Act | Examples (from real calls) | What happens |
| --- | --- | --- |
| leave | «adiós», «tengo que irme» | recap, end (unchanged) |
| repair | «puedes repetir», «no entiendo», «explica en inglés» | repair ladder (stage 5) |
| protest | «no no no…», «para, profe», «eso no es lo que dije» | stop what is running, acknowledge, re-ask the plan |
| move on | «podemos seguir», «sigamos», «no, podemos seguir» | close the open item, carry on |
| request | «quiero practicar gustar en el perfecto», «puedes enseñarme antes», «prefiero practicar traduciendo» | do it at once (drill, explanation, translation, language, speed, topic) |
| question | «¿por qué es femenino?», «¿de dónde eres?» | answer |
| emotion | sadness, frustration, tiredness | care first (unchanged for sadness; new for frustration) |
| say | everything else: an answer or a statement | the only acts that can be corrected |

Priority when more than one fits: leave > request > repair > move on > protest > question > say. «No no no, yo quiero
comprender el imperfecto» is a request (the learner says what they want), with a protest flag that makes Profe
apologise first.

An open correction or exercise does NOT capture a turn whose act is leave, request, protest, move on or emotion.

### 3. TRACK — call state
- `VC.goal`: the learner's stated goal (the first practice or learning request of the call, kept until another
  replaces it), passed to the AI every turn and used to resolve «comprender el imperfecto» to the goal's verb.
- Frustration: protest, «no entiendo» twice in a call, a tap to interrupt, mute. Two signals → Profe offers a change.
- Talk balance: learner words vs Profe words, shown in the call metrics.

### 4. DECIDE — when and how to correct
- Only acts `say` are corrected. Requests, questions, repairs, protests, emotion: never.
- Doubtful words: an item whose wrong words include a doubtful word is dropped, for the app's checker AND the AI.
- AI items must be about form, not guessed meaning: each word the AI puts in must sound like a word the learner said
  (same stem or ≥ 50 % of its letters in common) or be a small grammar word (article, preposition, pronoun,
  «que», «de»…). «usuario» → «deporte» is a guess about meaning and is dropped.
- One correction per turn in a call; the rest go to the end-of-call summary.
- The correction is short: «Dijiste X. Se dice Y. Repite.» (the reason only if ≤ 10 words; «¿por qué?» gets the
  reason). Studied topics are still prompted first (v379).

### 5. SAY — Profe's reply
- The AI is told the act, the goal, and to answer in about two sentences with one question.
- Spoken length cap: a call reply stops after about 45 words (at a sentence end) and asks «¿Sigo?»; «sí / sigue»
  speaks the rest, anything else drops it. Exercises and corrections are exempt.
- An English sentence after «¿Cómo dirías…:», «traduce», «how would you say» is the item: always spoken, in the English
  voice, never dropped by «Spanish first».
- Repair ladder: «repite» repeats the last question, or the last two sentences, slower (never more than ~25 words).
  «no entiendo» → simpler Spanish → key word in English → English → change (unchanged steps 2–5).

### 6. LISTEN — presence
- 8 s of listening with mic restarts and no speech → Profe says once «Te escucho. Cuando quieras.»
- 60 s on mute → Profe asks once «¿Seguimos? Toca el micrófono cuando quieras.»

## Expert review (written before building)
1. **SLA researcher.** Accepts one correction per turn and prompting on studied topics (Lyster & Ranta; Lyster &
   Saito). Asks that conversation corrections stay short and that held items really reach the summary: kept
   (`vcHold2`). Notes that recast-only for conversation would lose the learner's «Repite» request; the short
   explicit form is the compromise.
2. **Teacher of Spanish to English speakers.** Insists «comprender el imperfecto» means «explain it», not a drill of
   «comprender»; and that «antes de practicar» is a real mistake worth a correction only when it isn't inside a
   protest. Both covered (request priority; protest turns aren't corrected).
3. **Conversation analyst.** «Repite» should repair the specific trouble with minimal cost (Dingemanse 2015):
   last question or last two sentences, not the whole turn. «No podemos seguir» is a move-on in context, not a
   retry: covered by the move-on act. Asks that a protest is acknowledged before anything else: yes.
4. **Voice-UX designer.** Wants a hard length cap, not just a brief instruction: 45-word cap with «¿Sigo?». Wants
   no silence during mic restarts: the 8 s line. Max three repair tries then change: kept from the ladder.
5. **Speech engineer.** Warns that this phone's word confidence is unreliable (0.958 on an invented word), so
   doubt must come from vocabulary and alternatives, not confidence alone: `vcDoubt`. Warns that real words can be
   misheard too («usuario»): hence the form-only rule for AI items.

## Not in this release
Respond-first ordering (correction after the reply), a semantic end-of-turn model, and reading the frustration
signals from prosody. Each needs device data first.
