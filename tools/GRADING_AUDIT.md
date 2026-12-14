# Grading audit — the standing prompt (v423)

This is the prompt for checking Profe's judgments in translation practice: what counts as a misjudgment, how to look for misjudgments across the whole bank instead of one call log at a time, and when the audit has passed. Run it after any change to the grader (tools/adaptive.js `adCheckEs`, tools/coach.js `coBest`), to the breakdown (index.html TRD-BREAK) or to the routing of a turn (`trdAnswer`, `aiHandle`, `trdFollow`).

`node tools/profe-tests/sAUDIT.js` runs it. The corpus lives in tools/profe-tests/data/audit_*.json.

## The prompt

> You are auditing a Spanish tutor that grades a learner's spoken translation of an English sentence and then explains what was right and what to fix. The learner is an English speaker in Latin America; the phone's recogniser writes what it heard. For every item in the translation bank (A1–C1, en→es), produce and judge the learner turns below. A turn passes only if the tutor would behave as a careful human teacher would.
>
> 1. **Valid answers are accepted.** A translation a native teacher would accept must be graded right: another word order that is natural, a dropped or added subject pronoun, the other «you» (tú / usted / ustedes) when the English doesn't say, a regional word (Latin America or Spain), a synonym with the same sense, «ir a» / future / present for a planned event, «hay que» / «tener que» / «deber» for an obligation, «de pequeño» / «cuando era niño», «el doctor» / «el médico», adjective before or after the noun where both are natural. Failure: graded wrong, or praised as «right» but with a «to fix» line about a valid choice.
> 2. **The phone's spelling is not the learner's mistake.** When the turn was spoken, accents, capitals, punctuation, digits for numbers, homophones (hay / ahí / ay, a ver / haber, echo / hecho, tubo / tuvo, ves / vez, botar / votar), b/v, s/z/c, ll/y, words split or joined, a name written as another word and English words that sound like a word of the answer («the best» for «debes») must not cost the answer. Failure: graded wrong, or corrected as a mistake the learner didn't make.
> 3. **Every line of a breakdown is true.** When the answer is wrong, each «right» line must name something that is right, and each «to fix» line must be about what was actually wrong and must be a true statement about Spanish. Failure: a correct word called wrong, a wrong word praised, a false rule («English can leave out 'the'» when it can't), a wrong meaning, a wrong tense or person name, a reason that doesn't apply, a gloss glued from pieces.
> 4. **The fix points at the mistake.** For a sentence with one mistake, the breakdown names that mistake first and doesn't invent others. Failure: a word the learner said right appears in «to fix».
> 5. **The turn goes where the learner meant it to go.** A repeat request repeats, «¿cómo se dice X?» gives the word, a question about the correction is answered as a follow-up, «no sé» gives help, «siguiente» moves on, «para» / «terminamos» stops, an English question is answered, an answer is graded. Failure: any of these sent down another path.
> 6. **Names are never mistakes.** The learner's name, Profe's, and place names are never corrected or glossed.
>
> Report every failure with the item, the turn, what the tutor said, and the rule it broke. Fix the cause in the source, never by special-casing the test sentence, and add the case to the corpus.

## The corpus (v423)

- `audit_valid.json` (412 rows, A1–C1): valid alternatives written by hand for bank items, {id, say[, typed]} — regional words, synonyms, other natural orders, ir a / future / present, perfect / preterite, soler, llevar + gerund / hace … que, clitic before or after the verb, polite requests, conditional ⇄ «iba a».
- Generated from every bank item (`gen`, ~1,400 turns): lower case without punctuation, numbers as digits, no accents, a subject pronoun dropped or added, phone homophones (hay → ahí, hecho → echo, tuvo → tubo, porque → por qué, vez → ves…).
- Generated wrong answers (`wrong`, ~920 turns): one article of the other gender, one verb in another person. Each must be graded wrong, and its breakdown is checked for: praise of a word the learner didn't say; a «to fix» line that blames a word the learner said right; a fix that doesn't name the changed word; «the word for 'X'» where X isn't in the English; malformed English (seeked, builded…); «the … of «stem»» that isn't an infinitive. A tú ↔ usted swap is right when the English «you» has no note.
- `audit_route.json` (28 turns): attempt · repeat · next · stop · not an attempt (cómo se dice, no sé, a question, «es muy difícil»…), checked in a call.

## Pass criteria

- Rules 1, 2 and 6: 100 % of the corpus. A known, deliberate exception (an answer a teacher would reject) is removed from the corpus with a note, never left failing.
- Rules 3 and 4: no breakdown with a known-false pattern and none that lists an unchanged word under «to fix».
- Rule 5: 100 % of the routing corpus.
