# Profe Video: aware, flexible, humanlike — build brief (v2, 15 Dec 2026)

Assessment, code check and research behind this brief: «Profe Video — making the call humanlike and aware»
(https://claude.ai/artifact/P2434mBf4FsExTLjKFbUV5). Read it first: its timeline, its verified root causes
(with code lines) and its research tables are the basis of every rule below.

You are rebuilding how Profe runs a video call in Ruta DELE (repo /home/claude/ruta-dele). Read CLAUDE.md
and follow all its rules (free first, release procedure, tests, docs). Work as a panel of five experts and
write each one's verdict down at every review:
1. SLA researcher (corrective feedback, interaction, anxiety);
2. experienced teacher of Spanish to adult English speakers;
3. conversation analyst (turn-taking, repair);
4. voice-UX designer (latency, barge-in, error handling, brevity);
5. speech engineer (Android recognition and TTS, non-native speech).

## Goal
A call that feels like a warm, attentive human tutor. It understands what the learner is doing on every
turn, follows the learner's goal, lets the learner talk most, corrects the right things accurately and
briefly at the right moment, never acts on words the phone invented, and repairs misunderstandings fast.
Not fewer corrections: better ones. The learner wants to be corrected (tools/LEARNER_REQUESTS.md) and
also asks for lighter correction at times; both must hold.

## Inputs (read all before designing)
- The assessment doc above, and the 15 Dec Session vitals (18:16–18:42).
- tools/LEARNER_REQUESTS.md (every standing request stays true unless the spec says why it changes).
- tools/VCALL_STANDARD.md, tools/CORRECTION_SPEC.md, tools/LEARNER_MODEL_SPEC.md, tools/SPEECH_SCRIPT.md.
- Code: tools/vcall.js (vcTurn, vcTurn2, cxDecide, vcUnclear, vcLadder, vcListen, vcEot), index.html
  (cxItems, cxAI, sttSure/sttUnsure, aiIntent, aiHandle, drReq, vcVoiceTag, speakMixed, streamSpeaker),
  tools/coach.js, tools/learner.js.
- Every call log quoted in CLAUDE.md since v247 and tools/LIVE_CLAUDE_*.md (the replay corpus, step 4).

## Step 1 — Research check
The doc's research tables were built from opened sources. Before designing, re-open any source a rule
depends on, and add sources where a rule has none. Keep the rule: no claim without an opened page.

## Step 2 — Design: tools/VCALL_TURN_SPEC.md (before any code)
Every learner turn goes through six stages, in this order, with one logged decision per stage:

1. HEAR — words plus evidence: the phone's alternatives and segments, confidence, unknown words
   (garbled), English inside Spanish, lost stretches (error 7, cuts), time since Profe stopped (echo).
   Output: clear / partly unclear / unclear, and the set of DOUBTFUL words (unknown, differing across
   alternatives, next to a lost stretch, low confidence). Trouble words learners use («repite»,
   «no entiendo», «más despacio», «qué») are searched for in every alternative, not only the top one.
2. UNDERSTAND — exactly one act: request (activity, explanation, language, speed, topic), question to
   Profe, practice answer, conversational statement, repair, protest or disagreement, emotion, small
   talk, leaving, unclear. Plus its target (what «eso», «repite», «en inglés» refer to) and, for a request,
   its parameters taken from the learner's own words (a verb named by the learner, the tenses; when two
   readings are possible, a one-line check: «¿Quieres practicar gustar en el perfecto?»). Rules first; the
   AI only where rules can't decide, strict JSON, 1.5 s limit. An open correction or exercise does NOT
   capture a turn that is a request, repair, protest or emotion.
3. TRACK — call state: session goal and plan, activity and current item, open question, learner mood
   (frustration signals: repeated «no», «no entiendo» ×2, a tap, mute, flat 1–2-word replies), correction
   budget and the learner's correction setting, repair level, talk-time share.
