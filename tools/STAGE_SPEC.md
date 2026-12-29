# The practice stage (v455)

Learner, 28 Dec 2026: «there is a lot of words, corrections, suggestions and all, but they're not properly coordinated and not syncing up with the voice… the English on/off needs to actually be playing its role: it was intended to help people understand what Profe says in Spanish… practice and video sessions».

## What the review found (v453, every exercise at 412 px)
- Two correction systems under one answer (the exercise's own, and the chat's «Correction 1 of 2»), sometimes contradicting each other: «yo es un casa muy bonito» was «corrected» to «Yo soy una casa muy bonito».
- The voice said «¡Casi! Inténtalo otra vez.» while the screen showed three other things at once.
- Praise always in two languages; the heading, level, counts, focus, notes, and up to nine buttons around one question; a busy picture behind the cards.
- The 🇬🇧 button changed nothing in the exercises or in a call.

## Research used
- Multimedia learning (Mayer; Cambridge Handbook): leave out what isn't needed, point at what matters, keep matching words and pictures together in place and in time, don't show and say the same thing twice without a reason, let the learner set the pace (segmenting).
- Bilingual subtitles, eye-tracking (Wang & Pellicer-Sánchez, 2022; 2023): they help comprehension as much as first-language subtitles, but learners read the translation more than the Spanish, and the learning comes from attention to the target language. So: Spanish large, English small underneath, only for the sentence being said, and one tap turns it off.
- Corrective feedback in talk (Jung & Révész 2024): a correction heard and seen together works better than either alone; chances to self-correct help (Liang et al. 2023). So: one fix, said and shown together, then the learner tries; the example only if asked for.

## Rules
1. One feedback card per answer (`psFb`): verdict → what you said → one thing right → ONE thing to fix → clue → «Try again». Everything else is under «Why?». Never a second corrections card in an exercise; a role-play's language slips are listed once, at the end («To polish»).
2. Everything Profe says has one place on the screen and is a beat `{id, t, es, en}`: `psSay(beats, done)` says them; `psL(id, …)` draws them. A line opens when he gets to it and its words light up as he says them. When he stops, is interrupted, or the card is tapped, all of it shows. Never `speakMixed` a line in an exercise that isn't on the screen.
3. The translation exercise uses the call's word-by-word teacher (`trdBreak`), so practice and calls explain the same way.
4. The English switch (`TS.noEnLine`, `psOn()`, `psToggle()`), the same one in Profe's panel, Settings and the call: on = the English of what he says under it, and English explanations; off = no English under his words, no English spoken in exercises, call explanations in Spanish, English-only explanations under «Why?». The sentence to translate is the task, so it stays.
5. English for his sentences: `psEnglish(text, cb)` — the app's own lines first, then the phone's translator (free).
6. Header = way out + progress (`psTop`). One row of quiet buttons at the bottom. No picture behind an exercise.
7. Call: `#vc-en` = the English of the sentence being said; `#vc-q` = what Profe just asked, kept while the learner answers; the feedback rows open one by one with the voice (`fbSync`) and the running caption steps aside (`.fbon`).
Test: `node tools/profe-tests/sSTAGE.js`.

## v460
With English off the card shows and says the Spanish hint (`fixEs`, `goodEs`); it is never an empty «¡Casi!». «What was right» is its own spoken line (`g`), before the hint.
