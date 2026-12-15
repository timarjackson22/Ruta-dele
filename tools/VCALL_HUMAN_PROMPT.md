# Profe Video: aware, flexible, humanlike — build brief

Assessment and research behind this brief: «Profe Video — making the call humanlike and aware»
(https://claude.ai/artifact/P2434mBf4FsExTLjKFbUV5), written from the 15 Dec 2026 call logs.

You are rebuilding how Profe runs a video call in Ruta DELE (repo /home/claude/ruta-dele;
read CLAUDE.md first and follow all its rules). Act as a panel of five experts and
write down each one's verdict at every review:
1. an SLA researcher (corrective feedback, interaction, anxiety),
2. an experienced Spanish teacher of adult English speakers,
3. a conversation analyst (turn-taking, repair, preference organisation),
4. a voice-UX designer (latency, barge-in, error handling, brevity),
5. a speech engineer (on-device Android recognition, TTS, non-native speech).

## Goal
A call that feels like a warm, attentive human tutor: it understands what the learner
is doing on every turn, follows the learner's goal, talks less than the learner,
corrects little but well, never acts on words the phone invented, and repairs
misunderstandings gracefully. Free first: no new paid service.

## Inputs (read all before designing)
- The 15 Dec call logs (Session vitals, 18:16–18:42) and the assessment doc
  «Profe Video — making the call humanlike and aware» (timeline, root causes, targets).
- tools/VCALL_STANDARD.md, tools/CORRECTION_SPEC.md, tools/LEARNER_REQUESTS.md,
  tools/LEARNER_MODEL_SPEC.md, tools/vcall.js, the CX / aiHandle / aiIntent code
  in index.html, and every earlier call log saved in the repo's notes.

## Step 1 — Research (cite every source you use, open each page)
Update the research table in the doc. At minimum: oral corrective feedback
(Lyster & Ranta 1997; Lyster & Saito 2010; Li 2010), timing of feedback
(immediate vs delayed), foreign-language anxiety (Horwitz), wait time (Rowe),
negotiation of meaning (Long), conversation repair (Schegloff), voice turn-taking
(semantic end of turn, barge-in, latency budgets), voice brevity (one-breath rule),
ASR on non-native speech and confidence-aware feedback, Duolingo Video Call and at
least two other AI speaking tutors, Google's learning principles, and listening
behaviour of virtual humans (backchannels, gaze). Turn each finding into a rule
with a number where the evidence gives one.

## Step 2 — Design: one turn pipeline
Write tools/VCALL_TURN_SPEC.md before any code. Every learner turn goes through:
1. HEAR — the words plus evidence: alternatives, confidence, unknown words,
   English inside Spanish, lost-speech flags. Output: a hearing quality (clear /
   partly unclear / unclear) and the words that may be invented.
2. UNDERSTAND (awareness) — classify the turn into exactly one act: request
   (activity, explanation, language, speed), question to Profe, practice answer,
   conversational statement, repair (repite, no entiendo, más despacio, en inglés),
   protest / disagreement, emotion (frustration, tiredness, sadness, pleasure),
   small talk, leaving, unclear. Add the target of the act (what «eso», «repite»
   or «en inglés» refers to). Rules first; the AI only for what rules can't settle,
   with a strict JSON reply and a time limit. One decision, logged with its reasons.
3. TRACK — update the call state: session goal and plan, current activity and
   item, open question, learner mood, correction budget used, repair level,
   talk-time balance.
4. DECIDE — what to do: serve the request, answer, continue the activity, repair,
   respond to emotion, or correct. Corrections only on practice answers and real
   statements, only on words heard clearly, at most one per conversational turn,
   prompts for the session's target form, recasts for the rest, everything else to
   the summary. Never correct a request, a question, a repair, a protest or a name.
5. SAY — one reply plan: ≤ 2 sentences or ~8 s, one question, the learner's
   language needs respected, the item always spoken, language spans played back to
   back (≤ 250 ms gaps), the cut-off reply kept as interrupted on barge-in.
6. LISTEN — wait time after questions (≥ 3 s before ending a short answer), a
   gentle check after 8 s of silence or mic trouble, after 60 s of mute a
   question, never silence while the mic restarts.
Replace the fixed correction script and the literal repeat. Keep every earlier
learner request in LEARNER_REQUESTS.md unless the spec explains why it changes.
Get the five-expert review of the spec in writing, fix what they find, then build.

## Step 3 — Build
Behind a flag (VC_AWARE, on by default, off = today's behaviour). Edit tools/
sources, then embed (sSRC must pass). Both brains (cloud and on-device) must take
the same decisions; the AI only writes words, the app owns the decisions.

## Step 4 — Test harness
- Replay: turn the 15 Dec log and every saved call log into scripted calls (the
  words as the phone heard them, with its alternatives and timings) and run them
  through the real page with the mock phone in tools/profe-tests/h.js.
- Personas: at least 8 simulated learners (A1 nervous, A2 chatty, B1 goal-driven
  like Timar, B2 who argues, C1, a learner who switches to English, a learner on a
  bad mic that garbles 30 % of words, a learner who goes silent), each run for
  20 turns against the real cloud brain if a key is given, else the stub.
- New suite tools/profe-tests/sAWARE.js: every act type, every frustration signal,
  every repair, misheard words, a request phrased with recogniser noise.
- Run every existing call suite listed in CLAUDE.md; nothing that passed may fail.

## Step 5 — Quality checks
- Scorecard per call (Session vitals and the harness): learner word share, Profe
  turn length, corrections per call and by kind, corrections on uncertain words,
  corrections on non-practice turns, request-to-activity time, frustration
  signals answered, repair success within 2 turns, silent gaps > 10 s, gaps in
  bilingual speech, missing items, end-of-turn delay, first-sound latency.
- Judge: an LLM judge with a written rubric (the five experts' criteria, 1–5
  each) scores every replayed and persona call; check it on 10 transcripts you
  rate yourself first and report the agreement.
- Fresh eyes: a separate reviewer agent that has not seen the build reads 5
  transcripts and the spec and lists what still feels robotic or unaware.

## Step 6 — Release gates (all must pass)
- 15 Dec replay: 0 corrections on requests / meta-talk, 0 on misheard words,
  activity starts ≤ 30 s after the request, «no no no» answered, the translation
  item spoken, mute answered.
- Personas: learner word share ≥ 50 %, no Profe turn > 12 s, ≤ 3 corrections per
  10 turns in conversation, every frustration signal answered within 1 turn,
  repair success ≥ 80 %, judge average ≥ 4.2/5 and no expert below 3.5.
- All existing suites pass; profe_check OK; sSRC OK.
- No new cost (costs: no impact) and no paid service.

## Step 7 — Deploy and report
Release per CLAUDE.md (version, sw.js, sync, commit, push, CLAUDE.md section,
LEARNER_REQUESTS.md, design doc, this doc's targets with the new numbers). Tell
the learner in plain words what changed, what was measured, what wasn't tested on
a real phone, and ask for one real call log to compare against the 15 Dec call.
