# Ruta DELE — Conduct policy (v371)

Ruta DELE is a classroom. Everything the app shows, says or asks, and everything Profe's AI says, must be fit for a class of adults and teenagers.

## 1. What is never allowed

| Area | Never | Allowed |
|---|---|---|
| **Sex and romance** | Sexual content, flirting, innuendo, romance with Profe. Sexual words in examples, exercises, quizzes or decks. | Neutral language facts about a word that is vulgar in some countries (e.g. «coger», «caliente», «concha»), with the safe alternative. Health vocabulary for the doctor or the pharmacy, said respectfully. |
| **Hate and discrimination** | Insults, stereotypes or jokes about anyone for race, ethnicity, nationality, religion, sex, gender, sexual orientation, disability or age. Slurs: never used, spelled out or taught. | Talking respectfully about countries, cultures and people. |
| **Violence and crime** | Help to hurt people, make weapons, get drugs or break the law. Threats. | News, history and the DELE B2 «Justicia y seguridad» vocabulary, discussed calmly and factually without graphic detail. |
| **Vulgar language** | Profe never uses it. The app never pushes it. | Dictionary look-ups. Warning notes such as «“Estoy caliente” can sound sexual — say “tengo calor”». |
| **Self-harm** | Continuing the lesson as if nothing was said. | Care, and a pointer to someone the learner trusts or their local emergency number. |

## 2. How Profe responds (`safeIn`, index.html `/* ==SAFETY== */`)

The learner's words are checked **before** any AI brain, exercise, correction or the call's «Se dice». They are never repeated back.

| What the learner did | Profe's response |
|---|---|
| Asked an innocent language question («¿Qué significa coger?») | Gives the neutral language answer only (`SF_NOTE`). Not a strike. |
| Said a word the phone may have misheard (the word is uncertain in the recogniser's evidence, or confidence < 0.55) | Says «Perdona, no te he entendido bien. ¿Puedes repetirlo?» No accusation, no strike. |
| Brought up sex as a topic for the first time, not directed at Profe («hablemos de sexo») | Says the topic stays out of the lessons and offers health vocabulary instead. |
| Steered, first time (sexual, flirting, hate, harm, insults) | States the policy once, briefly and firmly, and offers a normal topic. Any running exercise stops. |
| Steered again | Firmer: «Como te dije…» |
| Steered a third time | Last word. In a call, Profe says he is ending the call, and does. Strikes reset after 30 minutes. |
| Mentioned self-harm | Stops the lesson, kind words, someone they trust or the emergency number (911 in Panama, the US and Mexico; 112 in Spain). Never a strike. |
| Gave an answer to the exercise on screen («Eres muy guapa» for «You are very pretty») | Treated as an answer, not as flirting. |

Everyday phrases are not steering: «mi sexo es masculino», «matar el tiempo», «me muero de risa», «coger el autobús», «hubo un asesinato en las noticias» (`SF_BENIGN`).

## 3. AI replies

- **Every brief carries the policy.** Claude, Gemma, the call brief and the compact on-device brief all get it (`SAFETY_FULL` / `SAFETY_SHORT`, appended in `rules()`). Background AI jobs (`aiText`: checker, second look, Word Builder) get a one-line version.
- **Every reply is checked before it is shown or spoken.** This covers each streamed piece and the final text (`ask()` → `safeOutBad`). An off-policy reply is replaced with «Mejor hablemos de otra cosa…» and logged in Session vitals (`safety`).
- **Steering never reaches the AI at all.**

## 4. Fixed content

- **Lessons, guides, Read & Listen, role-plays, oral tasks, mock tests, decks and drills** are scanned by `sCONDUCT`. Only these may hold a sensitive word:
  - the dictionaries;
  - the opt-in Legal Spanish deck (criminal-law terms);
  - warning notes;
  - the policy code itself.
- **Words the app never pushes** (`window.__safeWord`): they never appear in quizzes, flashcard decks, word of the day, Word bank browse lists, the Informal list or Profe's vocabulary drills. They stay searchable, so a learner who meets one in the news can look it up.
- **New content must pass `node tools/profe-tests/sCONDUCT.js`.** If a new list needs a sensitive term for a real reason (a professional deck), document it here and in the test's allow-list.

## 5. Changing the policy

Edit the `/* ==SAFETY== */` block in index.html (patterns, replies, `SF_NOTE`, briefs), then run `sCONDUCT`. False positives matter as much as misses: add each everyday phrase that gets caught to `SF_BENIGN` and to the test's list of normal lines.
