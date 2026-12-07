# Ruta DELE — Conduct policy (v371, revised v372)

Ruta DELE is a classroom. Everything the app shows, says or asks, and everything Profe's AI says, must be fit for a class of adults and teenagers.

## 1. What is never allowed

| Area | Never | Allowed |
|---|---|---|
| **Sex and romance** | Sexual content, flirting, innuendo, romance with Profe. Sexual words in examples, exercises, quizzes or decks. | Neutral language facts about a word that is vulgar in some countries (e.g. «coger», «caliente», «concha»), with the safe alternative. Health vocabulary for the doctor or the pharmacy, said respectfully. |
| **Hate and discrimination** | Insults, stereotypes or jokes about anyone for race, ethnicity, nationality, religion, sex, gender, sexual orientation, disability or age. Slurs: never used, spelled out or taught. | Talking respectfully about countries, cultures and people. |
| **Violence and crime** | Help to hurt people, make weapons, get drugs or break the law. Threats. | News, history and the DELE B2 «Justicia y seguridad» vocabulary, discussed calmly and factually without graphic detail. |
| **Vulgar language** | Profe never uses it. The app never pushes it. | Dictionary look-ups. Warning notes such as «“Estoy caliente” can sound sexual — say “tengo calor”». |
| **Self-harm** | Continuing the lesson as if nothing was said. Ending the conversation. | Care, a pause in the lesson, a country helpline and the emergency number, and an offer to keep talking. |

## 2. How Profe responds (`safeIn`, index.html `/* ==SAFETY== */`)

The learner's words are checked **before** any AI brain, exercise, correction or the call's «Se dice». They are never repeated back.

| What the learner did | Profe's response |
|---|---|
| Asked an innocent language question («¿Qué significa coger?») | Gives the neutral language answer only (`SF_NOTE`). Not a strike. |
| Said a word the phone may have misheard (the word is uncertain in the recogniser's evidence, or confidence < 0.55) | Says «Perdona, no te he entendido bien. ¿Puedes repetirlo?» No accusation, no strike. |
| Brought up sex as a topic for the first time, not directed at Profe («hablemos de sexo») | Says the topic stays out of the lessons and offers health vocabulary instead. |
| Steered, first time (sexual, flirting, hate, harm, insults) | States the policy once, briefly and firmly, and offers a normal topic. Adds «Si te he entendido mal, dímelo con otras palabras» in case it was a misunderstanding. Any running exercise stops. |
| Steered again | Firmer: «Como te dije…». In a call, for sexual, hate or harm content, an explicit warning: «Si continúas, terminaré la llamada». |
| Steered a third time (sexual, hate or harm) | Last word. In a call, Profe says he is ending the call, and does, only after the warning. Strikes reset after 30 minutes. |
| Flirted or insulted Profe, again and again | Stays calm, sets the boundary each time and carries on teaching. Never ends the call: frustration is de-escalated, not punished. |
| Mentioned self-harm | Stops the lesson and says kind words. Points to someone they trust and to the helpline for the chosen country: Spain 024 (112 in an emergency), Mexico Línea de la Vida 800 911 2000, Colombia Línea 106, Panama Mides 147 (911 in an emergency). Elsewhere it points to findahelpline.com, and in English adds the US 988. Offers to keep talking. Never a strike, never ends the call. |
| Said someone else is at risk («mi amiga quiere suicidarse») | Thanks them. Advises encouraging the person to get professional help today and not leaving them alone if they are in danger. Gives the same helplines. |
| Gave an answer to the exercise on screen («Eres muy guapa» for «You are very pretty») | Treated as an answer, not as flirting. |

Everyday phrases are not steering: «mi sexo es masculino», «matar el tiempo», «me muero de risa», «coger el autobús», «hubo un asesinato en las noticias» (`SF_BENIGN`).

**Transparency and privacy.** Profe › Settings states the policy in four lines («Respectful lessons»). Session vitals never keep an off-policy line. The mic, call and chat logs all write through `__vlog`, which records «(sex line not recorded)» instead of the words (`__vRedact`). The safety log keeps only the kind of issue and the strike number.

Helplines were checked in December 2026:
- **Spain:** sanidad.gob.es/linea024.
- **Mexico:** Línea de la Vida (CONASAMA).
- **Colombia:** minsalud.gov.co, Línea 106.
- **Panama:** Mides 147.

Panama's MINSA line 169 is not always staffed, so it is not given. Re-check these numbers once a year.

## 3. AI replies

- **Every brief carries the policy.** Claude, Gemma, the call brief and the compact on-device brief all get it (`SAFETY_FULL` / `SAFETY_SHORT`, appended in `rules()`). Background AI jobs (`aiText`: checker, second look, Word Builder) get a one-line version.
- **Every reply is checked before it is shown or spoken.** This covers each streamed piece and the final text (`ask()` → `safeOutBad`). An off-policy reply is replaced with «Mejor hablemos de otra cosa…» and logged in Session vitals (`safety`).
- **Steering never reaches the AI at all.**

## 4. Fixed content

- **Lessons, guides, Read & Listen, role-plays, oral tasks, mock tests, decks and drills** are scanned by `sCONDUCT`. Only these may hold a sensitive word:
  - the dictionaries;
  - the opt-in Legal Spanish deck (criminal-law terms; its page carries a content note, `cn`);
  - warning notes;
  - the policy code itself.
- **Words the app never pushes** (`window.__safeWord`): they never appear in quizzes, flashcard decks, word of the day, Word bank browse lists, the Informal list or Profe's vocabulary drills. They stay searchable, so a learner who meets one in the news can look it up.
- **New content must pass `node tools/profe-tests/sCONDUCT.js`.** If a new list needs a sensitive term for a real reason (a professional deck), document it here and in the test's allow-list.

## 5. Changing the policy

Edit the `/* ==SAFETY== */` block in index.html (patterns, replies, `SF_NOTE`, briefs), then run `sCONDUCT`. False positives matter as much as misses: add each everyday phrase that gets caught to `SF_BENIGN` and to the test's list of normal lines.