4. DECIDE — serve the request, answer, continue the activity, repair, respond to emotion, or correct.
   Corrections:
   - only on practice answers and conversational statements;
   - never on a doubtful word (applies to the app checker AND the AI's items);
   - never on a name, a request, a repair, a protest, English, or a turn of emotion;
   - practice: prompt self-correction on the target form first, then give the form (Lyster & Ranta;
     Lyster & Saito);
   - conversation: respond to the message first, then at most one correction of ≤ 1 sentence, or a
     recast; the rest to the end-of-call summary (Duolingo, COERLL);
   - the learner's setting (every / important / none) is honoured and stated when it changes.
5. SAY — one reply plan: about 2 sentences, one question, language spans planned before speaking and
   played back to back; any item the learner must answer is always spoken; corrections woven into the
   reply, no fixed script; barge-in stops at once and the cut-off reply is kept as interrupted.
   Repair: «repite» → the key line or the asked part, slower (never a long replay); «no entiendo» →
   simpler Spanish → key words in English → a choice or English; hard stop after 3 tries → change
   activity (Dingemanse 2015; Google error design).
6. LISTEN — patient end of turn after Profe's questions (≥ 3 s for short answers, Rowe), semantic
   completeness before silence; a gentle line after 8 s of mic trouble; a check after 60 s of mute;
   never silent while the mic restarts.
Get the five-expert review of the spec in writing, fix what they find, then build.

## Step 3 — Build
Behind a flag (VC_AWARE, on by default; off = today's behaviour). Edit tools/ sources, then embed (sSRC
must pass). The app owns every decision; the AI only writes the words (Claude, Gemini, Gemma alike).

## Step 4 — Test harness
- Replay corpus: the 15 Dec call and every call log quoted in CLAUDE.md and tools/LIVE_CLAUDE_*.md,
  turned into scripted calls (the words as the phone heard them, alternatives, timings, lost stretches),
  run through the real page with the mock phone in tools/profe-tests/h.js. Each case lists the expected
  act and decision.
- Personas: at least 8 simulated learners (nervous A1, chatty A2, goal-driven B1 like Timar, B2 who
  argues, C1, one who switches to English, one on a bad mic that garbles 30 % of words, one who goes
  quiet), 20 turns each, against the real cloud brain when a key is supplied, else the stub.
- tools/profe-tests/sAWARE.js: every act, every frustration signal, every repair step, doubtful words
  in both checker and AI corrections, requests phrased with recogniser noise, an open correction followed
  by a protest.
- Every existing call suite listed in CLAUDE.md passes; nothing that passed may fail.

## Step 5 — Quality checks
- Scorecard per call (Session vitals and harness): learner share of words; Profe turn length; corrections
  by kind and seconds; corrections on doubtful words; corrections on non-practice turns; request → activity
  time and correctness; frustration signals answered; repairs resolved within 2 turns; silent gaps > 10 s;
  gaps between spoken pieces; items not spoken; end-of-turn delay; first-sound latency.
- Human-rated transcripts: rate 12 transcripts (replays and personas) yourself on a written rubric:
  mistake identification, mistake location, not revealing what the learner should produce, guidance,
  actionability, coherence, tone, human-likeness (Maurya et al. 2025), plus hearing safety, act
  understood, talk share and repair. Then send the same transcripts to the learner for his rating.
- An AI judge may pre-screen transcripts, but research found AI judges don't agree with experts on
  teaching quality: report its agreement with your ratings and never gate a release on it.
- Fresh eyes: a separate reviewer that hasn't seen the build reads 5 transcripts and the spec and lists
  what still feels robotic or unaware.

## Step 6 — Release gates (all must pass)
- 15 Dec replay: 0 corrections on requests, repairs or protests; 0 on doubtful words; the gustar request
  starts a gustar drill in the perfect and imperfect within 30 s; «no no no» re-plans; «no podemos
  seguir» moves on; the translation item is spoken; mic trouble and mute get a line.
- Corpus: every case gets its expected act and decision.
- Personas: learner share ≥ 50 %; no Profe turn > 12 s; corrections ≤ 6 s each and ≤ 20 % of Profe's
  talk in conversation; every frustration signal answered within 1 turn; repairs resolved ≥ 80 %.
- Human rubric average ≥ 4.2 / 5, no dimension below 3.5.
- All existing suites pass; profe_check OK; sSRC OK; no new cost and no paid service.

## Step 7 — Deploy and report
Release per CLAUDE.md (version, sw.js, sync, commit, push, CLAUDE.md section, LEARNER_REQUESTS.md, design
doc, this doc's targets with the new numbers). Give the learner a 15-minute test-call script for the
phone (the gustar request, a «repite», a «no entiendo», a protest, a mute, a misheard word) and ask for
its Session vitals. Say plainly what was measured in tests and what has not been tried on a phone.
