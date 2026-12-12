# Profe's notebook — the learner model (v415)

The learner asked for notes that work the way an expert teacher's notes do. The earlier notes were one block of text that an AI rewrote every six messages. This model replaces that block.

The notes must:

- hold solid takeaways;
- be dated and open to review;
- update after each conversation;
- show four summary bars on the A1–C2 scale;
- be used by Profe to plan lessons, conversations, quizzes and re-tests.

## What the research says a good learner model does

| Principle | Source | What it means here |
|---|---|---|
| Assessment for learning: gather evidence, then decide the next step | Black & Wiliam 1998; Wiliam 2011 | Every belief points to its evidence (a call, a drill, a topic score). Every update changes what Profe does next. |
| Separate what is measured from what is guessed | Formative assessment practice; CEFR 2020 Companion Volume | The bars come only from measured evidence: speech, checker results, mastery scores. The AI writes only the personal context (life, goals, likes, preferences) and one observation per session. |
| CEFR qualitative aspects of spoken language: range, accuracy, fluency, interaction, coherence | Council of Europe 2001/2020, Table 3 | Four bars: Fluency, Vocabulary range, Grammatical accuracy, Comprehension. Comprehension stands in for interaction plus listening and reading. |
| Retrieval practice and spacing | Roediger & Karpicke 2006; Cepeda et al. 2008; Bjork's desirable difficulties | A corrected form comes back after 1, 2, 4, 7, 14 and 30 days. A miss starts the count again. Profe asks for these in calls («Retest today»). |
| Errors that recur are acquisition targets, not slips | Corder 1967; Ellis 2009 (treatable vs untreatable errors) | «Working on» lists only forms that came back or were corrected 2+ times. A one-off stays in the session summary. |
| Learner states: noticed, said back, recalled, used on their own | Schmidt's noticing hypothesis; Swain's output hypothesis; the v403 learning states | «Improving» means said back or recalled. «Got it» means used right on their own, unprompted. |
| Personal relevance and autonomy | Self-determination theory (Deci & Ryan); Dörnyei on L2 motivation | About you, goals and likes are kept so that topics are the learner's own. The learner can add, correct or remove any note. Notes the learner added always win. |
| Growth framing, specific feedback | Dweck; Hattie & Timperley 2007 (feed up, feed back, feed forward) | Each dated entry says what went well, what to work on and what comes next. The bars show a trend arrow, not a grade. |
| Beliefs revised by evidence, with confidence | Bayesian knowledge tracing (Corbett & Anderson 1995), in simplified form | Each metric is a running estimate with a confidence. A new estimate counts in proportion to its evidence. The confidence is capped so that recent sessions keep moving it. |

## The four bars (A1 = 1 … C2 = 6.99)

1. **Fluency** (spoken).
   - Evidence: in calls, the learner's average words per turn, connectors, subordinate clauses (subjunctive, conditional), periphrases and colloquial markers. These are the same features the call uses to hear the level (v373).
   - Discounts: a high share of English turns, and «no entiendo» moments.
2. **Vocabulary range**.
   - Evidence: the distinct Spanish words the learner has said or typed, and the share of those outside the 1,500 most frequent.
   - Also: flashcard and picture-word mastery.
3. **Grammatical accuracy**.
   - Evidence: mistakes per 100 words in calls (checker plus AI check), weighted by how sure the checker is.
   - Also: lesson, translation and verb-drill mastery by level (a level counts when its topics score ≥ 0.75).
4. **Comprehension**.
   - Evidence: listening and reading scores (exam papers, Quick drill listening).
   - Also: the level of the calls the learner follows without asking for repeats or English.

Each estimate is blended into the belief with weight = its evidence size. The belief's confidence is capped at 20, so new sessions always move it. A bar shows the CEFR band at the marker, its uncertainty as a soft band, and a trend arrow (change over 14 days). With too little evidence a bar says «Not enough evidence yet».

## Takeaways (each item dated)

- **About you**, **Goals**, **What you like talking about**, **How you like to learn**: from the AI (JSON patch after each session) and from the learner. Items the learner added are never dropped by the AI.
- **Strengths**: areas where right answers are at least twice the mistakes; topics with strong mastery; forms used right on their own.
- **Working on**: recurring forms («ser» for «estar» ×3); mistake areas; topics under 75 % mastery.
- **Improving**: forms said back or recalled.
- **Retest soon**: forms due on the spacing schedule; strong topics untouched for 30 days.
- **Next steps**: two or three concrete actions built from the weakest bar and the top «Working on» items.

## History

There is one dated entry per call or chat session. Each entry gives:

- the length and words spoken;
- what went well;
- what to work on;
- the change in each bar;
- the AI's observation, if there was one.

The history keeps 60 entries and is shown in an expandable list.

## How Profe uses it

`nbBrief()` replaces the old free-text notes (`TS.memory`) in every prompt. It holds:

- the level picture;
- about, goals and likes;
- «Working on»;
- «Retest today»;
- preferences.

The call prompt gets the short version, 160 characters. When the call has no correction re-check waiting, a due retest is asked once per call (`__vcRc`). The learner's answer moves that item on the spacing schedule.
