# The answer judge — how Profe decides an answer is right (v443)

The learner (19 Dec 2026): «you made changes for specific answers… I really think you need a better framework of handling
alternate answers that may be correct. Always extrapolate more general improvements from specific issues.»

## The rule

**A different answer is wrong only with evidence.** «It isn't one of the answers I know» is not evidence.

## The four layers (tools/adaptive.js, block `ANSWER-JUDGE`)

1. **Known answers.** The lesson's answers, the generated alternatives (adMeanAlts / adMoreAlts / AD_PHR / adRegW…), and what
   was confirmed before: this sentence for this item (`S.adAlt.it`), or a word swap the examiner confirmed on two different
   sentences (`S.adAlt.pr`), which then counts everywhere.
2. **Evidence of a mistake.** Any of these makes the answer wrong, and the breakdown explains it:
   the checker (`quickFixes`) finds a mistake; a wrong form of the right verb; ser/estar, por/para; a known wrong usage
   (tools/usage.js); a word that isn't Spanish; a change of number («mercados» for «mercado»); a change of gender with the same
   noun; only small words changed (articles, prepositions, pronouns) with no rephrase around them; a finite verb of the answer
   with no verb in the same tense and person in the learner's (a «me/nos…» construction may change the person: gustar-type);
   meaning added (a content word the English doesn't have) or left out (an answer word with no partner).
3. **The meaning frame** (`ajFrame`). The learner's content words are paired one to one with the answer's: the same word or
   lemma first, then a shared meaning from any of the app's dictionaries (course glossary, word bank, big dictionary, synonyms
   list), then a shared word of the English sentence. Results:
   - every content word paired, no evidence → **«maybe»: accepted** («That says the same thing in other words — the lesson's
     version: …»);
   - one left over on each side, or a support verb (hacer, tener, dar…) extra → **«ai»**: the examiner decides; with no
     examiner, Profe says honestly «That may work too… I can't check it for sure» and gives the lesson's version (no breakdown
     that pretends to know);
   - one word swapped for a word the dictionaries say means something else → **«aiq»**: the examiner decides when there is one
     (the dictionaries miss senses: «obtuvo» / «sacó»); with none, the usual correction.
4. **The examiner and the contest.** The examiner is the cloud AI (Claude / Gemini / another AI, the fast model, 6 s in a call,
   15 s in chat; strict JSON {ok, why, better}). The phone's AI is never trusted to pass an answer. Its yes is learned (layer 1);
   its no is remembered with its reason (shown instead of a guessed breakdown). The learner can contest any rejection
   («pero significa lo mismo», «es lo mismo», «también está bien», «that's also correct», «means the same»): the examiner looks
   at the last try.

Everything learned is logged in Session vitals: `answer judge: ACCEPTED (AI) «…» for «…» — lesson «…»`,
`answer judge: not accepted …`, `answer judge: unsure, no examiner …`. **Each release, read these lines in the learner's
logs and turn what they show into general rules (layer 1 or 2), never into one sentence's exception.**

## How every grading fix is made from now on

1. Name the class, not the sentence: «a synonym the dictionary lacks», «a construction that changes the person», «a regional
   word», «a time phrase moved»…
2. Fix the class at its layer: a whole group of words (AD_PHR / adRegW / usage groups), a structural alternative
   (adMoreAlts), a piece of evidence (layer 2), or the frame.
3. Add real cases to tools/profe-tests/data/judge_alts.json (valid) and keep the wrong corpora passing.
4. Run `node tools/profe-tests/sJUDGE.js` and `sAUDIT.js` (both 100 %).

## Measured (v443)

- Safety: 1,977 meaning-changing wrong answers built from every A1–B2 sentence (a content word swapped, dropped, or added):
  none accepted by the frame; 9 % go to the examiner (only when there is one).
- Recall on 45 real rephrasings: v442 accepted 29 (64 %); v443 accepts 33 itself and sends 7 more to the examiner (89 %).
- sAUDIT unchanged (100 %: 1,420 spoken variants, 412 valid alternatives, 923 wrong answers, 28 routing turns).
