# Profe's video call: speak at the learner's real level (v373)

**Brief.** A native Panamanian speaker tried the call on 7 Dec 2026 (S24, build 202612071616), and Profe spoke to him like a beginner. The call took its level from the last lesson opened on the phone. The level setting lived only in the chat panel, and its «Open» choice was ignored in calls. The phone's AI, Gemma, mostly turned his answers back into questions: «¿Estudias sobre el cfi?», «¿Qué es el cfi?», «¿Los cursos son de finanzas?».

Make the call meet learners where they are:
- Give them a visible, easy level control.
- Let Auto follow how they actually speak.
- Make the phone's AI a real conversation partner.

## 1. The level is in the call
- Call settings has a «Level» group: **Auto · matches how you speak** · A1 · A2 · B1 · B2 · C1 · C2 · **Open · natural Spanish**.
- It is the same setting as the chat panel's Level menu (`TS.clvl`: "" = Auto, `a1`…`c2`, `open`). Changing it in one place changes it in the other.
- The call's top bar shows the level in use next to the AI: «B2 · powered by Gemma» (Auto: «Auto B2 · …»).
- The sheet says where the level comes from: «Now B2 · from how you speak», «Now A2 · from your lessons» or «Fixed».

## 2. «Open» works in calls
- «Open» means natural, unsimplified Spanish. The call uses the C2 brief (educated native speaker) and never simplifies unless asked.

## 3. Auto listens (`vcHearLevel`)
1. **Start.** Auto starts from the lesson level (`S.last.l`, else A2), as before.
2. **Evidence.** After every learner turn in Spanish of 4 or more words, the call reads the last five such turns:
   - average words per turn (6+, 10+, 14+);
   - connectors (aunque, sin embargo, ya que, siempre que, de hecho, o sea…);
   - subjunctive and conditional forms (pudiéramos, quisiera, hubiera, podría…);
   - periphrases (ando / estoy / sigo / llevo + gerund);
   - natural colloquial markers (ahorita, o sea, pues, chévere…).
3. **Score.** Each feature adds points: A1 < 2, A2 2, B1 3, B2 4, C1 5–6, C2 7+.
4. **When it moves.** With at least 2 turns of evidence, Auto moves UP to that level if it is higher. It never goes below the lesson level on its own.
5. **Saying so.** The first time it moves up in a call, Profe says so once, briefly: «Hablas muy bien: voy a hablar más natural.» Later changes only update the chip.
6. **Easier.** «Más fácil», «no entiendo», «more simply» (twice in a call) move it one level down.
7. **What sees the change.** The level the call uses (`learnerLevel()` while a call is on) feeds every brief: Claude's and Gemma's, `vcTeach`, the call core.
8. **Logging.** Each change is logged in Session vitals («call level → B2 · heard 12 words/turn …»).
9. **The phone AI's session.** It is keyed by the level in use, so a change starts a fresh session with a recap of the last turns. The conversation is not lost.

## 4. Replies from the phone's AI that move the conversation on
- Both briefs (`callCore` for Gemma, `vcTeach` for Claude) say:
  - Never answer by turning the learner's words into a question.
  - First react with something of your own (a comment, a short fact, a link to something they said), then ask ONE new question that goes further.
  - At B2 and above, share a view and ask why; don't only ask for definitions.
- **Backstop.** A reply that only echoes the learner's words as a question («¿Estudias sobre el cfi?») gets one short fresh try with that instruction, phone AI only. If the retry is no better, the original stands.

## Tests
- `node tools/profe-tests/sCLVL.js` must pass:
  - the settings group;
  - the chip;
  - Open = C2 brief;
  - Auto rising from the tester's real lines and announcing it once;
  - «más fácil» lowering it;
  - a fixed level never moving;
  - the brief level changing the phone AI's session key;
  - the anti-echo instruction in both briefs;
  - the echo detector (real echoes vs real replies).
- sVC, sINTRO, sCALL11–13, sASK and sCONDUCT must still pass.
