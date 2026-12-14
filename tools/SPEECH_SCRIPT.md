# Speaking script standard (v426)

A standing prompt for anything the app says aloud: lesson and guide read-aloud, Library pages, tables, Profe's replies,
dialogues and players. Read it before changing content that is read aloud or the code that reads it, and run its checks.
Learner's words (S24, 14 Dec 2026): «The first 9 reads as English but it should be read as Spanish. Check all lessons… the
context matters, and the libraries as well. Review the speakers' scripts so they flow correctly… voices should flow properly
when reading aloud across the app. Should sound natural and not robotic… a proper speaking script with the right punctuation.»

## 1. Who says it: language comes from context, never from a piece alone
- A piece's voice is decided with its neighbours (`raCtx`, used by read-aloud, tables and `tagSpeech`):
  - a number, ordinal (3.ª) or symbol between Spanish pieces, or continuing a Spanish phrase («de noviembre de 2026»), is Spanish;
  - up to three Spanish words that end an English piece after a boundary (: , ; ( —) and run straight into Spanish go with the
    Spanish («plural: Son | las dos» → «Son las dos»);
  - a short run of Spanish-only words, abbreviations (Ud., Sr.) or Spanish letters (g, ñ, -n) next to Spanish is Spanish.
- Plain English is English wherever it sits (`raQEn`): «the 9th of November» inside guillemets, «master, owner» in a list,
  English notes in brackets in a Spanish column. A single quoted word counts as English only if it is an everyday English word
  («on», «again»); «deficit» shown as a misspelt Spanish word stays Spanish.
- A lone word that is also English inside an English sentence stays English («The number comes before…» — not *comes* of comer).
- A short bit of text between marked words takes the language of its block (C2 notes: «Fíjate en los plurales:» is Spanish).
- Code that KNOWS a part's language passes it (`speakMixed([[text, isSpanish]])`, `__langMark`); guessing is the last resort.

## 2. How it sounds: the spoken script
The on-screen text is never changed; the spoken text of each piece is (`raSpeak`, read-aloud):
- brackets become a short pause: «Es la una (It's one o'clock).» → «Es la una, It's one o'clock.»; lone brackets are dropped;
- a dash or middle dot between phrases is a comma; a trailing colon before a change of voice is a full stop (the voice falls);
- punctuation between two Spanish words is kept as a pause, never dropped («de noviembre, el 9 de noviembre»);
- no doubled punctuation («tres….» → «tres…»), no space before a comma, no comma before a full stop;
- symbols, abbreviations, levels, numbers and acronyms go through `ttsSay` / `ttsNorm` (v341, v227).

## 3. Flow: no robotic gaps
- With the Android app that queues (`AndroidTTS.queues`), the next piece of the same block is handed to the phone as soon as the
  current one starts (`u.__q`), so a change of voice mid-sentence has no gap — read-aloud (v426), calls (v392), Profe's replies.
- Pauses after a block fit what ended (`raGap`): heading 600 ms, question 480, paragraph 420, colon 300, table cell 240;
  dialogue turns 320 ms (`speakSeq`). Spanish pieces at 0.9× of the reading speed, English at 1×.
- Never queue several utterances on Android without `__q` (the phone keeps only the last: v346); chain them.

## 4. Writing content that reads well
- Spanish examples in italics or «…»; English quotations in “…”. Translations in brackets after the Spanish.
- Full sentences with punctuation where the voice should pause; no telegraphic arrows or slashes in running text.
- A note in a Spanish column with English in brackets is fine: the brackets are read in English.

## 5. Checks (run after any content or speech change)
- `node tools/profe-tests/sLANG.js` — every lesson, guide and Library reading page: numbers in the wrong voice, Spanish words read in
  English next to Spanish, English read in Spanish; queueing, no piece twice, spoken script, pauses. Must pass (106 routes).
  `OLD=1` measures without the context pass.
- `node tools/profe-tests/sRASC.js` (headings, on-page pieces, symbols), `sSAYIT.js` (abbreviations / symbols in 40,000 texts),
  `sVX.js` (who says what in Profe's speech), `sRACJ.js` (conjugation tables).

## 6. Measured (14 Dec 2026)
Before v426 (OLD=1, 106 routes): 12 numbers in the wrong voice (A1 alone: 21 before the first fixes), 20 Spanish pieces read in
English, 5 English pieces read in Spanish. After: 0 / 0 / 0.
