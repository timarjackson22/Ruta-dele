# Profe's corrections: one mistake at a time (v378)

The learner asked (8 Dec 2026): «I want it to catch my mistakes and one by one explain the mistakes and how I can improve —
the sentences and statements I make. Give it a structured way to do this. The language used in the explanation should be
simple enough for the user to understand. If the user asks to repeat a second time for that same explanation, or implies
the response was not clear, or they don't understand, then English and Spanish voices can tag team to explain.»

This is the brief the code follows (index.html `/* ==CX== */`, tools/vcall.js `vcTurn`).

## 1. Catch the mistakes
- Every learner sentence of 2+ words in a call (correction mode «Correct every mistake» or «Immediate coaching») and every
  chat message is checked.
- Two checkers, merged, the app's own first:
  1. `quickFixes` (rules; 0 false corrections on 5,194 correct course sentences). Words the recogniser was unsure of are never
     corrected (`sttSure`).
  2. With Claude as Profe's brain: one short JSON check (`cxAI`, ≤ 4.5 s in calls) that finds what the rules can't
     (wrong word, word order, clearly unnatural phrasing) and writes each explanation twice — very simple Spanish at the
     learner's level and simple English. The phone AI is too slow for this during a call; in chat its rewrite check stays.
- Not corrected: style preferences, regional variants, punctuation and capitals (speech), uncertain words, lines the conduct
  policy steers, answers inside a drill, translation or role-play (those grade their own answers).
- At most 3 mistakes a turn, the most important first (meaning, then verbs, then agreement). The rest go to the session's
  «to revisit» list and the end-of-call recap.

## 2. Explain them one by one (Spanish first)
For each mistake, in this order, short lines in Profe's Spanish voice:
1. Where we are: «Una corrección.» / «Tengo dos correcciones. Primera.» / «Otra cosa.» / «La última.»
2. What they said — the few words around the mistake, not the whole sentence: «Dijiste: «yo tener veinte años».»
3. The right way: «Se dice: «yo tengo veinte años».» (every other fix in those words is applied too: Profe never models
   wrong Spanish).
4. Why, in very simple Spanish, one sentence (A1–A2 words, no grammar jargon beyond «el verbo», «femenino», «plural»):
   «Con «yo», el verbo cambia: decimos «yo tengo».»
5. How to improve: «Repite: «yo tengo veinte años».» — and Profe listens.

## 3. The learner's answer
- Says it right (same words by sound; accents are not heard) → «¡Muy bien!» / «¡Perfecto!» / «¡Eso es!» → next mistake.
- Says it wrong → «Casi. Escucha: «…». Otra vez.» (if the wrong word is still there: «Todavía dices «tener».»). Wrong twice
  → «Vale, no pasa nada. Lo repasamos más tarde.» (kept for the recap) → next.
- «Siguiente», «vale», «entendido», «ok», «next»… → next (counted as understood, not practised).
- «Repite» / «otra vez» / «¿cómo?» (first time) → the same Spanish explanation again.
- Asks to repeat a SECOND time, or «no entiendo», «no está claro», «¿qué quieres decir?», «explícamelo», «I don't
  understand», «not clear», «what do you mean» → the tag team (section 4).
- «No me corrijas» / «stop correcting» → no more corrections in this call; the conversation carries on.
- A new long sentence that is not an attempt (the learner moved on) → the corrections stop and Profe answers the new sentence.
- After the last mistake: «Sigamos.» and Profe answers what the learner originally said. The AI is told the corrections were
  already done, so it never repeats them.

## 4. Tag team (Spanish voice + English voice)
The Spanish voice says only Spanish; the English voice says only English; they alternate:
- EN «Let me explain in English. You said:» → ES «yo tener veinte años»
- EN «In Spanish we say:» → ES «yo tengo veinte años»
- EN the reason in simple English, with every quoted Spanish word said by the Spanish voice:
  «After» ES «yo» EN «the verb changes: we say» ES «yo tengo» …
- EN «Now you say it:» → ES «yo tengo veinte años», and Profe listens.
- Still not clear after the tag team → the shortest form: EN «Just remember: say» ES «…» EN «not» ES «…», then the next
  mistake.
- A mistake the learner keeps making in the call (the repeated-mistake setting, 2/3/off) starts straight in tag-team form.

## 5. In the chat
The corrections card under the learner's message shows the same steps one mistake at a time («1 of 2», ‹ ›): You said / Say /
Why (simple Spanish, English underneath), with 🔊 (the Spanish steps) and «Explain in English» (the tag team, spoken and
written). Typing the corrected words back gets «¡Muy bien!».

## 6. Measures
Session vitals log each mistake («correction 1/2 «…» → «…»»), each answer (right / again / tag team / skipped / moved on).
Test: `node tools/profe-tests/sCALL18.js`.

## 7. Translation practice in calls (v397)
Every try gets a breakdown of what the learner said, word by word, in English (Call settings › «How Profe explains your answers»;
Spanish on request), the Spanish words in the Spanish voice:
- **What works** — each right piece and the rule behind it («la fiesta»: «fiesta» is feminine, so «la»; «fue»: the preterite of «ser»,
  a finished event).
- **To fix** — each wrong piece: what the learner's word means, what the sentence needs, and the rule (a noun where a verb is needed,
  a tense, «usted» vs «tú», an article English leaves out). 1st try: a clue (the start of the word); 2nd try: the right words and the
  whole sentence, «Now you say it».
- **Still wrong** — built up piece by piece («Say: «La fiesta fue increíble»» → «Good. Next: …» → the whole sentence). A wrong piece
  says what was different («You said «lluvia»; it's «llovió»»).
- Nothing moves on until the learner gets it right or says «siguiente / next». «no sé / traduce para mí / help» teach the answer.
- The phone's spellings are named as such («queja» — I think the phone wrote that for «qué ha»), never treated as the learner's word.

## §8 Right first, then each fix — v398
- Say what was right first («Right: …»). Then give the number of fixes («Two things to fix.»). Then give each fix on its own («First: … Second: …»), each after a pause, in a calmer voice. The «Try again» comes last.
- A clue names the rule or the meaning that is needed. It never gives part of a word.
- An answer that means the same thing is right. The note says why it works (soler + infinitive, ir a + infinitive, mi CV).
- «¿Cómo se dice X?» means one word: give that word with its article.

## §9 A hint first, everywhere — v460 (replaces «Se dice» at once in §2 and the level-1 breakdown in §7)
1. At the time, in the same turn. 2. What was right, in their own words (two words or more, never one that holds a known mistake). 3. One hint: a question or a rule that points at the place, true, and without any word of the answer. 4. «Dilo otra vez.» 5. Right → short praise, go on. Another miss → the answer, a short reason, they say it once, and go on whatever happens. «Siguiente» always goes on. Same steps in calls (step by step and live), role-plays, translation and verbs, in English or Spanish. Code: tools/hint.js.
