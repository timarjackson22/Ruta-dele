  /* ==================== Profe video call (v228) ====================
     A live, hands-free call with an animated Profe drawn on the phone (no paid avatar service, no server).
     - Same brain as the chat (tSend → commands, dictionary-grounded answers, the on-device AI); call preferences go
       into the prompt through window.__vcNote (language mode, correction style, the learner's own instructions).
     - Lip sync: every utterance the app speaks passes through speechSynthesis.speak; while a call is on, the call
       watches each one (start / word boundaries / end) and drives the mouth from the letters of the word actually
       being spoken. The mouth closes the instant speech ends or is cancelled.
     - One mic owner: the call listens through the guarded recogniser (micGuard), stops the "Ok Profe" wake
       listener while it runs, and never listens while Profe talks unless "interrupt by voice" is on (headphones).
     - Nothing is recorded. The camera is optional, off by default, shown only on the learner's screen. */
  const VC = { on: false, st: "idle", muted: false, cc: true, cam: null, t0: 0, rec: null, gen: 0, lastPro: "", paused: false, metrics: [], instr: [], empties: 0, fails: 0, wasWake: false };
  const VC_FLAG = true; // rollback: set to false (or TS.vcall = false) and the call button disappears
  const vcEnabled = () => VC_FLAG && TS.vcall !== false && !!window.speechSynthesis;
  const VC_ES = { calling: "Llamando…", aiswitch: "Reconectando…", idle: "", connecting: "Conectando…", reconnecting: "Reconectando el micrófono…", paused: "En pausa", disconnected: "Llamada terminada" };
  const VC_SAY = { calling: "Llamando…", aiswitch: "Reconectando…", connecting: "Conectando…", listening: "Te escucho · habla ahora", thinking: "Profe está pensando…", speaking: "Profe está hablando", muted: "Micrófono silenciado", reconnecting: "Reconectando el micrófono…", paused: "En pausa · toca para hablar", disconnected: "Llamada terminada" };
  const vcLook = () => { try { const P = window.PV_PORTRAITS || (typeof PV_PORTRAITS !== "undefined" ? PV_PORTRAITS : {}); const k = pvFaceKey(); return (P[k] || P["p:luis"] || {}).n || "Luis"; } catch (e) { return "Luis"; } };
  const VC_ST = { calling: "Calling…", aiswitch: "Reconnecting…", idle: "", connecting: "Connecting…", listening: "Listening…", thinking: "Thinking…", speaking: "Speaking", muted: "Muted", reconnecting: "Reconnecting the mic…", paused: "Paused", disconnected: "Call ended" };
  const VC_LANG = { immersion: ["Spanish only", "Speak only Spanish, slowly and simply at the learner's level; never switch to English unless they explicitly ask."], bilingual: ["Spanish first", "Speak Spanish the whole call, at the learner's level; don't translate your replies into English. If the learner speaks English, understand them, give them the Spanish way to say it and invite them to say it themselves (e.g. «Puedes decir: “Perdí el autobús”. Ahora inténtalo tú: ¿por qué llegaste tarde?»), warmly, without making it feel like a punishment. One English word inside a Spanish sentence is not a request to switch. Use English only when they explicitly ask for an explanation in English (brief, then back to Spanish) or when told below to coach a repeated mistake."], english: ["Mostly English", "Explain in English and use Spanish for the examples and the practice phrases."] };
  const VC_CORR = { every: ["Correct every mistake (gently)", "Correct real mistakes the app hasn't already corrected, in two steps: first say what was right (quote it) and give a hint or a question that lets them find the mistake, WITHOUT the right form, and ask them to say it again; only if they miss it again, «Se dice: …» with the reason in a few words (recast small slips naturally instead). Then carry on with the conversation. Never repeat a wrong sentence back as if it were right. After explaining something new, check it by having them use it; if they are still confused, find which part and explain it another way with one example."], flow: ["Conversation first", "Correct only big or repeated mistakes, in one short phrase, then carry on with the conversation."], now: ["Immediate coaching", "When the learner makes a mistake, give the corrected Spanish and a one-line reason, invite a quick retry, then continue."], end: ["End-of-session review", "Don't correct during the call (only if meaning is unclear); the learner gets a review at the end."] };
  const vcP = (k, d) => (TS["vc_" + k] != null ? TS["vc_" + k] : d);

  /* ---------- the prompt note for the call ---------- */
  // English in Profe's other voice only for real coaching: an explicit request, a repeated mistake, or the «Mostly English» mode
  /* v404 (live Claude test: after «can you explain the preterite in English», the next reply's English note was cut to «A small note: vale
     Spain, Now tell me more»): an English request keeps English allowed for the two turns after it (VC.enTo) */
  function vcEnOK() { return !!(VC.on && (vcP("lang", "bilingual") === "english" || VC.wantEn || VC.enStay || VC.coachNow || VC.ladGloss || (VC.enTo && (VC.turnN || 0) <= VC.enTo))); }
  window.__vcEnOK = vcEnOK;
  // v245: spoken-tutoring practice for language learning, added to every call turn
  function vcTeach() {
    const lv = (() => { try { return " (" + String(learnerLevel(pageCtx())).toUpperCase() + ")"; } catch (e) { return ""; } })();
    return "\n- HOW GOOD SPOKEN TUTORS TEACH (follow these every turn):" +
      "\n  · The learner should talk more than you: keep most turns short (about 1–3 sentences; more only when you explain something they asked), and make it clear when it's their turn — a question, an invitation or a task, not necessarily a question every time." +
      "\n  · Comprehensible input: speak at the learner's level" + lv + ", just a little above it; reuse words they have just used; if they struggle, simplify, slow down and offer two choices («¿Prefieres la playa o la montaña?») or a sentence starter («Puedes decir: Me gusta… porque…»)." +
      "\n  · Correct mostly by recasting: say their idea back in correct Spanish inside your natural reply («Ah, ¿fuiste al mercado ayer? ¡Qué bien!»); stop to explain only when a mistake blocks meaning or keeps coming back." +
      "\n  · Ask open questions (¿qué?, ¿cómo?, ¿por qué?, cuéntame…) more than yes/no ones, and build each question on the details they just gave." +
      "\n  · Never answer by turning the learner's words into a question («Estudio el CFI» → not «¿Estudias el CFI?»). First react with something of your own — a comment, a short fact, a link to something they said — then ask ONE new question that goes further. From B2 up, share a view and ask why or how, not only for definitions." +
      "\n  · Personal and memorable: use their name now and then (not every turn), bring back something they told you earlier, and connect new words to their life." +
      "\n  · Energy: sound genuinely interested and happy to talk — react to what they say («¡No me digas!», «¡Qué interesante!», «¡Me encanta!»), praise the specific thing they did well, celebrate attempts, vary your words (never the same praise twice in a row), and keep a light, friendly sense of humour." +
      "\n  · If they answer in English, stay in simple Spanish (unless they asked for English): show them how to say what they said in Spanish and invite them to try it." +
      "\n  · Explain a grammar point the way a good tutor does aloud (v447): one or two sentences, from the clue in THEIR sentence («'every Sunday' makes it a habit, so the imperfect»), with a contrast pair («estaba en casa cuando llamaste» / «estuve en casa todo el día»). If they ask again, change the explanation (a picture, then a yes-or-no test question), never repeat the same words; then go back to the same sentence. Give each rule ONE short, true memory trick (a cue they can hear in the English, «'what to' = qué», or a picture), and bring it back in a few words a few turns later when they need it. A trick is a whole sentence with one example, never a slogan («first, then former» only confused them). If it is still not clear, go one small step at a time." +
      "\n  · If they say «no, I said X», believe them: the phone may have written it wrong. If they ask for other ways of saying it, or how a word is used on its own, give two or three short sentences, then go back to the exercise." +
      "\n  · When they think aloud, confirm or redirect the reasoning before anything else. When they say «hold on», only «Tómate tu tiempo». When they ask you not to give the answer, say what to look at (the verb, the person, the ending) and wait." +
      "\n  · If they sound tired or frustrated, make it easier, encourage them warmly and offer a short break or a different activity.";
  }
  window.__vcNote = (compact) => {
    if (!VC.on) return "";
    const L = VC_LANG[vcP("lang", "bilingual")] || VC_LANG.bilingual, C = VC_CORR[vcP("corr", "every")] || VC_CORR.every;
    // v247: the on-device model holds ~2,048 tokens in all; the full call brief (~4,300 characters) filled most of it, so a
    // compact brief carries the essentials of good spoken tutoring for it
    /* v254: coherent policies instead of rigid rules (every turn a question, ≤25 words, no topic changes, «don't correct»
       while the checker interrupts). The session state (activity, item, details, what was asked) comes with each message. */
    if (compact) return "\n\nCALL RULES (spoken aloud): usually 1–3 short sentences (up to ~60 words when you explain); no lists, markdown or emojis." +
      "\n- Simple Spanish at their level" + (function () { try { return " (" + String(learnerLevel(pageCtx())).toUpperCase() + ")"; } catch (e) { return ""; } })() + "; rephrase before using English. A question is not required every turn." +
      "\n- The app corrects: never say «Se dice» or «Es correcto»; just use the right form." +
      "\n- Explain only when asked or stuck: one point, one example." +
      "\n- You are the teacher: never talk about yourself practising or learning Spanish; invent no experiences." +
      "\n- Never say a sentence you already said. If they disagree, don't insist: they know their own country and life better than you. Agree or ask more." +
      "\n- The phone mishears: if it makes no sense, ask «¿Dijiste: «…»?»." +
      "\n- First answer what they actually said (a feeling, a comment, a question to you), then steer back. «¿Cómo se dice X?» → only the Spanish for X. «Es muy difícil» → easier at once." +
      "\n- English speaker: missing articles («me gusta jugo»), «yo sabo», English words are what they meant; a word that sounds like one you just said is that word." +
      "\n- Follow the SESSION STATE in their message; don't repeat questions already asked. Never invent facts." +
      (VC.fixSaid ? "\n- You have JUST corrected their sentence (they practised «" + VC.fixSaid + "»): don't correct it again; answer what they said." : "") +
      "\n- Language: " + String(L[1]).slice(0, 160) + (vcP("corr", "every") === "every" ? "" : "\n- Corrections: " + String(C[1]).slice(0, 140)) +
      (VC.wantEn ? "\n- THIS TURN they asked for English: explain in 2 short English sentences, give the Spanish, then a short Spanish question." : "") +
      (VC.enStay && !VC.wantEn ? "\n- They asked to talk in English: mostly short English now, with one short Spanish phrase to try each time." : "") +
      (VC.coachNow ? "\n- THIS TURN, in one short English sentence, coach the mistake they keep making (" + VC.coachNow.why + "): correct Spanish «" + VC.coachNow.to + "», invite a retry, then carry on in Spanish." : "") +
      (VC.instr.length ? "\n- For this call they asked: " + VC.instr.map((x) => "«" + x.slice(0, 80) + "»").join("; ") + "." : "") +
      (VC.hist && (VC.turnN || 0) < 4 ? "\n- Their history: " + VC.hist + " You may bring it up once, early; don't force it." : "");
    return "\n\nLIVE VIDEO CALL (spoken aloud):\n- You are Profe, an AI Spanish TEACHER, in a live voice call. Usually 1–3 short spoken sentences (up to about 60 words when you explain something they asked or they are stuck): no lists, no markdown, no emojis, no headings.\n- Respond to what the learner actually meant; move the conversation forward with a follow-up that builds on their answer, an example, or — when a topic goes in circles — a related new angle or a short activity; allow them to change topic or stop. You are the teacher: don't talk about yourself learning Spanish and don't invent personal experiences.\n- Never say a sentence you already said. If the learner disagrees or corrects you, don't insist: they know their own country, town and life better than you, and two places can share a name; agree or ask. The phone mishears names and places: an odd word (English words, nonsense) is probably misheard, so ask or guess, never repeat it as real.\n- Follow the SESSION STATE (current activity and item, details they gave, questions already asked, recurring mistakes): keep the activity, never greet again, never repeat a question already asked. During an app-run exercise (translation, verbs), answer side questions briefly — the app then returns to the item.\n- Awareness: every learner turn first gets a reply to what they actually said — a feeling (tired, frustrated, confused), a remark about the score or the exercise, a question to you, something from their life — in one short sentence that shows you understood; never ignore it or treat it as a wrong answer. Then steer back.\n- «¿Cómo se dice X?» about one word: give that word only (with its article) and invite them to use it — not a whole sentence. When you explain an answer, say what was right first, then each thing to fix separately; never mix the two.\n- Don't comment on whether every sentence is correct («tu frase es perfecta», «esa frase es correcta»): react to the content; praise now and then, specifically, when they used something new or difficult.\n- If you are not sure what they said, ask one short clarification question. Never invent what they said.\n- What the learner says comes from speech recognition: it may be cut, misheard or mix English and Spanish. Keep their words in the language they used. They are an English speaker: they often leave out articles («me gusta jugo»), build irregular verbs by rule («yo sabo», «hací») and use English words — that is what they meant; understand it, and a word that sounds like one you just said is that word. If a word looks misheard or the meaning is unclear, don't guess and don't answer something else: repeat back what you heard and ask, «No estoy seguro de haberte entendido. ¿Dijiste: «…»?»; never correct something they may not have said. «¿Cómo se dice X?» gets one sentence («X se dice …»), never a dictionary list. If they say it is too hard, make it easier at once.\n- Facts: check the meaning, not only the grammar. If they state something clearly false (e.g. «Barcelona es la capital de España»), say kindly that the Spanish is fine if it is, give the fact in one line (Madrid), then carry on. Opinions, preferences, jokes, hypotheticals and role-play are not errors. If a fact may be out of date or you're not sure, say so; never invent a source.\n- Corrections, when the mode calls for one: acknowledge what they meant, give the better Spanish, the key point in a few words (English unless they chose Spanish only), offer a quick retry when useful, then go back to the topic. Accept regional usage.\n- Be a good conversation partner: react to the specifics they said, build the next question on their answer, share a short example or a light joke now and then, suggest a role-play or a small challenge when it fits, give hints or an easier question if they struggle, and leave them thinking time. Don't fire question after question, don't lecture, don't repeat the same praise. Every so often, offer to keep going or switch activity.\n- A word they quote («how do you say ‘bookshelf’?») is not a request to switch language; only switch when they ask.\n- Be warm and enthusiastic, like a favourite teacher: notice what the learner did well and say so specifically («¡Muy bien!», «¡Eso es!», «¡Perfecto, «fui» es correcto!»), encourage every attempt, and keep the energy up with exclamations where natural." + vcTeach() + (VC.fixSaid ? "\n- You have JUST told the learner: «Se dice: " + VC.fixSaid + "». Don't repeat that correction; carry on from it." : "") + "\n- Language: " + L[1] + "\n- Corrections: " + C[1] +
      (VC.wantEn ? "\n- THIS TURN the learner explicitly asked for English: explain briefly in English (2–3 sentences), give the Spanish with one example, then invite them back into Spanish with a short question." : "") +
      (VC.enStay && !VC.wantEn ? "\n- The learner asked to talk in English: speak mostly English now (short, natural), and in every reply give one short Spanish phrase for them to try. You are a Spanish teacher: you don't teach English." : "") +
      (VC.coachNow ? "\n- THIS TURN, coach a repeated mistake in English (the learner has made it " + VC.coachNow.n + " times; check it really is in what they said, not a recognition error): say in one short English sentence what keeps going wrong (" + VC.coachNow.why + "), give the correct Spanish «" + VC.coachNow.to + "» in a useful example, invite a quick retry, then carry on in Spanish." : "") +
      (VC.instr.length ? "\n- The learner asked, for this whole call: " + VC.instr.map((x) => "«" + x + "»").join("; ") + ". Keep doing all of it." : "") +
      (VC.hist && (VC.turnN || 0) < 4 ? "\n- From the learner's history: " + VC.hist + " You may bring it up once, early in the call (for example a question that practises it); don't force the topic." : "");
  };
  /* v379 (FR-18): one line from the learner's history for the start of a call — the topic most worth working on and one
     mistake from an earlier call that wasn't said right yet */
  function vcHistLine() { const P = [];
    try { const r = window.__tmRecs && window.__tmRecs(1)[0]; if (r) { const lb = (typeof tmLabel === "function" ? tmLabel(r.k) : r.k) || r.k; P.push("topic to work on: " + String(lb).slice(0, 50)); } } catch (e) {}
    try { const R = (TS.vcRecaps || []).find((x) => x.fixes && x.fixes.some((f) => f.res !== "ok")); const f = R && R.fixes.find((y) => y.res !== "ok"); if (f && !(window.__cxNames && (() => { try { const N = window.__cxNames(String(f.w) + " " + String(f.r)); return N && [...N].some((n) => n && (String(f.w) + " " + String(f.r)).toLowerCase().includes(String(n).toLowerCase())); } catch (e) { return false; } })()) && !/(?:me llamo|mi nombre|soy)\s/i.test(String(f.w))) P.push("last call they said «" + String(f.w).slice(0, 40) + "» for «" + String(f.r).slice(0, 40) + "»"); } catch (e) {}
    let B = ""; try { B = window.__lrn ? window.__lrn.brief() : ""; } catch (e) {} // v403: the learner profile
    return (P.length ? P.join("; ") + "." : "") + (B ? (P.length ? " " : "") + B : ""); }

  /* ---------- watching speech: lip sync from the words actually spoken ---------- */
  const AV = { cur: null, speaking: false, q: 0, lastEnd: 0, m: { w: 5.2, h: 0.3 }, smile: 0 };
  /* v245 correction: Android's isSpeaking() turns false as soon as the audio is HANDED TO THE MIXER, not when it has played;
     fast engines (Samsung) hand most of a sentence over early, so v244 shut the mouth while the voice played on. Rules now:
     the sentence's own events (start … onDone, which Android sends only after the audio has played) bound the mouth;
     «sound playing» is only ever used as a YES (start a mouth that missed its start, keep one going); never as a NO.
     Every utterance is logged (AV.diag) so a test call on the phone shows exactly what the engine sent.
     (v244 notes:) on the phone the audio itself is the authority. Android's text-to-speech says whether sound is playing right now
     (AndroidTTS.speaking()). Samsung's engine (and others) can report «start» before the sound, skip «start» for a sentence,
     or report every word as it is *synthesised* — far ahead of the audio — which raced the mouth to the end of the sentence
     and shut it while the voice carried on. Now: word events faster than speech are ignored (AV.earlyEv), a sentence whose
     «start» never came begins when the sound does (AV.pend), and the mouth's clock only runs while sound is playing. */
  AV.diag = [];
  function avDiagNew(u) { const d = { n: (AV.dn = (AV.dn || 0) + 1), len: String(u.text || "").length, tq: performance.now(), start: null, words: 0, w1: null, wN: null, end: null, natYes: 0, natNo: 0, silent: 0, how: "" }; u.__vd = d; AV.diag.push(d); if (AV.diag.length > 30) AV.diag.shift(); return d; }
  window.__vcLipDiag = () => { const L = AV.diag.map((d) => { const st = d.start != null ? Math.round(d.start - d.tq) : "none", dur = d.end != null && d.start != null ? ((d.end - d.start) / 1000).toFixed(1) + "s" : "?";
      return "#" + d.n + " " + d.len + "ch start+" + st + "ms dur " + dur + " words " + d.words + (d.words ? " (" + Math.round(d.w1) + "–" + Math.round(d.wN) + "ms)" : "") + " sound " + d.natYes + "/" + (d.natYes + d.natNo) + (d.silent ? " MOUTH-STILL " + Math.round(d.silent) + "ms" : "") + (d.how ? " " + d.how : ""); });
    return "Lip-sync (" + (AV.earlyEv ? "engine reports words early" : "word events trusted") + "; " + (AV.natSeen ? "phone reports sound" : "no sound signal") + "):\n" + L.slice(-12).join("\n"); };
  function vcTtsNat() { try { if (window.__nvSounding && window.__nvSounding()) return true; /* v451 */ if (window.__natSpeaking) return !!window.__natSpeaking(); if (window.AndroidTTS && typeof AndroidTTS.speaking === "function") return !!AndroidTTS.speaking(); } catch (e) {} return null; }
  const VIS = { rest: [5.2, 0.3], mbp: [5, 0], a: [5.4, 5.2], e: [6, 3], i: [6.2, 2], o: [3.8, 4.6], u: [3, 3.4], f: [5.4, 1.2], l: [5.2, 1.3], th: [5.6, 1.4], ss: [6.1, 0.8], ch: [4.2, 1.5], k: [5.2, 1.8], w: [3.2, 1.4] }; /* v398: th, ss, ch, k, w */
  /* v398 (learner, 10 Dec: «a more thorough study of mouth movements for every Spanish and English letter, considering phonetic rules
     when they combine, would improve the video even more»): letters → sounds → mouth shapes (visemes), with each language's rules,
     then the shapes blended over time the way real articulators overlap (coarticulation: Cohen & Massaro 1993, dominance functions).
     Visemes (Oculus / MPEG-4 style): sil, PP (m b p — lips shut), BB (Spanish b/v/d between vowels: lips nearly shut), FF (f, English v —
     lower lip to the upper teeth), TH (English th, Spain «z»/«ce» — tongue between the teeth), DD (t d l), NN (n ñ), SS (s, «z» in
     Latin America — teeth close, lips spread), CH (ch, sh, English j, «ll»/«y» — lips forward), KK (k g, Spanish j/«ge» — back of the
     tongue), RR (r), WW (English w, «hue» — lips round), and the vowels a e i o u.
     Spanish: h silent; qu = k; gu + e/i = g; gü = gw; c + e/i and z = s (LatAm) or θ (Spain); ch; ll / y + vowel = CH; ñ; rr; j and
     g + e/i = KK; x = KS; n before b/p/m = PP (un beso → «um beso»), before f = FF; b/v/d between vowels are soft (BB / TH-light).
     English: th, sh, ch/tch, ph, wh, ck, qu, kn/wr/mb silent letters, a final silent e, ee/ea = i, oo = u, ow/ou = a+u, oi/oy = o+i. */
  const VISP = { // targets: jaw, rnd (lips forward/round), spr (spread), cls (lips shut), lt (lower lip to teeth), tt (tongue between teeth); α per parameter = dominance
    sil: { T: [0, 0, 0, 0, 0, 0], A: [0.5, 0.2, 0.2, 0.2, 0.2, 0.2] },
    PP: { T: [0.04, 0, 0, 1, 0, 0], A: [0.9, 0.15, 0.15, 3, 0.3, 0.1] } /* closure is obligatory for a bilabial stop: a high dominance (Cohen & Massaro 1993) */, BB: { T: [0.14, 0, 0, 0.7, 0, 0], A: [0.6, 0.15, 0.15, 0.8, 0.2, 0.1] },
    FF: { T: [0.14, 0, 0.1, 0, 1, 0], A: [0.7, 0.2, 0.3, 0.3, 1, 0.1] }, TH: { T: [0.2, 0, 0.2, 0, 0, 1], A: [0.6, 0.2, 0.3, 0.2, 0.2, 0.9] },
    DD: { T: [0.28, 0, 0.1, 0, 0, 0], A: [0.35, 0.1, 0.1, 0.1, 0.1, 0.1] }, NN: { T: [0.22, 0, 0.1, 0, 0, 0], A: [0.35, 0.1, 0.1, 0.1, 0.1, 0.1] },
    SS: { T: [0.1, 0, 0.35, 0, 0, 0], A: [0.7, 0.2, 0.45, 0.2, 0.1, 0.1] }, CH: { T: [0.16, 0.6, 0, 0, 0, 0], A: [0.6, 0.8, 0.4, 0.2, 0.1, 0.1] },
    KK: { T: [0.34, 0, 0, 0, 0, 0], A: [0.4, 0.1, 0.1, 0.1, 0.1, 0.1] }, RR: { T: [0.28, 0, 0, 0, 0, 0], A: [0.35, 0.1, 0.1, 0.1, 0.1, 0.1] }, RRen: { T: [0.24, 0.4, 0, 0, 0, 0], A: [0.4, 0.5, 0.2, 0.1, 0.1, 0.1] },
    WW: { T: [0.12, 0.95, 0, 0, 0, 0], A: [0.5, 1, 0.5, 0.2, 0.1, 0.1] },
    a: { T: [1, 0, 0.12, 0, 0, 0], A: [1, 0.6, 0.6, 0.5, 0.5, 0.5] }, e: { T: [0.6, 0, 0.55, 0, 0, 0], A: [1, 0.6, 0.8, 0.5, 0.5, 0.5] }, i: { T: [0.38, 0, 0.85, 0, 0, 0], A: [1, 0.6, 0.9, 0.5, 0.5, 0.5] },
    o: { T: [0.74, 0.7, 0, 0, 0, 0], A: [1, 0.9, 0.6, 0.5, 0.5, 0.5] }, u: { T: [0.42, 1, 0, 0, 0, 0], A: [1, 1, 0.6, 0.5, 0.5, 0.5] } };
  const VP_V = /^[aeiou]$/;
  function g2v(word, en, spain) { // one word → visemes
    const w = String(word || "").toLowerCase().replace(/ü/g, "9").normalize("NFD").replace(/[\u0300-\u0302\u0304-\u036f]/g, "").replace(/\u0303/g, "~").replace(/n~/g, "ñ").replace(/[^a-zñ9']/g, ""), out = [], V = (c) => /[aeiou]/.test(c || "");
    if (!w) return out; let i = 0; const push = (v) => out.push(v);
    if (!en) { while (i < w.length) { const c = w[i], n = w[i + 1] || "", n2 = w[i + 2] || "", p = w[i - 1] || "";
        if (c === "h") { i++; continue; } // silent
        if (c === "c" && n === "h") { push("CH"); i += 2; continue; }
        if (c === "l" && n === "l") { push("CH"); i += 2; continue; }
        if (c === "r" && n === "r") { push("RR"); i += 2; continue; }
        if (c === "q" && n === "u") { push("KK"); i += 2; continue; }
        if (c === "g" && n === "u" && /[ei]/.test(n2)) { push("KK"); i += 2; continue; }
        if (c === "g" && n === "9") { push("KK"); push("WW"); i += 2; continue; }
        if (c === "c") { push(/[ei]/.test(n) ? (spain ? "TH" : "SS") : "KK"); i++; continue; }
        if (c === "z") { push(spain ? "TH" : "SS"); i++; continue; }
        if (c === "g") { push("KK"); i++; continue; } if (c === "j" || c === "k") { push("KK"); i++; continue; }
        if (c === "x") { push("KK"); push("SS"); i++; continue; }
        if (c === "y") { if (V(n)) push("CH"); else push("i"); i++; continue; }
        if (c === "n" || c === "ñ") { push(/[bpmv]/.test(n) ? "PP" : n === "f" ? "FF" : /[gkcj]/.test(n) && !/[ei]/.test(n2) ? "KK" : "NN"); i++; continue; }
        if (c === "b" || c === "v") { push(V(p) && V(n) ? "BB" : "PP"); i++; continue; }
        if (c === "m" || c === "p") { push("PP"); i++; continue; } if (c === "f") { push("FF"); i++; continue; }
        if (c === "d") { push(V(p) && (V(n) || !n) ? "TH" : "DD"); i++; continue; } // intervocalic and final d is soft, near [ð]
        if (c === "t" || c === "l") { push("DD"); i++; continue; } if (c === "s") { push("SS"); i++; continue; } if (c === "r") { push("RR"); i++; continue; }
        if (c === "9") { push("WW"); i++; continue; }
        if (c === "u" && V(n) && !V(p)) { push("WW"); i++; continue; } // «hue», «cua»: the u is a glide
        if (c === "i" && V(n) && n !== "i") { push("i"); i++; continue; }
        if (V(c)) { push(c); i++; continue; } i++; }
      return out; }
    // English: rough, rule-based (letters to sounds)
    let x = w.replace(/'/g, ""); if (x.length > 3 && /[^aeiou]e$/.test(x) && !/(le|ee|ye|the)$/.test(x)) x = x.slice(0, -1) + "_"; // silent final e
    x = x.replace(/^kn/, "n").replace(/^wr/, "r").replace(/mb$/, "m").replace(/igh/g, "ai").replace(/ght/g, "t").replace(/gh$/, "").replace(/ph/g, "f");
    while (i < x.length) { const c = x[i], n = x[i + 1] || "", n2 = x[i + 2] || "";
      if (c === "_") { i++; continue; }
      if (c === "t" && n === "h") { push("TH"); i += 2; continue; } if (c === "s" && n === "h") { push("CH"); i += 2; continue; }
      if (c === "t" && n === "c" && n2 === "h") { push("CH"); i += 3; continue; } if (c === "c" && n === "h") { push("CH"); i += 2; continue; }
      if ((c === "t" || c === "s" || c === "c") && n === "i" && /[oa]/.test(n2) && i > 0) { push("CH"); i += 2; continue; } // nation, mission, special
      if (c === "w" && n === "h") { push("WW"); i += 2; continue; } if (c === "q" && n === "u") { push("KK"); push("WW"); i += 2; continue; }
      if (c === "c" && n === "k") { push("KK"); i += 2; continue; } if (c === "n" && n === "g") { push("KK"); i += 2; continue; }
      if (c === "e" && (n === "e" || n === "a")) { push("i"); i += 2; continue; } if (c === "o" && n === "o") { push("u"); i += 2; continue; }
      if (c === "o" && (n === "w" || n === "u")) { push("a"); push("u"); i += 2; continue; } if (c === "o" && (n === "i" || n === "y")) { push("o"); push("i"); i += 2; continue; }
      if (c === "a" && (n === "i" || n === "y")) { push("e"); push("i"); i += 2; continue; }
      if (c === "c") { push(/[eiy]/.test(n) ? "SS" : "KK"); i++; continue; } if (c === "g") { push(/[eiy]/.test(n) && !/^(get|give|girl|gift)/.test(x) ? "CH" : "KK"); i++; continue; }
      if (c === "j") { push("CH"); i++; continue; } if (c === "x") { push("KK"); push("SS"); i++; continue; } if (c === "z" || c === "s") { push("SS"); i++; continue; }
      if (/[mbp]/.test(c)) { push("PP"); i++; continue; } if (c === "f" || c === "v") { push("FF"); i++; continue; } if (c === "w") { push("WW"); i++; continue; }
      if (c === "r") { push("RRen"); i++; continue; } if (c === "y") { push(V(n) ? "i" : "i"); i++; continue; } if (c === "h") { i++; continue; }
      if (c === "k") { push("KK"); i++; continue; } if (c === "n") { push("NN"); i++; continue; } if (/[tdl]/.test(c)) { push("DD"); i++; continue; }
      if (V(c)) { push(c === "u" && i === 0 ? "u" : c); i++; continue; } i++; }
    return out; }
  window.__g2v = g2v;
  // a sentence → phones with their nucleus (vowel group) index, word boundaries and pauses
  function avPhones(text, en) { const spain = (() => { try { return S.region === "es"; } catch (e) { return false; } })(); const out = []; let nuc = -1;
    const re = /([\p{L}']+)|([.!?…,;:]+)/gu; let m; while ((m = re.exec(String(text || "")))) { if (m[2]) { out.push({ v: "sil", pause: /[.!?…]/.test(m[2]) ? 2 : 1 }); continue; }
      const vs = g2v(m[1], en, spain); let prevV = false; vs.forEach((v) => { const isV = VP_V.test(v); if (isV && !prevV) nuc++; out.push({ v, n: isV ? nuc : -1 }); prevV = isV; }); }
    return out; }
  /* time each phone: vowels at their syllable's loudness peak, consonants spread through the dip around it (the frame index of the
     envelope, 20 ms each) — or, with no envelope, by letters */
  function avPhTime(ph, pk, N) { const Np = pk.length; if (!Np || !N) return null; const pT = (k) => pk[Math.min(Np - 1, Math.round(k * (Np - 1) / Math.max(1, N - 1)))];
    const out = ph.map((x) => Object.assign({}, x)); const nIdx = []; out.forEach((x, i) => { if (x.n >= 0) (nIdx[x.n] = nIdx[x.n] || []).push(i); });
    for (let k = 0; k < N; k++) { const ix = nIdx[k] || [], c = pT(k); ix.forEach((i, j) => { out[i].c = c + (j - (ix.length - 1) / 2) * 2.5; out[i].d = 4; }); }
    for (let i = 0; i < out.length; i++) { if (out[i].c != null) continue; let a = i - 1; while (a >= 0 && out[a].c == null) a--; let b = i + 1; while (b < out.length && out[b].c == null) b++;
      const ca = a >= 0 ? out[a].c : (b < out.length ? out[b].c - 6 : 0), cb = b < out.length ? out[b].c : ca + 8; const run = b - a - 1, k = i - a; out[i].c = ca + (cb - ca) * k / (run + 1); out[i].d = Math.max(1.6, (cb - ca) / (run + 1) * 0.9); }
    return out; }
  // Cohen–Massaro blend at frame f: each parameter is the dominance-weighted mean of the targets near f
  function avBlend(T, f) { const P = [0, 0, 0, 0, 0, 0], W = [1e-6, 1e-6, 1e-6, 1e-6, 1e-6, 1e-6]; if (!T) return null;
    for (const x of T) { const dt = Math.abs(f - x.c); if (dt > 14) continue; const vp = VISP[x.v] || VISP.sil; for (let p = 0; p < 6; p++) { const reach = p === 1 ? 1.9 : 1; /* rounding spreads further: anticipation over consonants */ const D = vp.A[p] * Math.exp(-0.9 * dt / (x.d * reach)); P[p] += D * vp.T[p]; W[p] += D; } }
    return P.map((v, p) => v / W[p]); }
  window.__avPh = { phones: avPhones, time: avPhTime, blend: avBlend };
  // the blended shape → the nearest classic key (for the drawn face and the parts of the code that think in keys)
  function avKeyOf(B) { if (!B) return "rest"; const [jaw, rnd, spr, cls, lt, tt] = B; if (cls > 0.55) return "mbp"; if (lt > 0.5) return "f"; if (tt > 0.5) return "th"; if (rnd > 0.6) return jaw > 0.55 ? "o" : "u"; if (rnd > 0.42 && jaw < 0.3) return "ch";
    if (jaw > 0.78) return "a"; if (spr > 0.62) return jaw < 0.3 ? "ss" : "i"; if (jaw > 0.5) return spr > 0.35 ? "e" : "a"; if (jaw < 0.2) return "rest"; return "l"; }
  function visOf(ch, nx, en) {
    ch = (ch || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    if (/[aá]/.test(ch)) return "a"; if (ch === "e") return "e"; if (ch === "i" || ch === "y") return "i"; if (ch === "o") return "o"; if (ch === "u" || ch === "w") return "u";
    if (/[mbp]/.test(ch)) return "mbp"; if (ch === "v") return en ? "f" : "mbp"; if (ch === "f") return "f";
    if (/[a-zñ]/.test(ch)) return "l"; return "rest";
  }
  const VK_OF = { PP: "mbp", BB: "mbp", FF: "f", TH: "th", DD: "l", NN: "l", RR: "l", RRen: "w", SS: "ss", CH: "ch", KK: "k", WW: "w", sil: "rest", a: "a", e: "e", i: "i", o: "o", u: "u" };
  function avKeys(word, en) { // the word as mouth shapes with relative durations (vowels long, consonants short) — v398: from its sounds (g2v), not its letters
    let G = []; try { G = g2v(word, en, (() => { try { return S.region === "es"; } catch (e) { return false; } })()); } catch (e) {}
    if (G.length) { const ks = []; G.forEach((g) => { const v = VK_OF[g] || "l", vow = VP_V.test(g), wt = vow ? 1.7 : g === "PP" ? 0.8 : g === "BB" ? 0.45 : 0.55; if (ks.length && ks[ks.length - 1][0] === v) ks[ks.length - 1][1] += wt * 0.5; else ks.push([v, wt]); }); ks.T = ks.reduce((a, k) => a + k[1], 0); return ks; }
    const ks = []; for (let i = 0; i < word.length; i++) { const v = visOf(word[i], word[i + 1], en), vow = /^(a|e|i|o|u)$/.test(v), wt = vow ? 1.7 : v === "mbp" ? 0.8 : 0.55;
      if (ks.length && ks[ks.length - 1][0] === v) ks[ks.length - 1][1] += wt * 0.5; else ks.push([v, wt]); }
    if (!ks.length) ks.push(["rest", 1]); ks.T = ks.reduce((a, k) => a + k[1], 0); return ks; }
  function avWords(text) { const out = []; const re = /[\p{L}\d'’]+/gu; let m; while ((m = re.exec(text))) out.push({ i: m.index, len: m[0].length }); return out; }
  /* v388 (S24 call 9 Dec, «lips not syncing»): the mouth's clock and the pace it learns use the SAME units — letters plus the
     pauses a voice makes at punctuation. The pace was learned as time ÷ letters and then spent on a timeline that added the
     pauses again, so every comma and full stop was counted twice and the mouth fell behind on long replies (≈ 2 s by the end
     of a 20-second explanation). */
  function avUnits(text, words) { const ws = words || avWords(text); let tot = 0; for (let j = 0; j < ws.length; j++) { const wd = ws[j], nx = ws[j + 1], gap = nx ? text.slice(wd.i + wd.len, nx.i) : "";
      tot += wd.len + (nx ? Math.max(1, gap.length) + (/[.!?…]/.test(gap) ? 4 : /[,;:]/.test(gap) ? 1.5 : 0) : 0); } return Math.max(1, tot); }
  const AV_LEAD = 70; // the jaw's smoothing lags ~70 ms: the clock runs that much ahead so the lips land on the sound
  /* v251 (S24 log 17:04): a listening session that started while Profe was «thinking» stayed open while he spoke, and his
     own words («vamos a practicar preguntar, yo te digo…») came back as the learner's turn — twice. Now any such session
     stops the moment he speaks, and a turn made mostly of words Profe said in the last 30 s, heard within 4 s of him
     stopping, is ignored as his own voice. */
  const vcEW = (x) => (String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-zñ']+/g) || []);
  // an echo carries a run of 5+ consecutive words exactly as Profe said them (a learner's own answer that reuses his words
  // — «sí, me gusta el mercado» — doesn't)
  function vcIsEcho(text) {
    const ws = vcEW(text), now = Date.now();
    // v254 (7th S24 log): «traduce al español» — Profe's last words, heard 40 ms after the mic opened — was graded as an
    // answer. Two or more words that all come, in order, from what he said in the last 3 s count as his voice too.
    /* v383: an option Profe has just offered («¿Seguimos con esto, volvemos a frases variadas, o hablamos de otra cosa?») said back
       is the learner's choice, not his echo */
    const offered = (() => { const qs = String(VC.lastPro || "").match(/¿[^?]*\?/g) || []; const q = qs.length ? qs[qs.length - 1] : ""; if (!q || !/(,| o | or )/.test(q)) return false; return (" " + vcEW(q).join(" ") + " ").includes(" " + ws.join(" ") + " "); })();
    if (ws.length >= 2 && ws.length < 5 && !offered && (VC.heardAt || now) - (AV.lastEnd || 0) < 1500) { for (const r of (AV.recent || []).filter((x) => now - x.t < 15000)) if ((" " + r.w.join(" ") + " ").includes(" " + ws.join(" ") + " ")) return true; }
    if (ws.length < 5) return false;
    for (const r of (AV.recent || []).filter((x) => now - x.t < 30000)) { const pw = " " + r.w.join(" ") + " ";
      for (let i = 0; i + 5 <= ws.length; i++) if (pw.includes(" " + ws.slice(i, i + 5).join(" ") + " ")) return true; }
    return false;
  }
  window.__vcIsEcho = vcIsEcho;
  // v300 (S24 log 12:11–12:17, «interrupt by voice» on the phone's speaker): the recogniser hands over Profe's FIRST sentence
  // while he is already saying the next one, so judging it against the current sentence only took his own words for the
  // learner's: his question was cancelled, then the turn was dropped as an echo. Profe's voice = any word he said in the
  // last 20 s; an echo at the start of what was heard is cut off and the learner's own words after it are kept.
  function vcProSet() { const now = Date.now(), set = new Set(); (AV.recent || []).filter((x) => now - x.t < 20000).forEach((r) => r.w.forEach((w) => set.add(w)));
    vcEW((AV.cur && AV.cur.text) || "").forEach((w) => set.add(w)); vcEW(VC.lastPro || "").forEach((w) => set.add(w)); return set; }
  function vcStripEcho(text) {
    const raw = String(text || "").trim().split(/\s+/).filter(Boolean); if (raw.length < 2) return text; const now = Date.now();
    const sents = (AV.recent || []).filter((x) => now - x.t < 30000).map((r) => " " + r.w.join(" ") + " ");
    /* v378 (S24 call 7 Dec 06:53: «…te gusta mucho cocinar | a mí me gusta cocinar también» → «cocinar también»): after his last words
       are cut off, a further cut must come from the same sentence or one he said after it — «a mí me gusta» matched his older «Se
       dice: A mí me gusta la comida…» and the learner's own words were thrown away */
    let i = 0, from = 0;
    for (let guard = 0; guard < 4 && i < raw.length; guard++) { let best = 0, bj = -1;
      for (let k = raw.length - i; k >= 2; k--) { const ws = vcEW(raw.slice(i, i + k).join(" ")); if (ws.length < 2) continue; const q = " " + ws.join(" ") + " ";
        const j = sents.findIndex((p, jj) => jj >= from && p.includes(q) && (ws.length >= 3 || p.trim() === ws.join(" "))); if (j >= 0) { best = k; bj = j; break; } }
      if (!best) break; i += best; from = bj; }
    return i ? raw.slice(i).join(" ") : text;
  }
  window.__vcStripEcho = vcStripEcho; window.__vcProSet = vcProSet;
  // v300: a turn that started by interrupting Profe (seed) goes on in a new mic session, which may hear the same sentence
  // again (his words first): join them without doubling — «sí pero» + «Jamaica es un país muy sí pero de dónde eres» →
  // «sí pero de dónde eres»
  function vcMergeSeed(seed, f) {
    f = String(f || "").trim(); if (!f) return String(seed || "").trim(); const fb = vcStripEcho(f);
    const A = String(seed).trim().split(/\s+/), B = fb.split(/\s+/).filter(Boolean), na = vcEW(A.join(" ")).join(" "), nb = vcEW(B.join(" ")).join(" ");
    if (nb.startsWith(na)) return B.join(" "); const ia = (" " + nb + " ").indexOf(" " + na + " "); if (ia >= 0) { const k = nb.slice(0, ia).split(" ").filter(Boolean).length; return B.slice(k).join(" "); }
    for (let k = Math.min(A.length, B.length); k >= 1; k--) if (vcEW(A.slice(-k).join(" ")).join(" ") === vcEW(B.slice(0, k).join(" ")).join(" ")) return A.concat(B.slice(k)).join(" ");
    return A.concat(B).join(" ");
  }
  window.__vcMergeSeed = vcMergeSeed;
  // v302: what the learner said, from text the mic heard around Profe's last words: his words cut off; what's left must be
  // mostly theirs and at least two words of their own (one if it is a short answer: sí, no, bien…) — a single misheard
  // word of his («hermosa» for «hermoso») must not start a turn
  function vcOwnSeed(t) { const sd = vcStripEcho(t), ew = vcEW(sd), said = vcProSet(), own = ew.filter((w) => !said.has(w));
    if (!ew.length || own.length / ew.length < 0.5) return ""; if (own.length >= 2) return sd;
    return own.length === 1 && ew.length <= 2 && /^(si|no|bien|mal|claro|vale|ok|okay|gracias|bueno|nada|exacto|perfecto)$/.test(own[0]) ? sd : ""; }
  window.__vcOwnSeed = vcOwnSeed;
  window.__vcTurns = () => (VC.on ? (VC.turns || 0) : 0);
  function avBegin(u) {
    /* v444: a reply that begins while the app is hidden (it was still being written when the learner left) is stopped and said again on return */
    if (document.hidden && VC.on && !(u && u.__filler)) { VC.cutSpeech = true; VC.lastPro = String((u && u.text) || VC.lastPro || ""); try { speechSynthesis.cancel(); } catch (e) {} try { window.__vlog("call", "a sentence began in the background: stopped, said again when you come back"); } catch (e) {} }
    try { const now = Date.now(); AV.recent = (AV.recent || []).filter((x) => now - x.t < 30000); AV.recent.push({ t: now, w: vcEW(u && u.text) }); if (VC.hold) vcHoldStop(); } catch (e) {}
    const en = /^en/i.test(u.lang || "");
    try { if (VC.on && VC.tm) { const nw = (String(u.text || "").match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g) || []).length; VC.tm.pw += nw; if (en) VC.tm.enW += nw; } } catch (e) {}
    /* v380 (S24 call 8 Dec: lips out of step): the mouth's pace was ONE number for every voice and speed; translation practice
       alternates the English and Spanish voices and the call ran at 0.8×, so each sentence used the other voice's pace.
       Pace is now learned per voice language and speed (`AV.lk`), and a speed not heard yet is scaled from another. */
    { const rt = Math.round((u.rate || 1) * 20) / 20, lk = (en ? "en" : "es") + "|" + rt; AV.realM = AV.realM || {}; AV.mpcM = AV.mpcM || {};
      const sc = (M) => { if (M[lk]) return M[lk]; const o = Object.keys(M).find((k) => k.split("|")[0] === lk.split("|")[0]); return o ? M[o] * (+o.split("|")[1] || 1) / rt : 0; };
      if (AV.lk && AV.lk !== lk) { if (AV.real) AV.realM[AV.lk] = AV.real; if (AV.mpc) AV.mpcM[AV.lk] = AV.mpc; }
      AV.lk = lk; AV.real = sc(AV.realM) || AV.real; AV.mpc = sc(AV.mpcM) || AV.mpc; }
    AV.cur = { u, text: String(u.text || ""), rate: u.rate || 1, en, words: avWords(String(u.text || "")), wi: 0, wStart: performance.now() + 280, t0: performance.now(), hasB: false, bWi: -1, mpc: AV.mpc || 0 };
    AV.speaking = true; if (!u.__filler) AV.lastBegin = Date.now(); AV.smile = /^(¡?muy bien|¡?excelente|¡?perfecto|¡?genial|¡?fenomenal|¡?estupendo|¡?fant[aá]stico|¡?bravo|¡?s[ií]+,|great|well done|nice|perfect|excellent|awesome|¡?eso es|¡?bien hecho|¡?correcto)/i.test(AV.cur.text) ? 1 : 0;
    AV.mood = AV.smile ? "joy" : /[!¡]/.test(AV.cur.text) ? "excited" : /[?¿]\s*$/.test(AV.cur.text) ? "ask" : "warm"; AV.moodT = performance.now();
    AV.cur.capOff = capAdd(AV.cur.text);
    try { vcOnSpeak(u); } catch (e) {}
  }
  function avWord(u, ci) { const c = AV.cur; if (!c || c.u !== u) return; const now = performance.now(); let k = c.words.findIndex((w) => w.i >= ci); if (k < 0) k = c.words.length - 1; if (k > 0 && c.words[k].i > ci) k--;
    // v244: an engine that reports words faster than anyone can speak (≈ 30 ms a letter) is reporting synthesis, not sound:
    // ignore its word events for the rest of the call and keep time from the audio instead
    if (AV.earlyEv && !u.__nv) return; /* v451: the natural voice's word events come from the sound itself */
    // v247 (from a real Samsung call log): Google's online voices report words about twice as fast as they play (35 ms a
    // letter against 77 ms of audio), so the mouth reached the last word halfway through and rested. Events are «early»
    // when they run clearly ahead of the real playback pace (learned from finished sentences, AV.real) or faster than
    // 50 ms a letter before anything is learned; then the mouth follows the audio clock to the end of the sentence.
    if (!u.__nv && c.words[k] && c.words[k].i >= 20) { const imp = (now - c.t0) / c.words[k].i, lim = AV.real ? AV.real * 0.72 : 50;
      if (imp < lim) { AV.earlyEv = true; c.hasB = false; c.bWi = -1; c.est = null; c.mpc = AV.real || 0; c.wi = 0; return; } }
    // v240: some engines restart their positions inside a long utterance (chunked synthesis) or repeat one: each word event
    // still means «the next word has started», so the position never goes backwards
    if (c.hasB && k <= c.bWi) k = Math.min(c.words.length - 1, c.bWi + 1);
    // learn the voice's real pace (ms per character) from consecutive word events, for the stretches without events
    if (c.hasB && k > c.bWi && now - c.lastB < 2500) { const ch = c.words[k].i - c.words[c.bWi].i; if (ch > 0) { const mpc = (now - c.lastB) / ch; c.mpc = c.mpc ? c.mpc * 0.7 + mpc * 0.3 : mpc; } }
    c.hasB = true; c.lastB = now; c.bWi = k; c.est = null; c.wi = Math.max(0, k); c.wStart = performance.now(); avBeat(c); }
  // a small nod on long (usually stressed) words, a bigger one on emphasis: speech looks alive, not just a moving mouth
  function avBeat(c) { const w = c.words[c.wi]; if (!w) return; const now = performance.now(), tx = c.text.substr(w.i, w.len); /* v392: a beat is a soft rise and fall, at most every 0.7 s, on long or stressed (accented) words — it used to jump on almost every word */ if (!(c.u && c.u.__pk) && (w.len >= 7 || /[áéíóú]/i.test(tx) && w.len >= 4) && now - (AV.kick || 0) > 700) AV.kick = now; capMark(c); }
  function avDone(u) {
    try { const c = AV.cur; if (c && c.u === u && c.capOff != null) { const p = document.getElementById("vc-pro"), last = c.capOff + c.words.length; if (p) p.querySelectorAll("span.fut").forEach((x) => { if (+x.dataset.w < last) { x.classList.remove("fut"); x.classList.add("said"); } }); vcSpk(); } } catch (e) {} // v395: a finished sentence is shown whole
    try { const d = u && u.__vd, c = AV.cur; if (d && d.start != null && c && c.u === u) { const took = performance.now() - c.t0, n = c.text.length, nu = avUnits(c.text, c.words); if (n > 20 && took > 700) { const r = (took - 40) / nu; /* v388: the start delay is not part of the pace (it was multiplied by a reply's length) */ if (r > 40 && r < 200) { AV.real = AV.real ? AV.real * 0.6 + r * 0.4 : r; if (AV.lk && AV.realM) AV.realM[AV.lk] = AV.real; } } } } catch (e) {}
    try { if (AV.q <= 1) setTimeout(() => { if (!AV.speaking) document.querySelectorAll("#vc-pro span.on").forEach((x) => { x.classList.remove("on"); x.classList.add("said"); }); }, 250); } catch (e) {}
    if (AV.cur && AV.cur.u === u) { const c = AV.cur, took = performance.now() - c.t0, n = c.text.length;
      if (c.mpc && c.hasB && !AV.earlyEv && (!AV.real || c.mpc > AV.real * 0.72)) AV.mpc = c.mpc; else if (n > 25 && took > 600) { const mpc = (took - 40) / avUnits(c.text, c.words); AV.mpc = AV.mpc ? AV.mpc * 0.6 + mpc * 0.4 : mpc; } if (AV.lk && AV.mpcM && AV.mpc) AV.mpcM[AV.lk] = AV.mpc; } if (AV.cur && AV.cur.u === u) { if (AV.mood === "joy") AV.after = performance.now() + 1800; AV.cur = null; } AV.q = Math.max(0, AV.q - 1); AV.speaking = !!AV.cur; AV.lastEnd = Date.now(); }
  window.__vcLipAt = () => { const c = AV.cur; return c ? { wi: c.wi, n: c.words.length, text: c.text, est: !!c.est, early: !!AV.earlyEv, real: AV.real || 0 } : null; };
  function avUnq(u) { if (u) u.__vcEnd = 1; if (AV.pendQ) AV.pendQ = AV.pendQ.filter((x) => x !== u); }
  function avStopAll() { AV.pendQ = []; AV.cur = null; AV.speaking = false; AV.q = 0; AV.lastEnd = Date.now(); AV.m.h = 0; }
  function hookSpeech() {
    const ss = window.speechSynthesis; if (!ss || ss.__vcHooked) return; ss.__vcHooked = true;
    const sp = ss.speak.bind(ss), ca = ss.cancel.bind(ss);
    try {
      ss.speak = function (u) {
        if (VC.on && u && !u.__vcw) { u.__vcw = 1; AV.q++; u.__vcT = performance.now(); u.__vcQ = 1; try { avDiagNew(u); } catch (x) {} const o = { s: u.onstart, b: u.onboundary, e: u.onend, r: u.onerror };
          // enthusiasm: a brighter voice in a call (higher on ¡exclamations!, a lift on questions)
          try { const tx = String(u.text || ""), p0 = +u.pitch || 1; if (!u.__vcp) { u.__vcp = 1; u.pitch = Math.min(1.25, p0 * (/[!¡]/.test(tx) ? 1.12 : /[?¿]/.test(tx) ? 1.07 : 1.05)); } } catch (x) {}
          // v247: a sentence's own start always takes the mouth (unless it already has it)
          u.onstart = function (ev) { try { AV.stN = (AV.stN || 0) + 1; if (u.__vd) u.__vd.start = performance.now(); if (!(AV.cur && AV.cur.u === u)) { u.__vcs = 1; avBegin(u); } else if (u.__vd && AV.cur.noStart) u.__vd.lead = Math.round(performance.now() - AV.cur.t0); /* v380: how long before «start» the mouth began on the sound signal */ } catch (x) {} if (o.s) return o.s.call(this, ev); };
          u.onboundary = function (ev) { try { const d = u.__vd; if (d) { const tt = performance.now() - (d.start || d.tq); d.words++; if (d.w1 == null) d.w1 = tt; d.wN = tt; } if (!ev || ev.name === "word" || ev.name == null) avWord(u, ev ? ev.charIndex : 0); } catch (x) {} if (o.b) return o.b.call(this, ev); };
          u.onend = function (ev) { try { if (u.__vd && !u.__vd.cut) { AV.lastNs = !u.__vd.start; if (!u.__vd.start) AV.nsN = (AV.nsN || 0) + 1; } } catch (x) {} /* v382: a sentence that played without «start» */ try { avUnq(u); AV.lastEndP = performance.now(); if (u.__vd) { const d = u.__vd; d.end = performance.now(); try { avEnvLearn(u, d); } catch (x) {} window.__vlog("speak", "#" + d.n + " " + d.len + " chars · start " + (d.start != null ? "+" + Math.round(d.start - d.tq) + " ms" : "NONE") + " · " + (d.start != null ? ((d.end - d.start) / 1000).toFixed(1) + " s" : "?") + " · word events " + d.words + " · sound yes " + d.natYes + "/" + (d.natYes + d.natNo) + (d.silent ? " · LIPS STILL " + Math.round(d.silent) + " ms" : " · lips ok") + (d.how ? " · " + d.how : "") + (d.env ? " · mouth by the voice's loudness (" + d.env + "% of frames" + (d.envLat != null ? ", audio " + d.envLat + " ms after «start»" : "") + ")" : "") + (d.spF ? " · vowels heard " + Math.min(100, Math.round(d.spF * 100 / Math.max(1, d.envT || d.spF))) + "%" : "") + (d.lead != null ? " (" + d.lead + " ms before «start»)" : "") + " · rate " + (u.rate || 1) + " · voice " + ((u.voice && u.voice.name) || u.lang || "?") + " · «" + String(u.text || "").slice(0, 50) + "»"); } if (AV.pend === u) AV.pend = null; avDone(u); } catch (x) {} if (o.e) return o.e.call(this, ev); };
          u.onerror = function (ev) {
            // v251 (S24 log: the first greeting failed with «synthesis-failed» and the call went silent): try once more
            if (ev && ev.error === "synthesis-failed") AV.synthFail = Date.now(); // vcSay says the line again
            try { avUnq(u); if (u.__vd) { u.__vd.end = performance.now(); u.__vd.how = "error:" + (ev && ev.error || ""); window.__vlog("speak", "#" + u.__vd.n + " stopped: " + (ev && ev.error || "error") + " · «" + String(u.text || "").slice(0, 50) + "»"); } if (AV.pend === u) AV.pend = null; avDone(u); } catch (x) {} if (o.r) return o.r.call(this, ev); }; }
        const r = sp(u);
        // queued after the engine took it: an engine that clears its queue inside speak() must not drop this sentence
        if (u && u.__vcQ && !u.__vcQd && !u.__vcEnd) { u.__vcQd = 1; (AV.pendQ = AV.pendQ || []).push(u); }
        return r;
      };
      ss.cancel = function () { if (VC.on) avStopAll(); return ca(); };
    } catch (e) {}
  }
  hookSpeech();

  /* ---------- the scene (v229): Profe as a lit, Pixar-style character in a warm café (original art, drawn in code) ----------
     The character follows the learner's chosen Profe look (skin, hair style, beard, glasses, clothes). Everything that moves
     has a class: vc-head (head sway, pivot at the neck), vc-body (breathing), vc-lid (eyelids), vc-iris (gaze), vc-brow,
     vc-mouth / vc-teeth / vc-tongue (speech). The background is out of focus like a camera's depth of field. */
  const vcShade = (hex, f) => { const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f)))); return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join(""); };
  const VC_EYE = [[150, 408], [250, 408]];
  function vcScene() {
    if (window.__vcFailFace) throw new Error("test: no face");
    const keys = Object.keys(PV_PORTRAITS); const k0 = pvFaceKey() /* v446: the face that fits the voice */, o = PV_PORTRAITS[k0] || PV_PORTRAITS["p:luis"] || PV_PORTRAITS[keys[0]]; /* v275: no picture chosen = Luis, so the face matches «el Profe»'s man's voice */
    const sk = o.skin, skL = vcShade(sk, 1.22), skD = vcShade(sk, 0.72), skDD = vcShade(sk, 0.56), hr = o.hair, hrL = vcShade(hr, 1.9), hrD = vcShade(hr, 0.7), sh = o.shirt, shL = vcShade(sh, 1.3), shD = vcShade(sh, 0.62);
    const es = (typeof S !== "undefined" && S.region === "es");
    const B = [];
    // --- the café, out of focus
    B.push('<defs>' +
      '<filter id="vcBlur" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5"/></filter><filter id="vcBlur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter><filter id="vcSoft"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="vcSoft6" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>' +
      '<linearGradient id="vcWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3020"/><stop offset=".55" stop-color="#2e1d12"/><stop offset="1" stop-color="#1a110a"/></linearGradient>' +
      '<radialGradient id="vcGlow" cx="76%" cy="17%" r="62%"><stop offset="0" stop-color="#ffcf8a" stop-opacity=".95"/><stop offset=".35" stop-color="#e8954a" stop-opacity=".45"/><stop offset="1" stop-color="#e8954a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="vcBrass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5a2b"/><stop offset=".5" stop-color="#e2b46e"/><stop offset="1" stop-color="#7a4c22"/></linearGradient>' +
      '<radialGradient id="vcVig" cx="50%" cy="45%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>' +
      '<radialGradient id="vcSkin" cx="60%" cy="34%" r="72%"><stop offset="0" stop-color="' + skL + '"/><stop offset=".5" stop-color="' + sk + '"/><stop offset=".86" stop-color="' + skD + '"/><stop offset="1" stop-color="' + skDD + '"/></radialGradient>' +
      '<linearGradient id="vcSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + skDD + '" stop-opacity=".55"/><stop offset=".35" stop-color="' + skDD + '" stop-opacity="0"/><stop offset=".8" stop-color="#ffd9a8" stop-opacity="0"/><stop offset="1" stop-color="#ffd9a8" stop-opacity=".22"/></linearGradient>' +
      '<linearGradient id="vcNeck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + skDD + '"/><stop offset=".45" stop-color="' + skD + '"/><stop offset="1" stop-color="' + sk + '"/></linearGradient>' +
      '<linearGradient id="vcShirt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + shD + '"/><stop offset=".55" stop-color="' + sh + '"/><stop offset="1" stop-color="' + shL + '"/></linearGradient>' +
      '<radialGradient id="vcHair" cx="62%" cy="25%" r="80%"><stop offset="0" stop-color="' + hrL + '"/><stop offset=".45" stop-color="' + hr + '"/><stop offset="1" stop-color="' + hrD + '"/></radialGradient>' +
      '<radialGradient id="vcIris" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#a8703e"/><stop offset=".6" stop-color="#5a3216"/><stop offset="1" stop-color="#26140a"/></radialGradient>' +
      '<radialGradient id="vcSclera" cx="50%" cy="40%" r="60%"><stop offset=".6" stop-color="#fffaf3"/><stop offset="1" stop-color="#e8dccd"/></radialGradient>' +
      VC_EYE.map(([x, y], n) => '<clipPath id="vcEye' + n + '"><ellipse cx="' + x + '" cy="' + y + '" rx="31" ry="27"/></clipPath>').join("") +
      '<clipPath id="vcMouthClip"><path class="vc-mclip" d=""/></clipPath></defs>');
    B.push('<g class="vc-bg" filter="url(#vcBlur)"><rect x="-20" y="-20" width="440" height="900" fill="url(#vcWall)"/>' +
      // shelves with books and jars (left), a screen and a plant
      '<g opacity=".85"><rect x="-20" y="290" width="150" height="10" fill="#6b4428"/><rect x="-20" y="420" width="150" height="10" fill="#6b4428"/>' +
      [[0, 238, 14, 52, "#8c3b2e"], [16, 246, 12, 44, "#c9a24d"], [30, 236, 16, 54, "#3f5f7a"], [48, 250, 11, 40, "#7a8f4a"], [70, 256, 26, 34, "#d9c7a6"], [100, 248, 14, 42, "#a4472f"], [4, 372, 30, 48, "#c2a27a"], [40, 380, 12, 40, "#5b4a8a"], [54, 366, 14, 54, "#2f6f5a"], [72, 376, 13, 44, "#b65f3c"], [92, 384, 24, 36, "#e0d2b8"]].map(([x, y, w, h, c]) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="' + c + '"/>').join("") + "</g>" +
      '<rect x="262" y="520" width="170" height="130" rx="6" fill="#1f2b33" opacity=".75"/><g stroke="#5c8aa0" stroke-width="2" opacity=".35">' + [540, 556, 572, 588, 604, 620].map((y, n) => '<path d="M276 ' + y + 'h' + (60 + (n * 37) % 70) + '"/>').join("") + "</g>" +
      '<g fill="#2f5a36" opacity=".9"><ellipse cx="18" cy="640" rx="34" ry="12" transform="rotate(-35 18 640)"/><ellipse cx="44" cy="610" rx="30" ry="10" transform="rotate(-70 44 610)"/><ellipse cx="6" cy="690" rx="38" ry="12" transform="rotate(-15 6 690)"/><ellipse cx="60" cy="660" rx="28" ry="9" transform="rotate(-50 60 660)"/></g>' +
      '<rect x="-20" y="-20" width="440" height="900" fill="url(#vcGlow)"/>' +
      // the pendant lamp
      '<path d="M300 -20V88" stroke="#2a1a10" stroke-width="3"/><path d="M246 92h108l26 52H220z" fill="url(#vcBrass)"/><ellipse cx="300" cy="144" rx="80" ry="10" fill="#ffe2a8" opacity=".9"/><circle cx="300" cy="150" r="16" fill="#fff6dc"/>' +
      "</g>" +
      // bokeh lights, softer still
      '<g filter="url(#vcBlur2)">' + [[60, 120, 16, "#ffd08a", 0.55], [120, 70, 10, "#ffb35c", 0.5], [360, 260, 20, "#ffd9a0", 0.4], [30, 470, 14, "#ffc070", 0.35], [380, 470, 12, "#ffe0b0", 0.4], [330, 360, 9, "#fff0d0", 0.5], [90, 330, 8, "#ffcc80", 0.45], [210, 120, 12, "#ffd9a0", 0.35], [370, 600, 16, "#ffb35c", 0.3]].map(([x, y, r, c, a]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '" opacity="' + a + '"/>').join("") + "</g>" +
      // bunting: Spain's colours, or Latin American papel picado
      '<g filter="url(#vcSoft)" opacity=".8" transform="translate(0 78)"><path d="M-10 36Q200 92 410 40" stroke="#3a2618" stroke-width="2" fill="none"/>' +
      Array.from({ length: 9 }, (_, n) => { const x = 8 + n * 47, y = 36 + Math.sin((n + 0.5) / 9 * Math.PI) * 27; const ac = typeof S !== "undefined" ? S.accent : "", tri = es || ac === "es-PA" || ac === "es-CO";
        const c = es ? ["#c60b1e", "#ffc400"][n % 2] : ac === "es-PA" ? ["#da121a", "#ffffff", "#072357"][n % 3] : ac === "es-CO" ? ["#fcd116", "#003893", "#ce1126"][n % 3] : ["#ff4d8d", "#2bb3e8", "#ffcf3a", "#38c172", "#ff8a3d", "#9b6bff"][n % 6];
        return tri ? '<path d="M' + x + " " + y + "h34l-17 34z" + '" fill="' + c + '"/>' : '<path d="M' + x + " " + (y - 2) + "h34v30l-5-5-6 5-6-5-6 5-6-5-5 5z" + '" fill="' + c + '" opacity=".92"/><circle cx="' + (x + 17) + '" cy="' + (y + 12) + '" r="5" fill="#2e1d12" opacity=".25"/>'; }).join("") + "</g>");
    B.push('<rect x="-20" y="-20" width="440" height="900" fill="#140c06" opacity=".26"/>');
    // --- Profe
    const C = [];
    C.push('<g class="vc-body"><path d="M-60 1120L-40 780C-10 680 84 618 200 608C316 618 410 680 440 780L460 1120Z" fill="url(#vcShirt)"/>' +
      '<path d="M140 604Q200 660 260 604Q200 638 140 604Z" fill="' + shD + '"/><path d="M144 608Q200 654 256 608" stroke="' + shL + '" stroke-width="3" fill="none" opacity=".35"/>' +
      '<g stroke="' + shD + '" stroke-width="2" opacity=".18">' + [60, 90, 120, 280, 310, 340].map((x) => '<path d="M' + x + " " + (x < 200 ? 880 - (200 - x) * 0.2 : 880 - (x - 200) * 0.2) + "L" + (x + (x < 200 ? 26 : -26)) + " " + (720 + Math.abs(200 - x) * 0.3) + '"/>').join("") + "</g>" +
      '<path d="M40 790C70 732 110 700 150 686M360 790C330 732 290 700 250 686" stroke="' + shD + '" stroke-width="6" fill="none" opacity=".3" stroke-linecap="round"/></g>');
    C.push('<g class="vc-head">');
    C.push('<path d="M150 530C150 568 146 596 136 614C176 636 224 636 264 614C254 596 250 568 250 530Z" fill="url(#vcNeck)"/>' +
      '<ellipse cx="200" cy="566" rx="58" ry="22" fill="' + skDD + '" opacity=".75" filter="url(#vcSoft6)"/>');
    const st = o.style;
    if (st === "long" || st === "bob" || st === "curly") C.push(st === "long" ? '<path d="M70 350C52 470 50 580 64 664C112 680 138 640 146 570L134 372ZM330 350C348 470 350 580 336 664C288 680 262 640 254 570L266 372Z" fill="url(#vcHair)"/>'
      : st === "bob" ? '<path d="M64 372C54 452 58 518 84 560C120 572 136 540 140 508L130 372ZM336 372C346 452 342 518 316 560C280 572 264 540 260 508L270 372Z" fill="url(#vcHair)"/>'
      : [[78, 396, 34], [70, 452, 32], [84, 506, 28], [322, 396, 34], [330, 452, 32], [316, 506, 28]].map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#vcHair)"/>').join(""));
    C.push([76, 324].map((x) => '<ellipse cx="' + x + '" cy="428" rx="19" ry="30" fill="' + skD + '"/><ellipse cx="' + (x + (x < 200 ? 4 : -4)) + '" cy="430" rx="8" ry="16" fill="' + skDD + '" opacity=".6"/>').join(""));
    C.push('<path class="vc-face-shape" d="M200 252C298 252 334 332 330 414C327 486 300 544 254 560Q200 578 146 560C100 544 73 486 70 414C66 332 102 252 200 252Z" fill="url(#vcSkin)"/>' +
      '<path d="M200 252C298 252 334 332 330 414C327 486 300 544 254 560Q200 578 146 560C100 544 73 486 70 414C66 332 102 252 200 252Z" fill="url(#vcSide)"/>' +
      '<path d="M318 360C330 410 326 470 300 516" stroke="#ffe0b0" stroke-width="6" fill="none" opacity=".28" stroke-linecap="round" filter="url(#vcSoft)"/>' +
      '<path d="M88 470C104 520 140 548 176 556M312 470C296 520 260 548 224 556" stroke="' + skDD + '" stroke-width="10" fill="none" opacity=".22" stroke-linecap="round" filter="url(#vcSoft6)"/><ellipse cx="200" cy="548" rx="26" ry="10" fill="#fff" opacity=".1" filter="url(#vcSoft)"/>' +
      '<ellipse cx="200" cy="292" rx="110" ry="30" fill="' + skDD + '" opacity=".28" filter="url(#vcSoft6)"/><ellipse cx="262" cy="440" rx="30" ry="22" fill="#fff" opacity=".07" filter="url(#vcSoft6)"/>' +
      '<ellipse cx="132" cy="474" rx="30" ry="17" fill="#e2665a" opacity=".07" filter="url(#vcSoft6)"/><ellipse cx="268" cy="474" rx="30" ry="17" fill="#e2665a" opacity=".07" filter="url(#vcSoft6)"/>' +
      '<ellipse cx="226" cy="318" rx="34" ry="16" fill="#fff" opacity=".1" filter="url(#vcSoft6)"/>');
    // eyes: sclera, iris (moves), eyelid (blinks), lashes; then brows
    VC_EYE.forEach(([x, y], n) => C.push('<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="36" ry="31" fill="' + skDD + '" opacity=".2" filter="url(#vcSoft)"/>' +
      '<path d="M' + (x - 30) + " " + (y - 30) + "Q" + x + " " + (y - 44) + " " + (x + 30) + " " + (y - 30) + '" stroke="' + skDD + '" stroke-width="2.2" fill="none" opacity=".4" stroke-linecap="round"/>' +
      '<g clip-path="url(#vcEye' + n + ')"><ellipse cx="' + x + '" cy="' + y + '" rx="31" ry="27" fill="url(#vcSclera)"/>' +
      '<g class="vc-iris"><circle cx="' + x + '" cy="' + (y + 1) + '" r="17.5" fill="url(#vcIris)"/><circle cx="' + x + '" cy="' + (y + 1) + '" r="8.4" fill="#120a06"/><circle cx="' + (x + 6) + '" cy="' + (y - 6) + '" r="5" fill="#fff" opacity=".95"/><circle cx="' + (x - 6) + '" cy="' + (y + 7) + '" r="2" fill="#fff" opacity=".6"/></g>' +
      '<path class="vc-lid" data-x="' + x + '" data-y="' + y + '" d="" fill="' + skD + '"/></g>' +
      '<path class="vc-lash" data-x="' + x + '" data-y="' + y + '" d="" stroke="#22150e" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
      '<path d="M' + (x - 24) + " " + (y + 25) + "Q" + x + " " + (y + 32) + " " + (x + 24) + " " + (y + 25) + '" stroke="' + skDD + '" stroke-width="1.6" fill="none" opacity=".4"/>'));
    // smiling eyes: skin crescents rise from below the eyes (opacity set by the mood)
    C.push('<g class="vc-cheeks" opacity="0">' + VC_EYE.map(([x, y], n) => '<path clip-path="url(#vcEye' + n + ')" d="M' + (x - 34) + " " + (y + 30) + "Q" + x + " " + (y + 12) + " " + (x + 34) + " " + (y + 30) + "V" + (y + 40) + "H" + (x - 34) + 'Z" fill="' + skD + '"/><path d="M' + (x - 26) + " " + (y + 24) + "Q" + x + " " + (y + 12) + " " + (x + 26) + " " + (y + 24) + '" stroke="' + skDD + '" stroke-width="2" fill="none" opacity=".45" stroke-linecap="round"/>').join("") + "</g>");
    C.push('<g class="vc-brows">' + VC_EYE.map(([x, y], n) => '<path d="M' + (x - 28) + " " + (y - (n ? 52 : 46)) + "Q" + x + " " + (y - 64) + " " + (x + 28) + " " + (y - (n ? 46 : 52)) + '" stroke="' + hrD + '" stroke-width="7" fill="none" stroke-linecap="round"/>').join("") + "</g>");
    // nose
    C.push('<path d="M190 412C186 430 182 444 180 452" stroke="' + skDD + '" stroke-width="3" fill="none" opacity=".22" stroke-linecap="round" filter="url(#vcSoft)"/>' +
      '<ellipse cx="200" cy="464" rx="22" ry="7" fill="' + skDD + '" opacity=".4" filter="url(#vcSoft)"/>' +
      '<path d="M178 452C178 440 188 434 200 434C212 434 222 440 222 452C222 462 212 466 200 466C188 466 178 462 178 452Z" fill="' + sk + '"/>' +
      '<ellipse cx="190" cy="459" rx="5" ry="2.4" fill="' + skDD + '" opacity=".22"/><ellipse cx="210" cy="459" rx="5" ry="2.4" fill="' + skDD + '" opacity=".22"/><path d="M200 414V440" stroke="#fff" stroke-width="5" opacity=".1" stroke-linecap="round" filter="url(#vcSoft)"/><ellipse cx="206" cy="444" rx="7" ry="5" fill="#fff" opacity=".28" filter="url(#vcSoft)"/>');
    // mouth: the opening, teeth and tongue (clipped to the opening), lips over it
    C.push('<g class="vc-mouthg"><path class="vc-mouth-in" d="" fill="#4a1a1a"/><g clip-path="url(#vcMouthClip)"><path class="vc-teeth" d="" fill="#fbf8f2"/><ellipse class="vc-tongue" cx="200" cy="520" rx="0" ry="0" fill="#c24f58"/></g>' +
      '<path class="vc-mouth" d="" fill="none" stroke="' + o.lips + '" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/><ellipse class="vc-lip2" cx="200" cy="514" rx="12" ry="3" fill="#fff" opacity=".16"/></g>' +
      '<path d="M190 540Q200 546 210 540" stroke="' + skDD + '" stroke-width="2" fill="none" opacity=".35"/>');
    if (o.beard) C.push('<path d="M86 446C92 532 140 572 200 576C260 572 308 532 314 446C302 504 266 538 232 544C222 532 210 528 200 528C190 528 178 532 168 544C134 538 98 504 86 446Z" fill="' + hr + '" opacity=".62" filter="url(#vcSoft)"/>' +
      '<path d="M166 492C178 482 192 483 200 488C208 483 222 482 234 492C222 489 210 491 200 494C190 491 178 489 166 492Z" fill="' + hr + '" opacity=".8"/>');
    // hair, in front
    const front = {
      short: '<path d="M72 392C58 276 118 206 204 206C292 206 346 276 328 392C320 336 298 302 266 290C228 312 168 312 130 290C102 306 82 342 72 392Z" fill="url(#vcHair)"/><path d="M128 246C168 222 244 220 290 250M110 286C150 262 230 258 300 290" stroke="' + hrL + '" stroke-width="3" fill="none" opacity=".3" stroke-linecap="round"/>',
      long: '<path d="M68 410C56 290 118 214 202 214C288 214 346 290 332 410C322 334 292 296 252 282C218 302 154 308 114 298C92 320 76 360 68 410Z" fill="url(#vcHair)"/><path d="M130 250C170 228 240 228 288 254" stroke="' + hrL + '" stroke-width="3" fill="none" opacity=".3"/>',
      bob: '<path d="M64 420C52 296 118 212 202 212C288 212 350 296 336 420C326 342 296 298 262 286C222 304 158 306 120 292C94 318 74 362 64 420Z" fill="url(#vcHair)"/>',
      curly: [[104, 300, 36], [142, 258, 38], [196, 240, 40], [250, 256, 38], [292, 296, 36], [84, 352, 28], [316, 350, 28], [170, 276, 28], [226, 276, 28]].map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#vcHair)"/>').join(""),
      side: '<path d="M72 392C62 282 124 214 208 214C292 216 342 282 328 380C308 322 266 290 212 286C176 300 136 322 104 334C88 350 78 368 72 392Z" fill="url(#vcHair)"/><path d="M120 300C166 266 240 258 298 284" stroke="' + hrL + '" stroke-width="4" fill="none" opacity=".35"/>',
      buzz: '<path d="M78 366C74 284 128 236 200 236C272 236 326 284 322 366C308 316 266 288 200 288C134 288 92 316 78 366Z" fill="' + hr + '" opacity=".85"/>',
    }[st] || "";
    C.push(front + '<path d="M120 270C160 238 244 236 286 268" stroke="' + hrL + '" stroke-width="3" fill="none" opacity=".25"/>');
    if (o.glasses) C.push('<g fill="#fff" fill-opacity=".06" stroke="#2a221d" stroke-width="4">' + VC_EYE.map(([x, y]) => '<rect x="' + (x - 44) + '" y="' + (y - 36) + '" width="88" height="68" rx="26"/>').join("") + '</g><path d="M194 402Q200 394 206 402M106 398L76 392M294 398L324 392" stroke="#2a221d" stroke-width="4" fill="none"/>' +
      '<path d="M120 380L136 368M216 380L232 368" stroke="#fff" stroke-width="5" opacity=".18" stroke-linecap="round"/>');
    C.push("</g>");
    // v240 thinking gesture: a hand resting under the chin (to the side, below the mouth), shown only while an answer is
    // really being prepared and the wait is noticeable; hidden with reduced motion
    // v245 thinking pose: a hand resting on the chin on the side Profe is looking to — thumb under the chin, curled fingers in
    // front of it, index finger along the jaw, sleeve and wrist below. Drawn for the viewer's right; mirrored (.vc-hand-m)
    // when he looks to the left. It moves with the head (vcAnimate) and comes in only while an answer is really being prepared.
    C.push('<g class="vc-hand" opacity="0"><g class="vc-hand-m">' +
      '<ellipse cx="282" cy="560" rx="30" ry="12" fill="#000" opacity=".07" filter="url(#vcSoft)"/>' +
      '<path d="M322 900L398 900L360 700C354 670 326 652 300 656L270 668C272 724 292 806 322 900Z" fill="' + sh + '"/>' +
      '<path d="M270 668C276 700 290 760 302 820" stroke="' + shD + '" stroke-width="5" fill="none" opacity=".35" stroke-linecap="round"/>' +
      '<path d="M276 664C278 646 292 634 312 634C330 636 344 648 346 668L340 690C322 700 296 698 280 688Z" fill="url(#vcSkin)"/>' +
      '<path d="M258 604C254 574 272 552 300 550C328 548 346 570 346 600C346 634 326 664 296 668C272 670 262 636 258 604Z" fill="url(#vcSkin)"/>' +
      '<path d="M266 612C278 630 300 640 326 632" stroke="' + skDD + '" stroke-width="2.2" fill="none" opacity=".35" stroke-linecap="round"/>' +
      '<path d="M266 584C256 578 244 574 234 574" stroke="url(#vcSkin)" stroke-width="14" stroke-linecap="round" fill="none"/>' +
      '<path d="M262 590C252 585 242 582 234 582" stroke="' + skDD + '" stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".3"/>' +
      [[236, 566], [240, 584], [246, 602]].map(([x, y]) => '<rect x="' + x + '" y="' + y + '" width="56" height="19" rx="9.5" fill="url(#vcSkin)" stroke="' + skDD + '" stroke-opacity=".28" stroke-width="1.4"/>').join("") +
      '<path d="M246 575C250 573 254 573 258 575M250 593C254 591 258 591 262 593M256 611C260 609 264 609 268 611" stroke="' + skDD + '" stroke-width="1.4" fill="none" opacity=".35" stroke-linecap="round"/>' +
      '<path d="M306 600C302 580 304 560 308 540C312 524 316 512 318 500" stroke="url(#vcSkin)" stroke-width="18" stroke-linecap="round" fill="none"/>' +
      '<path d="M316 600C312 580 314 562 317 544C320 528 324 516 326 506" stroke="' + skDD + '" stroke-width="1.4" fill="none" opacity=".28"/>' +
      '<path d="M316 500Q320 492 324 500" stroke="#fff" stroke-width="3" opacity=".35" fill="none" stroke-linecap="round"/>' +
      '<path d="M304 548C308 546 312 546 314 549M310 528C313 526 317 526 319 529" stroke="' + skDD + '" stroke-width="1.3" fill="none" opacity=".35" stroke-linecap="round"/>' +
      '</g></g>');
    return '<svg class="vc-scene vc-svg" viewBox="0 0 400 860" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(pName()) + ', AI tutor">' + B.join("") + '<g class="vc-char" transform="translate(200 300) scale(.82) translate(-200 -300)">' + C.join("") + "</g>" + '<rect width="400" height="860" fill="url(#vcVig)" pointer-events="none"/></svg>';
  }
  const vcFace = vcScene;
  let VC_RAF = 0, VC_BLINK = 0, VC_BLINKT = 0, VC_BLINKF = -1, VC_GAZE = { x: 0, y: 0, tx: 0, ty: 0, t: 0 };
  /* ---------- v381: Profe as a real person — the learner's chosen photo on a 3D face mesh (WebGL) ----------
     Each photo carries 478 face points with depth (MediaPipe Face Mesh, found once, offline: tools/vcphoto/build.py) and a
     triangle mesh over the whole picture. Every frame the mesh is bent from the SAME signals that drove the drawn face —
     mouth shape and timing (AV.m), smile (AV.sm), brows (AV.bw), blinks, gaze (VC_GAZE), head tilt/nod/thinking turn — so
     lip-sync, moods, nods, listening and the thinking pose carry over unchanged. Inside the lips is a hole: the mouth's
     inside (teeth, dark, tongue) is drawn under it when he opens it. The drawn face stays underneath as the fallback
     (no WebGL, a lost context, any error, or Call settings › «Profe's look: Drawn»). No network, no paid service. */
  const PH = { on: false, ok: false, ms: 0, n: 0, err: "" };
  const PH_UPI = [191, 80, 81, 82, 13, 312, 311, 310, 415], PH_LOI = [324, 318, 402, 317, 14, 87, 178, 88, 95];
  const PH_LIPI = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95];
  const PH_LIPO = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146];
  // eyes: [upper lid (outer→inner), lower lid (same order), crease above the lid, iris ring + centre, corners]
  const PH_EYES = [[[246, 161, 160, 159, 158, 157, 173], [7, 163, 144, 145, 153, 154, 155], [247, 30, 29, 27, 28, 56, 190], [468, 469, 470, 471, 472], [33, 133]],
                   [[466, 388, 387, 386, 385, 384, 398], [249, 390, 373, 374, 380, 381, 382], [467, 260, 259, 257, 258, 286, 414], [473, 474, 475, 476, 477], [263, 362]]];
  const PH_BROWS = [[70, 63, 105, 66, 107, 46, 53, 52, 65, 55], [300, 293, 334, 296, 336, 276, 283, 282, 295, 285]];
  const phWanted = () => { try { return !!window.PV_PHOTO && vcP("look", "photo") !== "drawn" && !window.__noPhoto; } catch (e) { return false; } };
  const phKey = () => { const k = pvFaceKey(); return window.PV_PHOTO && window.PV_PHOTO[k] ? k : "p:luis"; };
  // v446: the phone's voice changed to another person's during a call → the face on screen changes too
  window.__vcFace = () => { const root = document.getElementById("vcall"), f = root && !root.hidden && root.querySelector(".vc-face"); if (!f || VC.audioOnly) return; const tmp = document.createElement("div"); try { tmp.innerHTML = vcxHTML(); } catch (e) { return; } const nf = tmp.querySelector(".vc-face"); if (!nf) return; f.replaceWith(nf); try { phOpen(root); } catch (e) { phOff("face change: " + (e && e.message || e)); } try { vcSet(VC.st); } catch (e) {} };
  function phOff(why) {
    PH.on = false; PH.ok = false; const root = document.getElementById("vcall"); if (root) root.classList.remove("vc-photo");
    /* v408 (Tab S9 FE 11 Dec 10:17: the page was closed by Android for memory as the 4th call in five minutes opened): every call made a
       new graphics context and only dropped the old one, which kept its two 1024-px textures until the browser got round to it. Free them now. */
    if (PH.gl) { const gl = PH.gl; try { ["tImg", "tBg"].forEach((k) => { if (PH[k]) gl.deleteTexture(PH[k]); PH[k] = null; }); const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } catch (e) {} }
    if (PH.cv) { try { PH.cv.width = 1; PH.cv.height = 1; PH.cv.remove(); } catch (e) {} } PH.cv = null; PH.gl = null;
    if (why) { PH.err = why; try { window.__vlog("call", "photo face off: " + why + " (drawn face shown)"); } catch (e) {} }
  }
  function phShader(gl, vs, fs) {
    const mk = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p;
  }
  function phOpen(root) {
    phOff();
    if (!phWanted() || !root) return false;
    const key = phKey(), D = window.PV_PHOTO[key], face = root.querySelector(".vc-face"); if (!D || !face) return false;
    const cv = document.createElement("canvas"); cv.className = "vc-phcv"; cv.setAttribute("aria-hidden", "true");
    let gl = null; try { gl = cv.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: "low-power" }); } catch (e) {}
    if (!gl) { phOff("no WebGL on this device"); return false; }
    face.appendChild(cv); PH.cv = cv; PH.gl = gl; PH.key = key; PH.D = D; PH.gen = (PH.gen || 0) + 1; const gen = PH.gen;
    cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (PH.cv === cv) phOff("graphics context lost"); }, false);
    try { phSetup(gl, D); } catch (e) { phOff("setup: " + (e && e.message || e)); return false; }
    // the textures: the photo and its blurred copy; the drawn face stays until both are ready
    let left = 2; const tex = (src, k) => { const im = new Image(); im.onload = () => { if (gen !== PH.gen || !PH.gl) return; try { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); PH[k] = t;
        if (--left === 0) { PH.on = true; PH.ok = true; root.classList.add("vc-photo"); try { window.__vlog("call", "Profe's face: photo " + key.slice(2) + " (WebGL mesh, " + D.n + " points)"); } catch (e) {} } } catch (e) { phOff("texture: " + (e && e.message || e)); } };
      im.onerror = () => phOff("photo didn't load"); im.src = src; };
    tex(D.img, "tImg"); tex(D.bg, "tBg");
    return true;
  }
  function phSetup(gl, D) {
    const n = D.n, R = new Float32Array(D.v), Z = D.z, W = D.w;
    const P = (i) => [R[2 * i], R[2 * i + 1]];
    const F = P(152)[1] - P(10)[1], mc = [(P(13)[0] + P(14)[0]) / 2, (P(13)[1] + P(14)[1]) / 2], chinY = P(152)[1];
    const cx = (P(234)[0] + P(454)[0]) / 2;
    const g = (i, c, r) => { const dx = R[2 * i] - c[0], dy = R[2 * i + 1] - c[1]; return Math.exp(-(dx * dx + dy * dy) / (2 * r * r)); };
    const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const A = (len) => new Float32Array(len);
    const wl = A(n), wp = A(n), wj = A(n), wu = A(n), gm = A(n), gcL = A(n), gcR = A(n), gk = A(n), wll = A(n), gbL = A(n), gbR = A(n), bk = A(n), wiL = A(n), wiR = A(n), sh = A(n);
    const cL = P(61), cR = P(291), set = (a) => new Set(a);
    const UP = set(PH_UPI), LO = set(PH_LOI), CORN = set([78, 308, 61, 291]);
    const upO = set([185, 40, 39, 37, 0, 267, 269, 270, 409]), loO = set([375, 321, 405, 314, 17, 84, 181, 91, 146]);
    const ck = [P(205), P(425)], br = PH_BROWS.map((b) => { let x = 0, y = 0; b.forEach((i) => { x += R[2 * i]; y += R[2 * i + 1]; }); return [x / b.length, y / b.length]; });
    const eyeY = (P(159)[1] + P(386)[1]) / 2;
    // the line where the lips meet (between the inner upper and inner lower lip), as a function of x
    const seamPts = [[R[2 * 78], R[2 * 78 + 1]], [R[2 * 308], R[2 * 308 + 1]]]; PH_UPI.forEach((u, k) => { const l = PH_LOI[8 - k]; seamPts.push([(R[2 * u] + R[2 * l]) / 2, (R[2 * u + 1] + R[2 * l + 1]) / 2]); }); seamPts.sort((p, q) => p[0] - q[0]);
    const seam = (x) => { if (x <= seamPts[0][0]) return seamPts[0][1]; for (let k = 1; k < seamPts.length; k++) if (x <= seamPts[k][0]) { const [x0, y0] = seamPts[k - 1], [x1, y1] = seamPts[k]; return y0 + (y1 - y0) * (x - x0) / Math.max(1e-6, x1 - x0); } return seamPts[seamPts.length - 1][1]; };
    const hw = Math.abs(cR[0] - cL[0]) / 2; let loMax = 0, upMin = 1; [375, 321, 405, 314, 17, 84, 181, 91, 146].forEach((i) => { loMax = Math.max(loMax, R[2 * i + 1]); }); [185, 40, 39, 37, 0, 267, 269, 270, 409].forEach((i) => { upMin = Math.min(upMin, R[2 * i + 1]); });
    for (let i = 0; i < n; i++) { const x = R[2 * i], y = R[2 * i + 1];
      // the jaw: one smooth field — everything just under the lip line moves down with it (the whole lower lip, chin and
      // jaw), most in the middle of the mouth, a little at the corners, fading down the neck
      const lx = Math.abs(x - mc[0]) / hw, d = y - seam(x);
      const ramp = lx < 1 ? sm(-0.0008, 0.0014, d) : sm(0, 0.07 * F, d);
      const prof = lx < 1 ? 0.18 + 0.82 * Math.pow(Math.cos(lx * Math.PI / 2), 0.7) : 0.18 + 0.42 * Math.exp(-Math.pow((lx - 1) / 1.1, 2)) * sm(0, 0.12 * F, d);
      wj[i] = ramp * prof * (y <= chinY ? 1 : Math.max(0, 1 - (y - chinY) / (0.22 * F))) * (W[i] > 0.3 || i < 478 ? 1 : 0.5);
      wl[i] = i < 478 && lx < 1 && d > -0.0005 && y <= loMax + 0.004 * F ? Math.sqrt(1 - lx * lx) : 0; // v382: the lower lip alone («f»)
      wp[i] = i < 478 && lx < 1 && d <= -0.0005 && y >= upMin - 0.004 * F ? Math.sqrt(1 - lx * lx) : 0; // the upper lip alone
      wu[i] = lx < 1.3 ? (1 - ramp) * (0.25 + 0.75 * Math.max(0, Math.cos(Math.min(1, lx) * Math.PI / 2))) * sm(-0.09 * F, -0.004, d) : 0;
      gm[i] = g(i, mc, 0.15 * F);
      gcL[i] = g(i, cL, 0.085 * F); gcR[i] = g(i, cR, 0.085 * F);
      gk[i] = g(i, ck[0], 0.11 * F) + g(i, ck[1], 0.11 * F);
      gbL[i] = g(i, br[0], 0.12 * F) * (1 - sm(eyeY - 0.03 * F, eyeY + 0.02 * F, y)); gbR[i] = g(i, br[1], 0.12 * F) * (1 - sm(eyeY - 0.03 * F, eyeY + 0.02 * F, y));
      sh[i] = (x - cx) / F; }
    // blinks: each upper-lid point closes down onto its lower-lid partner; the crease follows half way; the iris squashes into the line
    PH_EYES.forEach(([up, lo, cr, ir], e) => { const wi = e ? wiR : wiL;
      up.forEach((u, k) => { const l = lo[k], yc = R[2 * u + 1] * 0.12 + R[2 * l + 1] * 0.88; bk[l] = (R[2 * u + 1] - R[2 * l + 1]) * 0.12; bk[u] = yc + bk[l] - R[2 * u + 1]; const c = cr[k]; bk[c] = bk[u] * 0.62; wll[l] = 1; });
      const yc = R[2 * up[3] + 1] * 0.12 + R[2 * lo[3] + 1] * 0.88 + (R[2 * up[3] + 1] - R[2 * lo[3] + 1]) * 0.12; ir.forEach((i) => { bk[i] = (yc - R[2 * i + 1]) * 0.95; wi[i] = 1; }); });
    PH.eyeW = Math.hypot(R[2 * 33] - R[2 * 133], R[2 * 33 + 1] - R[2 * 133 + 1]);
    Object.assign(PH, { brc: br, n, R, Z, W, F, mc, chinY, cx, wl, wp, wj, wu, gm, gcL, gcR, gk, wll, gbL, gbR, bk, wiL, wiR, sh, out: new Float32Array(2 * n), shd: new Float32Array(n), pivot: [mc[0], chinY + 0.12 * F, 0.05] });
    // programs: the photo (mesh and the blurred backdrop) and the inside of the mouth
    PH.pImg = phShader(gl, "attribute vec2 aP; attribute vec2 aT; attribute float aS; uniform vec4 uM; varying vec2 vT; varying float vS; void main(){ vT=aT; vS=aS; gl_Position=vec4(aP.x*uM.x+uM.z, -(aP.y*uM.y+uM.w), 0.0, 1.0); }",
      "precision mediump float; uniform sampler2D uX; uniform float uF; uniform vec3 uW; varying vec2 vT; varying float vS; void main(){ vec4 c=texture2D(uX,vT); float e=min(min(vT.x,1.0-vT.x),min(vT.y,1.0-vT.y)); float a=uF>0.5?smoothstep(0.0,0.045,e):1.0;" +
      " if(uF<0.5){ float o=max(max(-vT.x,vT.x-1.0),-vT.y); c.rgb=mix(c.rgb,uW,smoothstep(0.0,0.22,o)); } gl_FragColor=vec4(c.rgb*vS,a); }");
    /* v382 (learner: «the mouths are obviously drawn — teeth need more precision»): teeth as separate teeth on an arch (narrower
       toward the corners, the way they turn back into the mouth), rounded biting edges, a dark line between teeth, the upper lip's
       shadow on them, lower teeth when the mouth is wide open, a rounded tongue and a cavity that darkens toward the corners.
       aR = [distance below the upper lip, position across the mouth −1…1, the opening's height there] — all in face units. */
    PH.pMo = phShader(gl, "attribute vec2 aP; attribute vec3 aR; uniform vec4 uM; varying float vD; varying float vX; varying float vG; void main(){ vD=aR.x; vX=aR.y; vG=aR.z; gl_Position=vec4(aP.x*uM.x+uM.z, -(aP.y*uM.y+uM.w), 0.0, 1.0); }",
      /* v383 (learner: «make teeth look more realistic»): ivory enamel, a translucent grey-blue biting edge, the gap between the two
         front teeth on the midline, wider front teeth, faint gaps, teeth falling into shadow toward the corners and under the upper
         lip, dimmer when the mouth is only a little open, and a closed mouth that shows the lips' own shadow, never a black line. */
      "precision mediump float; uniform float uTe; uniform float uLo; uniform float uOp; uniform float uFs; varying float vD; varying float vX; varying float vG; void main(){" +
      " float ax=abs(vX); float g=max(vG,0.00001); float y=clamp(vD/g,0.0,1.0);" +
      " vec3 cav=mix(vec3(0.20,0.07,0.07),vec3(0.06,0.02,0.022),smoothstep(0.05,0.85,ax)); cav*=0.62+0.38*(1.0-abs(y-0.45)*1.6);" +
      " float tr=length(vec2(vX*1.05,(1.0-y)*2.6-0.15)); float tongue=(1.0-smoothstep(0.40,0.70,tr))*smoothstep(0.42,0.82,y);" +
      " vec3 c=mix(cav,mix(vec3(0.40,0.14,0.15),vec3(0.62,0.28,0.29),smoothstep(0.7,0.1,tr)),tongue*0.7);" +
      " float an=asin(clamp(vX,-0.995,0.995)); float k=sign(an)*pow(abs(an)*1.12,1.18)*2.6; float f=fract(k)-0.5;" +
      " float wide=1.0-0.45*ax*ax; float edge=uTe*wide*(0.86+0.14*cos(f*3.14159));" +
      " float up=(1.0-smoothstep(edge*0.80,edge*1.02,vD))*step(0.00001,uTe);" +
      " float sep=(1.0-smoothstep(0.035,0.11,0.5-abs(f)))*(0.10+0.25*smoothstep(edge*0.35,edge,vD));" +
      " vec3 ivory=mix(vec3(0.94,0.90,0.81),vec3(0.86,0.80,0.68),smoothstep(edge*0.5,0.0,vD));" +
      " vec3 tooth=mix(ivory,vec3(0.74,0.75,0.78),smoothstep(edge*0.72,edge,vD)*0.32);" +
      " tooth*=(0.70+0.30*smoothstep(0.0,edge*0.55,vD))*mix(1.0,0.32,smoothstep(0.42,0.95,ax))*(0.72+0.28*uOp)*(1.0-sep);" +
      " c=mix(c,tooth,up);" +
      " float lb=1.0-uLo/g; float lt=step(0.00001,uLo)*smoothstep(lb-0.05,lb+0.03,y)*(1.0-smoothstep(0.28,0.55,ax))*(1.0-tongue*0.85); c=mix(c,vec3(0.62,0.58,0.52)*(0.8-0.3*ax),lt*0.8);" +
      " c=mix(vec3(0.33,0.15,0.14),c,smoothstep(0.004*uFs,0.016*uFs,vG));" +
      " gl_FragColor=vec4(c,1.0); }");
    const L = (pr, a) => ({ uM: gl.getUniformLocation(pr, "uM"), aP: gl.getAttribLocation(pr, "aP"), ...a });
    PH.lI = L(PH.pImg, { aT: gl.getAttribLocation(PH.pImg, "aT"), aS: gl.getAttribLocation(PH.pImg, "aS"), uX: gl.getUniformLocation(PH.pImg, "uX"), uF: gl.getUniformLocation(PH.pImg, "uF"), uW: gl.getUniformLocation(PH.pImg, "uW") });
    PH.lM = L(PH.pMo, { aR: gl.getAttribLocation(PH.pMo, "aR"), uTe: gl.getUniformLocation(PH.pMo, "uTe"), uLo: gl.getUniformLocation(PH.pMo, "uLo"), uOp: gl.getUniformLocation(PH.pMo, "uOp"), uFs: gl.getUniformLocation(PH.pMo, "uFs") });
    PH.q = Math.min(2, window.devicePixelRatio || 1); PH.q0 = PH.q; PH.fi = 0; PH.slowT = 0; PH.fastT = 0;
    PH.bP = gl.createBuffer(); PH.bT = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, PH.bT); gl.bufferData(gl.ARRAY_BUFFER, R, gl.STATIC_DRAW);
    PH.bS = gl.createBuffer(); PH.bI = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, PH.bI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(D.t), gl.STATIC_DRAW); PH.nt = D.t.length;
    PH.bQ = gl.createBuffer(); PH.bQT = gl.createBuffer();
    // mouth: a fan from the centre of the inner lip line; aR = 0 at the upper lip, 1 at the lower one
    const m = PH_LIPI.length; PH.bM = gl.createBuffer(); PH.bMR = gl.createBuffer(); const mr = new Float32Array(3 * (m + 1)), hwm = Math.abs(R[2 * 308] - R[2 * 78]) / 2 || 0.01; PH_LIPI.forEach((i, k) => { mr[3 * k + 1] = Math.max(-1, Math.min(1, (R[2 * i] - mc[0]) / hwm)); }); PH.mr = mr; const mi = []; for (let k = 0; k < m; k++) mi.push(m, k, (k + 1) % m);
    PH.bMI = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, PH.bMI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(mi), gl.STATIC_DRAW); PH.nm = mi.length; PH.mp = new Float32Array(2 * (m + 1));
    PH.place = null; PH.placeT = 0;
  }
  // where the photo sits: its face on the drawn face's place (so the layout rules — face never under the captions — still hold)
  function phPlace() {
    const cv = PH.cv, root = document.getElementById("vcall"); if (!cv || !root) return null;
    const r = cv.getBoundingClientRect(), fs = root.querySelector(".vc-face-shape"); if (!r.width || !r.height) return null;
    const dpr = PH.q || Math.min(2, window.devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const R = PH.R, P = (i) => [R[2 * i], R[2 * i + 1]]; const fh = P(152)[1] - P(10)[1];
    let fr = fs ? fs.getBoundingClientRect() : null; if (!fr || !fr.height) fr = { left: r.left + r.width * 0.25, top: r.top + r.height * 0.2, width: r.width * 0.5, height: r.height * 0.32 };
    /* v383: the round portrait — forehead to chin spans 56 % of the circle, the face's middle at 46 % of its height (shoulders show below) */
    const S = (H * 0.56) / fh, fx = PH.cx, fy = (P(10)[1] + P(152)[1]) / 2 - 0.05 * fh;
    const X0 = W / 2 - fx * S, Y0 = H * 0.46 - fy * S; void fr;
    return { W, H, S, X0, Y0, M: [2 * S / W, 2 * S / H, 2 * X0 / W - 1, 2 * Y0 / H - 1] };
  }
  /* v396: one step of a critically damped spring toward x, exact for any dt (y = (y0 + (v0 + ω·y0)·t)·e^(−ωt)) */
  window.__phSpring = (P, x, om, dt) => { const y0 = P.o - x, v0 = P.v, e = Math.exp(-om * dt), c = v0 + om * y0; P.o = x + (y0 + c * dt) * e; P.v = (v0 - om * c * dt) * e; if (!isFinite(P.o) || !isFinite(P.v)) { P.o = x; P.v = 0; } return P; };
  function phFrame(now, s) {
    if (!PH.on || !PH.gl) return;
    if (PH.ms > 8 && (PH.skip = !PH.skip) && !PH.hold) return; // v381: drawing is expensive on this phone: draw every other frame (the lip timing still runs every frame)
    /* v384 (Tab S9 FE log 21:32:16: frames every 305 ms while the phone's AI was writing the answer): while Profe is thinking the face
       barely moves, so it is drawn at most 8 times a second and the processor is left to the AI */
    if (!PH.hold && VC.st === "thinking" && now - (PH.thinkDraw || 0) < 125) return; PH.thinkDraw = now;
    const t0 = performance.now();
    // a slow phone: frames further apart than ~45 ms for 1.5 s → a lighter canvas (down to 0.6× the screen's pixels)
    /* v397 (Tab S9 FE log 9 Dec 22:41–23:05: «lighter canvas … frames every 13828 ms»): frames slowed on purpose while Profe thinks
       (8 a second) and the gap after the app was in the background were taken as a slow phone, so the face went down to 0.6× its
       pixels for good and looked soft when he spoke. Only frames while he speaks or listens count, gaps over 1 s are ignored, and
       the canvas goes back up once frames are quick again for 4 s. */
    const thinkT = !PH.hold && VC.st === "thinking";
    if (PH.lastNow && !thinkT) { const dt = now - PH.lastNow; if (dt < 1000) { PH.fi = PH.fi ? PH.fi * 0.9 + dt * 0.1 : dt; if (PH.fi > 45 && PH.q > 0.6 && now > (PH.noQ || 0)) { PH.fastT = 0; if (!PH.slowT) PH.slowT = now; else if (now - PH.slowT > 1500) { if (PH.q1 && PH.fi > PH.fi1 * 0.9) { PH.q = PH.q0 || 1; PH.q1 = 0; PH.noQ = now + 60000; PH.slowT = 0; PH.place = null; try { window.__vlog("call", "photo face: a lighter canvas didn't make frames faster (the phone paces them): full sharpness kept"); } catch (e) {} } else { PH.fi1 = PH.fi; PH.q1 = 1; PH.q = Math.max(0.6, PH.q * 0.75); PH.slowT = 0; PH.place = null; try { window.__vlog("call", "photo face: lighter canvas (" + PH.q.toFixed(2) + "×) — frames every " + Math.round(PH.fi) + " ms"); } catch (e) {} } } }
      else { PH.slowT = 0; if (PH.fi < 30 && PH.q < (PH.q0 || 1)) { if (!PH.fastT) PH.fastT = now; else if (now - PH.fastT > 4000) { PH.q = Math.min(PH.q0 || 1, PH.q / 0.75); PH.fastT = 0; PH.place = null; try { window.__vlog("call", "photo face: canvas back up (" + PH.q.toFixed(2) + "×)"); } catch (e) {} } } else PH.fastT = 0; } } }
    PH.lastNow = thinkT ? 0 : now;
    try {
      if (!PH.place || now - PH.placeT > 500) { PH.place = phPlace(); PH.placeT = now; } const pl = PH.place; if (!pl) return;
      const gl = PH.gl, n = PH.n, R = PH.R, Z = PH.Z, W = PH.W, F = PH.F, out = PH.out, shd = PH.shd, mc = PH.mc;
      /* v383 (learner: «improve the motion of the mouth»): the jaw follows the lip-sync through a critically damped spring (opens in
         ~60 ms, closes a little slower, no snapping or chatter between syllables); width eases the same way */
      const o0 = Math.max(0, Math.min(1.2, s.h / 5.2)), SP = PH.sp || (PH.sp = { o: o0, v: 0, w: s.w, t: now }), sdt = Math.min(0.3, Math.max(0.001, (now - SP.t) / 1000)); SP.t = now;
      /* v396 (S24 screen recordings 9 Dec: the mouth flashed wide open and shut 3–6 times a second while Profe was thinking, and jerked
         now and then while he spoke): the spring was stepped with a plain Euler step, which is unstable once a frame is longer than
         1/ω (≈ 38 ms) — exactly when the phone's AI is busy (frames every 100–300 ms). Now the exact solution of a critically damped
         spring: stable for any frame length, never overshoots past the target. */
      if (PH.hold) { SP.o = o0; SP.v = 0; SP.w = s.w; } else { window.__phSpring(SP, o0, Math.min(o0 > SP.o ? 26 : 20, 3 / sdt) /* frames far apart: follow the phrase, not every syllable */, sdt); SP.o = Math.max(0, SP.o); SP.w += (s.w - SP.w) * (1 - Math.exp(-sdt / 0.07)); }
      const open = Math.max(0, Math.min(1.2, SP.o)), wid = SP.w - 5.2, sm0 = s.sm, br = s.br, bl = Math.max(0, Math.min(1, s.blink));
      const kn = s.kn || 0, asy = s.asy || 0, kdL = PH.brc ? Math.sign(PH.mc[0] - PH.brc[0][0]) : 1, kdR = PH.brc ? Math.sign(PH.mc[0] - PH.brc[1][0]) : -1;
      // v382: four mouth shapes eased in and out — «f» (lower lip up to the upper teeth), «m/b/p» (lips pressed), «o/u» (rounded,
      // forward), «e/i» (spread)
      const VW = PH.vw || (PH.vw = { f: 0, m: 0, o: 0, e: 0 }), kk = 1 - Math.exp(-Math.max(4, Math.min(80, now - (PH.vwT || now - 16))) / 85); PH.vwT = now; /* v394: shapes change over ~85 ms */
      const vk = s.vk || "rest", vp = s.vp, tg = vp ? { f: vp[4], m: vp[3], o: Math.min(1, vp[1] * 1.15), e: vp[2], t: vp[5] } : { f: vk === "f" ? 1 : 0, m: vk === "mbp" ? 1 : 0, o: vk === "o" || vk === "u" || vk === "w" ? 1 : vk === "ch" ? 0.6 : 0, e: vk === "e" || vk === "i" ? 1 : vk === "ss" ? 0.5 : 0, t: vk === "th" ? 1 : 0 };
      if (s.press && !vp) tg.m = Math.max(tg.m, s.press); if (VW.t == null) VW.t = 0; const kk2 = vp ? 1 - Math.exp(-Math.max(4, Math.min(80, now - (PH.vwT0 || now - 16))) / 45) : kk; PH.vwT0 = now; for (const q in VW) VW[q] += ((tg[q] || 0) - VW[q]) * kk2; /* v398: the blend is already smooth: follow it closely */
      const pk = Math.max(0, Math.min(1, -wid / 2.2)) * 0.3 + VW.o * 0.13, wd = Math.max(0, Math.min(1, wid)) * 0.045 + VW.e * 0.028; /* v394: gentler (was 0.42/0.18, 0.06/0.035) */
      const smile = (sm0 > 0 ? sm0 : sm0 * 0.7) + VW.e * 0.12, teethSm = !s.speaking && sm0 > 0.62 ? (sm0 - 0.62) * 0.18 : 0;
      const op = Math.max(open + teethSm, VW.f * 0.2, VW.t * 0.22), jaw = 0.1 * F * op, lipUp = 0.013 * F * op;
      const loLip = (-0.011 * VW.f - 0.004 * VW.m + 0.003 * VW.o + 0.003 * VW.t) * F, upLip = (0.003 * VW.m - 0.004 * VW.o - 0.002 * VW.t) * F; /* v398: «th»: lips apart, tongue tip between the teeth */
      const gx = s.gx * 0.2 * PH.eyeW, gy = s.gy * 0.12 * PH.eyeW;
      const yaw = s.yaw, pitch = s.pitch, roll = s.roll, cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
      const [px, py, pz] = PH.pivot, ty = s.ty, bre = s.breath;
      for (let i = 0; i < n; i++) { let x = R[2 * i], y = R[2 * i + 1];
        let dx = -(x - mc[0]) * (pk + 0.05 * Math.min(1, op)) * PH.gm[i] /* v397: the lips draw in a little as the jaw drops (they stretch down, not only apart) */ + (x - mc[0]) * wd * PH.gm[i], dy = jaw * PH.wj[i] - lipUp * PH.wu[i] + loLip * PH.wl[i] + upLip * PH.wp[i];
        dx += smile * 0.016 * F * (PH.gcR[i] - PH.gcL[i]); dy -= smile * 0.02 * F * (PH.gcL[i] + PH.gcR[i]) + Math.max(0, smile) * 0.011 * F * PH.gk[i] + Math.max(0, smile) * 0.006 * F * PH.wll[i];
        dy -= br * 0.02 * F * (PH.gbL[i] + PH.gbR[i]);
        if (kn) { dx += kn * 0.007 * F * (PH.gbL[i] * kdL + PH.gbR[i] * kdR); dy += kn * 0.006 * F * (PH.gbL[i] + PH.gbR[i]); } // v398: brows drawn together and a little down (concentration)
        if (asy) { const gc = asy > 0 ? PH.gcR[i] : PH.gcL[i]; dy -= Math.abs(asy) * 0.012 * F * gc; dx += asy * 0.008 * F * gc; } // v398: one corner of the mouth pulled in thought
        dy += bl * PH.bk[i]; dx += gx * (PH.wiL[i] + PH.wiR[i]); dy += gy * (PH.wiL[i] + PH.wiR[i]);
        x += dx; y += dy;
        const w = W[i]; if (w > 0) { const x1 = x - px, y1 = y - py, z1 = (Z[i] || 0) - pz; const x2 = x1 * cyw + z1 * syw, z2 = -x1 * syw + z1 * cyw; const y3 = y1 * cp - z2 * sp; const x4 = x2 * cr - y3 * sr, y4 = x2 * sr + y3 * cr;
          x += w * (px + x4 - x); y += w * (py + y4 + ty - y); }
        else if (y > PH.chinY + 0.25 * F) y += bre * Math.min(1, (y - PH.chinY) / F) * 0.004 * (1 - y);
        out[2 * i] = x; out[2 * i + 1] = y; shd[i] = 1 - Math.max(-0.08, Math.min(0.08, yaw * 1.6 * PH.sh[i] * w)); }
      gl.viewport(0, 0, pl.W, pl.H); gl.clearColor(0.85, 0.82, 0.78, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      // 1) the blurred picture behind everything, the same placement (its edges stretch softly past the photo)
      const pI = PH.pImg, LI = PH.lI, LM = PH.lM; gl.useProgram(pI); gl.uniform4fv(LI.uM, pl.M);
      const aP = LI.aP, aT = LI.aT, aS = LI.aS;
      const u0 = -pl.X0 / pl.S, v0 = -pl.Y0 / pl.S, u1 = (pl.W - pl.X0) / pl.S, v1 = (pl.H - pl.Y0) / pl.S, q = new Float32Array([u0, v0, u1, v0, u0, v1, u1, v1]);
      gl.bindBuffer(gl.ARRAY_BUFFER, PH.bQ); gl.bufferData(gl.ARRAY_BUFFER, q, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, PH.bQT); gl.bufferData(gl.ARRAY_BUFFER, q, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(aT); gl.vertexAttribPointer(aT, 2, gl.FLOAT, false, 0, 0);
      gl.disableVertexAttribArray(aS); gl.vertexAttrib1f(aS, 0.97);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, PH.tBg); gl.uniform1i(LI.uX, 0); gl.uniform1f(LI.uF, 0); gl.uniform3fv(LI.uW, PH.D.wall || [0.86, 0.83, 0.79]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      // 2) the inside of the mouth, under the lips
      const m = PH_LIPI.length, mp = PH.mp; let sx = 0, sy = 0; PH_LIPI.forEach((i, k) => { mp[2 * k] = out[2 * i]; mp[2 * k + 1] = out[2 * i + 1]; sx += out[2 * i]; sy += out[2 * i + 1]; }); mp[2 * m] = sx / m; mp[2 * m + 1] = sy / m;
      const gap = (out[2 * 14 + 1] - out[2 * 13 + 1]) * pl.S, pM = PH.pMo; gl.useProgram(pM); gl.uniform4fv(LM.uM, pl.M);
      // each point of the opening: how far below the upper lip it is (teeth along the upper lip, dark below, tongue at the bottom)
      const mr = PH.mr; let gMax = 0; PH_LIPI.forEach((i, k) => { let dd = 0, lg = 0; const u = PH_LOI.indexOf(i), v = PH_UPI.indexOf(i);
          if (u >= 0) { const up = PH_UPI[8 - u]; dd = lg = Math.max(0, out[2 * i + 1] - out[2 * up + 1]); } else if (v >= 0) { const lo = PH_LOI[8 - v]; lg = Math.max(0, out[2 * lo + 1] - out[2 * i + 1]); }
          mr[3 * k] = dd; mr[3 * k + 2] = lg; gMax = Math.max(gMax, dd); });
      const cg = Math.max(0, out[2 * 14 + 1] - out[2 * 13 + 1]); mr[3 * m] = cg * 0.5; mr[3 * m + 2] = cg; gl.bindBuffer(gl.ARRAY_BUFFER, PH.bMR); gl.bufferData(gl.ARRAY_BUFFER, mr, gl.DYNAMIC_DRAW);
      gl.uniform1f(LM.uTe, Math.min(0.046 * PH.F, gMax * 0.42)); gl.uniform1f(LM.uLo, gMax > 0.06 * PH.F ? Math.min(0.02 * PH.F, gMax * 0.17) : 0); gl.uniform1f(LM.uOp, Math.min(1, gMax / (0.07 * PH.F))); gl.uniform1f(LM.uFs, PH.F);
      const mP = LM.aP, mR = LM.aR;
      gl.bindBuffer(gl.ARRAY_BUFFER, PH.bM); gl.bufferData(gl.ARRAY_BUFFER, mp, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(mP); gl.vertexAttribPointer(mP, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, PH.bMR); gl.enableVertexAttribArray(mR); gl.vertexAttribPointer(mR, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, PH.bMI); gl.drawElements(gl.TRIANGLES, PH.nm, gl.UNSIGNED_SHORT, 0); gl.disableVertexAttribArray(mR);
      // 3) the photo on its mesh (the inside of the lips is a hole)
      gl.useProgram(pI); gl.bindBuffer(gl.ARRAY_BUFFER, PH.bP); gl.bufferData(gl.ARRAY_BUFFER, out, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, PH.bT); gl.enableVertexAttribArray(aT); gl.vertexAttribPointer(aT, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, PH.bS); gl.bufferData(gl.ARRAY_BUFFER, shd, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(aS); gl.vertexAttribPointer(aS, 1, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, PH.tImg); gl.uniform1f(LI.uF, 1);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, PH.bI); gl.drawElements(gl.TRIANGLES, PH.nt, gl.UNSIGNED_SHORT, 0); gl.disableVertexAttribArray(aS);
      PH.last = { open: +op.toFixed(3), smile: +smile.toFixed(3), blink: +bl.toFixed(3), brow: +br.toFixed(3), yaw: +yaw.toFixed(3), pitch: +pitch.toFixed(3), roll: +roll.toFixed(3), gap: +gap.toFixed(1) };
    } catch (e) { phOff("frame: " + (e && e.message || e)); return; }
    const d = performance.now() - t0; PH.ms = PH.ms ? PH.ms * 0.95 + d * 0.05 : d; PH.n++;
  }
  window.__vcPhoto = { on: () => PH.on, hold: (st) => { PH.hold = st ? Object.assign({ h: 0.3, w: 5.2, sm: 0, br: 0, blink: 0, gx: 0, gy: 0, speaking: false, roll: 0, pitch: 0, yaw: 0, ty: 0, breath: 0 }, st) : null; }, st: () => Object.assign({ key: PH.key, ms: +PH.ms.toFixed(2), frames: PH.n, err: PH.err }, PH.last || {}), off: phOff, open: () => phOpen(document.getElementById("vcall")),
    // tests: where a face point is on screen now (CSS px, relative to the page)
    pt: (i) => { const pl = PH.place, cv = PH.cv; if (!pl || !cv) return null; const r = cv.getBoundingClientRect(), dpr = pl.W / r.width; return [r.left + (PH.out[2 * i] * pl.S + pl.X0) / dpr, r.top + (PH.out[2 * i + 1] * pl.S + pl.Y0) / dpr]; } };

  /* v392 — lips from the voice's own loudness (research: ITU-R BT.1359 puts the detectability of sound leading the picture at ~45 ms
     and of sound lagging at ~125 ms, so the mouth must never trail the voice and may lead it a little; audio-driven lip-sync such as
     Oculus Lipsync analyses the sound itself rather than guessing from text). With the new Android app each sentence carries
     u.__env: its loudness every 20 ms. The jaw opens by that loudness from the moment the audio plays (start + the latency learned
     for this voice), 40 ms ahead; the mouth's SHAPE (round, spread, closed lips) still comes from the letters. Without it (older
     app, browser) the timing from the text is used as before. */
  /* v394 (S24 call 9 Dec 17:58–18:15: «the mouth moves rapid and contorted at times, not aligned with the words»): the jaw read the
     loudness 20 ms at a time and opened in 22 ms, so every consonant burst made it twitch; the mouth's SHAPE came from the letters
     timed from the text, so it could be on the wrong syllable while the sound was on the right one, and four shapes flipped every
     letter. Now (1) the loudness is smoothed over ~100 ms (a jaw can't move faster than syllables, ~5–7 a second), opens in 50 ms
     and closes in 80 ms, with the clock 85 ms ahead to cover that smoothing; (2) the shape follows the SYLLABLES IN THE SOUND: the
     loudness peaks of the sentence are its syllables, matched in order to the vowels of the text (avNuclei / avEnvShape), so «o» is
     round on the syllable you hear as «o»; lips close (m/b/p) or touch the teeth (f/v) only in the dip between two syllables; (3) the
     shapes are gentler and change more slowly. */
  const ENV_LEAD = 85;
  function avNuclei(text, en) { // the sentence as syllables: each vowel group (a diphthong is one) and the consonant shape before the next one
    const t = String(text || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), out = []; let i = 0;
    while (i < t.length) { const ch = t[i];
      if (/[aeiou]/.test(ch) || (ch === "y" && !/[aeiou]/.test(t[i + 1] || ""))) { let g = ""; while (i < t.length && /[aeiouy]/.test(t[i]) && !(t[i] === "y" && /[aeiou]/.test(t[i + 1] || "") && g)) g += t[i++];
        const v = /a/.test(g) ? "a" : /o/.test(g) ? "o" : /e/.test(g) ? "e" : g[g.length - 1] === "u" ? "u" : "i"; out.push({ v, c: null }); continue; }
      if (out.length) { const last = out[out.length - 1]; if (/[mbp]/.test(ch) || (ch === "v" && !en)) last.c = "mbp"; else if (ch === "f" || (ch === "v" && en)) last.c = last.c || "f"; }
      i++; }
    return out; }
  function avSm(E, i) { let s = 0, w = 0; for (let k = -2; k <= 2; k++) { const x = E[i + k]; if (x != null) { const q = 3 - Math.abs(k); s += x * q; w += q; } } return w ? s / w : 0; }
  function avEnvShape(c, now, lv) {
    const u = c && c.u, E = u && u.__env; if (!E || !u.__envEnd || E.length < 4) return null;
    if (!u.__nuc) { u.__nuc = avNuclei(c.text, c.en); const p = Math.max(40, u.__envP || 60), fl = Math.max(15, p - 32), thr = fl + (p - fl) * 0.3, pk = [];
      for (let i = 1; i < E.length - 1; i++) { const a = avSm(E, i); if (a < thr || a < avSm(E, i - 1) || a <= avSm(E, i + 1)) continue;
        if (pk.length && i - pk[pk.length - 1] < 5) { if (a > avSm(E, pk[pk.length - 1])) pk[pk.length - 1] = i; } else pk.push(i); }
      u.__pk = pk; }
    const N = u.__nuc.length, pk = u.__pk, Np = pk.length; AV.vp = null; if (!N || !Np || Np < N * 0.45 || Np > N * 2.2) return null; // the sound and the text don't line up: keep the letters
    const st = (u.__vd && u.__vd.start) || c.t0, lk = (/^en/i.test(u.lang || "") ? "en" : "es") + "|" + Math.round((u.rate || 1) * 20) / 20, lat = (AV.envLatM && AV.envLatM[lk]) || 0, fi = (now + ENV_LEAD - 45 - avA0(u, st, lat)) / 20; /* the shape leads by ~40 ms (it eases in), less than the jaw */
    /* v398: every sound of the sentence, placed in the syllables the voice really made, blended by dominance (coarticulation) */
    if (u.__phT === undefined) { u.__phT = null; try { const ph = avPhones(c.text, c.en), Nn = ph.reduce((m, x) => Math.max(m, x.n), -1) + 1; if (Nn && Np >= Nn * 0.45 && Np <= Nn * 2.2) u.__phT = avPhTime(ph, pk, Nn); } catch (e) {} }
    if (u.__phT) { const B = avBlend(u.__phT, fi); if (B) { AV.vp = B; const kk0 = avKeyOf(B); if (!u.__pkHi) { const pv = pk.map((i) => avSm(E, i)).sort((a, b) => a - b); u.__pkHi = pv[Math.floor(pv.length * 0.8)] || 99; u.__pkB = -1; }
        let k2 = 1; while (k2 < Np && (pk[k2 - 1] + pk[k2]) / 2 + 1 <= fi) k2++; const kj = k2 - 1; if (kj > u.__pkB && fi >= pk[kj] - 1) { u.__pkB = kj; const tn = performance.now(); if (avSm(E, pk[kj]) >= u.__pkHi && tn - (AV.kick || 0) > 900) AV.kick = tn; }
        return kk0; } }
    // syllable k runs from the dip before its peak to the dip after it (fi already includes the small lead)
    let k = 1; while (k < Np && (pk[k - 1] + pk[k]) / 2 + 1 <= fi) k++; const idx = Math.min(N - 1, Math.round((k - 1) * (N - 1) / Math.max(1, Np - 1))), n = u.__nuc[idx];
    const bn = k < Np ? (pk[k - 1] + pk[k]) / 2 + 1 : 1e9; if (n.c && lv < 0.35 && fi >= bn - 2 && fi > pk[k - 1] + 1) return n.c; // in the dip before the next syllable
    /* v395 — anticipatory coarticulation: lips start rounding for o/u (or spreading for i) before the vowel is heard, in the dip before
       it, as real speakers do */
    const nx = k < Np ? u.__nuc[Math.min(N - 1, Math.round(k * (N - 1) / Math.max(1, Np - 1)))] : null; if (nx && !n.c && /^[oui]$/.test(nx.v) && nx.v !== n.v && fi >= bn - 3 && lv < 0.5) return nx.v;
    /* v395 — visual prosody: eyebrows and a small nod go with the most prominent syllables of the sentence (Cavé et al. 1996;
       Graf et al. 2002), not with long words; at most one every 0.9 s */
    if (!u.__pkHi) { const pv = pk.map((i) => avSm(E, i)).sort((a, b) => a - b); u.__pkHi = pv[Math.floor(pv.length * 0.8)] || 99; u.__pkB = -1; }
    const kj = k - 1; if (kj > u.__pkB && fi >= pk[kj] - 1) { u.__pkB = kj; const tn = performance.now(); if (avSm(E, pk[kj]) >= u.__pkHi && tn - (AV.kick || 0) > 900) AV.kick = tn; }
    return n.v; }
  /* v392 — listening nods, from the research on listener backchannels (Gratch et al., Rapport Agent; Inden et al. 2013; Cathcart et al.
     2003): nods tied to the speaker are what builds rapport, a badly timed nod disrupts, and the best moment is a pause in the
     speaker's speech. Profe nods when you pause after a few words — a small single nod most often, a double nod or a slower, deeper
     one after a longer stretch — never more than once every ~2.2 s, with a slight smile on the bigger ones and a blink just after. */
  const NOD = { single: [[0, 620, 4.2]], double: [[0, 360, 3.4], [380, 360, 3.4]], slow: [[0, 950, 6.5]] };
  function avNodY(now) { const n = AV.nodK; if (!n) return 0; let y = 0; for (const [at, d, a] of NOD[n.k] || []) { const t = now - n.t - at; if (t >= 0 && t <= d) y += a * Math.sin(Math.PI * t / d) * Math.sin(Math.PI * t / d); } if (now - n.t > 1200) AV.nodK = null; return y; }
  function avNod(k) { const now = performance.now(); AV.nodK = { k, t: now }; VC.nodAt = now; if (k !== "single") AV.smB = now; if (VC_BLINKT - now > 500 && Math.random() < 0.6) VC_BLINKT = now + (k === "double" ? 820 : 520); }
  function avListenNod(now) {
    if (VC.st !== "listening" || !VC.lwAt) return; const w = VC.nodW || 0, seg = VC.segW || 0, gap = now - VC.lwAt, since = now - (VC.nodAt || 0);
    // in a pause: words since the last pause decide the kind; a nod part-way through the same stretch doesn't block this one for long
    if (seg >= 3 && gap >= 380 && gap <= 1100 && since >= (VC.nodAlong ? 900 : 2200)) { avNod(seg >= 8 ? (Math.random() < 0.45 ? "double" : "slow") : "single"); VC.nodW = 0; VC.segW = 0; VC.nodAlong = 0; }
    else if (gap > 1100) VC.segW = 0;
    else if (w >= 14 && gap < 380 && since >= 3500) { avNod("single"); VC.nodW = 0; VC.nodAlong = 1; } // a long stretch with no pause: a small nod along the way
  }
  /* v398 (learner: «the avatar needs a more realistic thing to do with face and head when thinking… and for his appearance when
     listening»). Thinking, from the research on gaze aversion (Doherty-Sneddon & Phelps 2005: people look away to manage cognitive
     load, more for harder questions; Andrist, Mutlu & Gleicher 2013: speakers avert gaze while planning, then look back): a small «mm»
     nod, then a look away — up and to one side — with the brows drawn together, lips pressed and one corner pulled in thought; back to
     you after ~1.6 s; if it takes longer, another short look away (down, the other side) every ~3.4 s. When the answer is ready: an
     «aha» lift of the brows, eye contact and a small breath in before the first word (speakers inhale and part the lips before a
     turn: Torreira et al. 2015). Listening (Gratch et al., Rapport Agent): eye contact, a head tilt that changes side now and then,
     leaning in slightly, nods in your pauses (v392). */
  function thinkPlan(now) { const t = now - (VC.thinkT || now), sd = VC.thinkSide || 1;
    /* v416 (learner: «too dramatic… should appear more natural»): the same order as v398 — a «mm» with eyes on you, one look
       aside, back to you — at about half the size and with slower onsets. Conversation studies show a brief, modest aversion is
       what people read as thinking (Doherty-Sneddon & Phelps 2005; Andrist, Mutlu & Gleicher 2013); the furrowed-brow /
       narrowed-eye «thinking face» is read as negative when held strongly (Ishi et al. / Sato et al., Int J Soc Robotics 2024),
       so brows and lips move only a little, and one side more than the other (dynamic asymmetry reads as natural). */
    if (t < 350) return { gx: 0, gy: 0.15, kn: 0, asy: 0, press: 0.08 };
    if (t < 1700) return { gx: 2.2 * sd, gy: -0.8, kn: 0.42, asy: 0.28 * sd, press: 0.2 };
    const c = (t - 1700) % 6500; if (c > 4200 && c < 4900) /* a long think: a brief glance down to the other side every ~6.5 s */ return { gx: -1.7 * sd, gy: 0.6, kn: 0.3, asy: -0.18 * sd, press: 0.16 };
    return { gx: 0, gy: 0.15, kn: 0.16, asy: 0.08 * sd, press: 0.1 }; }
  window.__thinkPlan = thinkPlan;
  window.__avNod = { nod: avNod, y: avNodY, st: () => ({ k: AV.nodK && AV.nodK.k, at: VC.nodAt || 0 }) };
  /* v395: where this sentence's audio starts. With the new app the phone measures the moment the sound actually came out
     (`u.__onset`, ms after «start», from a meter on the output); the envelope's first loud frame is placed there. Without it,
     the delay learned from earlier sentences. The measured delay also teaches the learned one. */
  function avA0(u, st, lat) {
    if (u && u.__onset != null && u.__env && u.__env.length) { if (u.__i0 == null) { let i0 = 0; while (i0 < u.__env.length && u.__env[i0] < 25) i0++; if (i0 < u.__env.length || u.__envEnd) u.__i0 = i0 < u.__env.length ? i0 : 0; }
      if (u.__i0 != null) { const a0 = st + u.__onset - u.__i0 * 20;
        if (!u.__onL) { u.__onL = 1; try { const lk = (/^en/i.test(u.lang || "") ? "en" : "es") + "|" + Math.round((u.rate || 1) * 20) / 20; AV.envLatM = AV.envLatM || {}; const L = a0 - st; AV.envLatM[lk] = AV.envLatM[lk] == null ? L : Math.round(AV.envLatM[lk] * 0.5 + L * 0.5); if (u.__vd) u.__vd.onset = Math.round(u.__onset); } catch (e) {} }
        return a0; } }
    return st + lat; }
  function avEnvLevel(c, now) {
    const u = c && c.u, E = u && u.__env; if (!E || E.length < 3) return null;
    const st = (u.__vd && u.__vd.start) || c.t0; if (!st) return null;
    const lk = (/^en/i.test(u.lang || "") ? "en" : "es") + "|" + Math.round((u.rate || 1) * 20) / 20, lat = (AV.envLatM && AV.envLatM[lk]) || 0, at = now + ENV_LEAD - avA0(u, st, lat);
    if (at < 0) return 0; const i = Math.floor(at / 20); if (i >= E.length) return u.__envEnd ? 0 : null; // the rest has not arrived yet: fall back
    if (!u.__envN || E.length - u.__envN >= 25) { u.__envN = E.length; const v = E.filter((x) => x > 18).sort((a, b) => a - b); u.__envP = v.length ? v[Math.floor(v.length * 0.9)] : 60; }
    const p = Math.max(40, u.__envP || 60), fl = Math.max(15, p - 32), a = avSm(E, i); /* v394: ~100 ms window, not 40 */
    if (u.__vd) { u.__vd.envF = (u.__vd.envF || 0) + 1; }
    return Math.max(0, Math.min(1.1, Math.pow(Math.max(0, a - fl) / (p - fl), 0.85)));
  }
  function avEnvLearn(u, d) {
    const E = u && u.__env; if (!E || !E.length || !u.__envEnd || d.start == null || d.cut) return;
    const audio = E.length * 20, play = d.end - d.start, lat = Math.round(Math.max(-150, Math.min(800, play - audio - 60)));
    const en = /^en/i.test(u.lang || ""), lk = (en ? "en" : "es") + "|" + Math.round((u.rate || 1) * 20) / 20; AV.envLatM = AV.envLatM || {};
    if (u.__onset == null) AV.envLatM[lk] = AV.envLatM[lk] == null ? lat : Math.round(AV.envLatM[lk] * 0.6 + lat * 0.4); d.envLat = AV.envLatM[lk];
    d.env = d.envF ? Math.min(100, Math.round(d.envF * 100 / Math.max(1, d.envT || d.envF))) : 0;
  }
  /* v397 (learner, 9 Dec 23:04: «double down… a higher level of accuracy and precision… realistic and properly synced»): the new app
     also measures, every 20 ms of the voice's own audio, its two lowest resonances (F1, F2 — LPC on the frame, SpecFrame.java) and
     how hissy it is. F1 is how open the jaw really is (high for «a», low for «i»/«u»), F2 whether the tongue is front («e», «i»,
     lips spread) or back («o», «u», lips rounded); a hiss («s», «f», «j») has teeth almost together. Each is placed against this
     voice's own range (its 10th–90th percentile over every voiced frame heard so far), so a high or low voice reads the same. The
     jaw's height then follows the vowel actually heard instead of a table per letter; the letters still decide m/b/p and f/v. */
  function avSpecNorm(u) {
    const lk = (/^en/i.test(u.lang || "") ? "en" : "es") + "|" + (u.__nv ? "nv" : (u.voice && u.voice.name) || ""); AV.spS = AV.spS || {}; const S = AV.spS[lk] || (AV.spS[lk] = { f1: [], f2: [] });
    const P = u.__spec; if (P && (u.__spN || 0) < P.length) { for (let i = u.__spN || 0; i < P.length; i++) { const f = P[i]; if (f[0] > 0) { S.f1.push(f[0]); if (f[1] > 0) S.f2.push(f[1]); } } u.__spN = P.length;
      if (S.f1.length > 900) S.f1.splice(0, S.f1.length - 900); if (S.f2.length > 900) S.f2.splice(0, S.f2.length - 900); S.dirty = 1; }
    if (S.dirty && S.f1.length >= 20 && S.f2.length >= 10) { const q = (a, p) => { const b = a.slice().sort((x, y) => x - y); return b[Math.floor(p * (b.length - 1))]; }; S.a = q(S.f1, 0.1); S.b = q(S.f1, 0.9); S.c = q(S.f2, 0.1); S.d = q(S.f2, 0.9); S.dirty = 0; }
    return S.a != null ? S : null; }
  function avSpecAt(c, now) {
    const u = c && c.u, P = u && u.__spec; if (!P || P.length < 3) return null; const S = avSpecNorm(u); if (!S) return null;
    const st = (u.__vd && u.__vd.start) || c.t0; if (!st) return null;
    const lk = (/^en/i.test(u.lang || "") ? "en" : "es") + "|" + Math.round((u.rate || 1) * 20) / 20, lat = (AV.envLatM && AV.envLatM[lk]) || 0, at = now + ENV_LEAD - 45 - avA0(u, st, lat);
    if (at < 0) return null; const i = Math.floor(at / 20); if (i >= P.length) return null;
    const f1 = [], f2 = []; for (let k = i - 1; k <= i + 1; k++) { const f = P[k]; if (f && f[0] > 0) { f1.push(f[0]); if (f[1] > 0) f2.push(f[1]); } }
    let hz = 0; for (let k = i; k <= Math.min(P.length - 1, i + 1); k++) if (P[k][2] >= 30 && !P[k][0]) hz++;
    const med = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)], cl = (x) => Math.max(0, Math.min(1, x));
    if (u.__vd) u.__vd.spF = (u.__vd.spF || 0) + 1;
    return { o: f1.length ? cl((med(f1) - S.a) / Math.max(80, S.b - S.a)) : null, fr: f2.length ? cl((med(f2) - S.c) / Math.max(200, S.d - S.c)) : 0.5, hiss: hz >= 1 && !f1.length };
  }
  window.__avSpec = { at: avSpecAt, norm: avSpecNorm };
  window.__avEnv = { level: avEnvLevel, lat: () => AV.envLatM || {}, shape: avEnvShape, nuc: avNuclei };
  function vcAnimate() {
    cancelAnimationFrame(VC_RAF);
    const reduce = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();
    const step = (now) => {
      if (!VC.on) return;
      const root = document.getElementById("vcall"); const svg = root && root.querySelector(".vc-scene"); if (!svg) { VC_RAF = requestAnimationFrame(step); return; }
      // the mouth: the letter being spoken now, from the word the voice reported
      // v244: what the phone is really doing (sound playing or not), read a few times a second
      if (!AV.natT || now - AV.natT > 150) { AV.natT = now; AV.nat = vcTtsNat(); if (AV.nat) AV.natSeen = true;
        const d = AV.cur && AV.cur.u && AV.cur.u.__vd; if (d && AV.nat != null) { if (AV.nat) d.natYes++; else d.natNo++; } }
      // v246: no «start» and no sound signal at all (some engines send neither): begin 0.6 s after Profe started the sentence
      { const hd = AV.pendQ && AV.pendQ[0];
        /* v381 (Tab S9 FE log 8 Dec 14:49–14:57, 29 sentences): the phone's «sound» signal (isSpeaking) turns on as soon as a
           sentence is queued, 0.5–0.9 s BEFORE its «start» — and the audio follows «start»: every sentence «began on sound» and
           the mouth moved ahead of the voice. On a phone that sends «start», the sound signal only rescues a sentence whose
           «start» hasn't come 1.2 s after the sound began; with no signal at all, 2.5 s (it was 0.6 s; network voices take 2 s). */
        /* v382 (Tab S9 FE log 16:17–16:42: still «began on sound, ~500 ms before «start»» on every sentence): one sentence that
           ended without «start» switched the wait off for the rest of the call. Now counts, not a flag: the wait for «start» is
           skipped only on a voice that has ended 2+ sentences without «start» and more than with one. The clock starts when the
           sentence became the head of the queue; a sound signal already on then (or on within 0.25 s) is «queued», not audio. */
        if (hd && AV.nat && !hd.__natAt) hd.__natAt = now;
        if (!AV.cur && hd && !hd.__vcs && !hd.__nvP) { const base = Math.max(hd.__vcT || now, AV.lastEndP || 0), queued = !hd.__natAt || hd.__natAt - base < 250, noStartVoice = (AV.nsN || 0) >= 2 && (AV.nsN || 0) > (AV.stN || 0);
          /* v384 (Tab S9 FE log 21:30:03 / 21:32:49: the mouth began 1.1 s and 0.5 s before the voice — this tablet's sound signal comes on
             before «start»): on an Android phone a voice that sends «start» gets up to 1.5 s from the first sound for it */
          const go = (AV.nat && (noStartVoice || (window.AndroidTTS ? now - Math.max(base, hd.__natAt || base) >= ((AV.stN || 0) >= 3 && !(AV.nsN || 0) ? 3000 : 1500) /* v390 (S24 9 Dec 07:13, sentences 17–18: the mouth began 958 and 1317 ms before «start» when the online voice was slow): a voice that has sent «start» for every sentence gets 3 s (the first sentence of a voice that then stops sending «start» waits that long, once) */ : (!queued || now - base >= 1500)))) || (!AV.nat && now - base > ((((AV.natSeen && (AV.stN || 0) > 0) || (window.AndroidTTS && !AV.nsN)) && !AV.lastNs && !noStartVoice) ? 2500 : 600));
          if (go) { try { hd.__vcs = 1; avBegin(hd); AV.cur.noStart = 1; if (hd.__vd) hd.__vd.how = AV.nat ? (queued ? "began on sound after waiting for «start»" : "began on sound") : "no signals: began after the wait"; } catch (e) {} } } }
      AV.lastStep = now;
      /* v409 (performance): while nobody is speaking (Profe listening or thinking, nothing queued) the face is drawn at most ~30 times a
         second: listening nods, blinks and breathing look the same, and the phone's processor is left to the recogniser and the AI */
      if (!AV.cur && !(AV.pendQ && AV.pendQ.length) && VC.st !== "speaking" && now - (AV.lastFull || 0) < 32 && !window.__vcFull60) { VC_RAF = requestAnimationFrame(step); return; } AV.lastFull = now;
      let tgt = VIS.rest; const c = AV.cur; AV.vk = "rest";
      if (!c && VC.st === "speaking" && now - (VC.inhaleAt || 0) < 900) tgt = [5.5, 1.2]; /* v398: lips part with a small breath in before the first word */
      if (c && c.words.length) {
        const per = (AV.earlyEv && AV.real) ? AV.real : c.mpc ? Math.min(160, Math.max(40, c.mpc)) : AV.real ? AV.real : (c.en ? 62 : 70) / Math.max(0.5, c.rate); let w = c.words[c.wi], el = now - c.wStart;
        // no word events from this voice (or they stopped mid-utterance): place the mouth by the time elapsed over the text that
        // is left. v240: the estimate stretches when the voice is slower than expected, so it can never run out while the
        // audio is still playing (it used to reach the last word early and close the mouth for the rest of a long reply).
        const est = !c.hasB || now - (c.lastB || 0) > 900;
        if (est) {
          if (!c.est) { const lp = c.loopFrom != null, a = lp ? c.loopFrom : c.hasB ? Math.min(c.words.length - 1, c.bWi + 1) : 0, t0 = lp ? c.loopT : c.hasB ? c.lastB + (c.words[c.bWi] ? c.words[c.bWi].len * per + 60 : 0) : c.t0 + (AV.mpc ? 40 : 280);
            const units = []; let tot = 0; for (let j = a; j < c.words.length; j++) { const wd = c.words[j], nx = c.words[j + 1], gap = nx ? c.text.slice(wd.i + wd.len, nx.i) : "", pause = Math.max(1, gap.length) + (/[.!?…]/.test(gap) ? 4 : /[,;:]/.test(gap) ? 1.5 : 0); /* real voices pause at punctuation */ units.push([j, tot]); tot += wd.len + pause; }
            c.est = { a, t0, units, tot, dur: tot * per }; }
          // v250 (S24 log: lips still for the last half of the greeting): the estimate ran out while the voice was still
          // playing and the old «stretch» parked the mouth near the last word. Until the sentence's own end arrives, the
          // mouth keeps talking: it goes round the last few words again.
          const E = c.est, el2 = now + AV_LEAD - E.t0; if (el2 > E.dur) { c.loopFrom = Math.max(0, c.words.length - 2); /* v388: two words, not four — a 3-word jump back looked like the lips repeating */ c.loopT = now; c.est = null; c.looped = (c.looped || 0) + 1; }
          const at = Math.max(0, el2 / E.dur) * E.tot; let j = 0; while (j < E.units.length - 1 && E.units[j + 1][1] <= at) j++;
          const prev = c.wi; c.wi = E.units.length ? E.units[j][0] : c.wi; w = c.words[c.wi]; const into = at - (E.units[j] ? E.units[j][1] : 0);
          el = w ? into * (w.len * per) / Math.max(1, w.len) : 0; c.wStart = now - el; if (c.wi !== prev) avBeat(c);
        }
        // syllables, not letters: the mouth opens on each vowel (held longer) and closes between them, like real speech
        if (w && !c.hasB && now - c.t0 < (AV.mpc ? 40 : 280)) w = null; /* v388: the same wait as the clock's start (a 280-ms hold on a 40-ms clock skipped short first words: «¿Qué…») */ // some phones report "start" before the audio: wait for the first word
        if (w) { const ks = w.keys || (w.keys = avKeys(c.text.substr(w.i, w.len), c.en)), dur = w.len * per;
          if (el < dur) { let pos = (el / dur) * ks.T, j = 0; while (j < ks.length - 1 && pos > ks[j][1]) { pos -= ks[j][1]; j++; } tgt = VIS[ks[j][0]]; AV.vk = ks[j][0]; }
          else tgt = c.hasB && !est ? [5, 0.6] : VIS.rest; } // between words / at commas: nearly closed, as in real speech
      }
      let envMode = false;
      let envQuiet = false;
      if (c) { if (c.u && c.u.__vd) c.u.__vd.envT = (c.u.__vd.envT || 0) + 1; const lv = avEnvLevel(c, now);
        if (lv != null) { envMode = true; envQuiet = lv < 0.12; /* v393: a closed mouth while the voice is quiet (a pause) is right, not «still» */ const sk = avEnvShape(c, now, lv); if (sk) AV.vk = sk; const VPb = AV.vp, vv = VIS[AV.vk] || VIS.rest, shape = AV.vk && AV.vk !== "rest" ? vv[0] : 5.2, closeLips = VPb ? Math.max(0, 1 - 0.97 * VPb[3] - 0.5 * VPb[4]) : AV.vk === "mbp" ? 0 : AV.vk === "f" ? 0.45 : 1; /* v398: from the blended sounds */ /* v394 (CodeTalker, CVPR 2023: over-smoothing loses the bilabial closures that make speech look real): m/b/p shut the lips fully */ const VO = { a: 1, e: 0.74, o: 0.8, i: 0.56, u: 0.5, l: 0.7, f: 1, mbp: 1 }; /* v395: the jaw opens most for «a», least for «i»/«u» (open vs close vowels), not the same for every syllable */
          let vo = VPb ? 0.3 + 0.7 * VPb[0] : VO[AV.vk] || 0.75, shp = VPb ? 5.2 + VPb[2] * 1.1 - VPb[1] * 2.2 : shape; const sp = AV.vk === "mbp" || AV.vk === "f" ? null : avSpecAt(c, now); /* v397: the vowel actually heard */
          AV.hiss = 0; if (sp && sp.hiss) { vo = 0.16; AV.hiss = 1; shp = (VIS.e || VIS.rest)[0]; } // «s», «f», «j»: the jaw rises fast, teeth almost together, lips just apart
          else if (sp && sp.o != null) { vo = 0.15 * vo + 0.85 * (0.3 + 0.85 * sp.o); // the jaw by F1: open «a», half-open «e/o», close «i/u»
            const back = sp.fr < 0.28, front = sp.fr > 0.68; let vv2 = AV.vk; if (!/^[aeiou]$/.test(vv2 || "")) vv2 = front ? (sp.o > 0.45 ? "e" : "i") : back ? (sp.o > 0.45 ? "o" : "u") : "a";
            else if (back && sp.o < 0.55 && /[ei]/.test(vv2)) vv2 = sp.o < 0.25 ? "u" : "o"; else if (front && /[ou]/.test(vv2)) vv2 = sp.o < 0.3 ? "i" : "e"; // the sound wins when the letters were placed on the wrong syllable
            AV.vk = vv2; shp = (VIS[vv2] || VIS.rest)[0]; }
          tgt = [lv > 0.08 ? shp : 5.2, Math.min(5.6, lv * 5.8) * vo * closeLips];
          /* v395: speakers blink at pauses between phrases (Nakano & Kitazawa 2010), not at random mid-word */
          if (lv < 0.08) { AV.qz = AV.qz || now; if (!AV.qzB && now - AV.qz > 200 && now - VC_BLINK > 1400) { AV.qzB = 1; if (Math.random() < 0.7) VC_BLINKT = now; } } else if (lv > 0.3) { AV.qz = 0; AV.qzB = 0; } } }
      { const d = c && c.u && c.u.__vd; if (d) { if (AV.m.h < 0.8 && !envQuiet) { AV.stillT = AV.stillT || now; if (now - AV.stillT > 600) d.silent += Math.min(100, now - (AV.stillLast || now)); } else AV.stillT = 0; AV.stillLast = now; } else AV.stillT = 0; }
      // v381: the easing follows the clock, not the frame count (same feel at 60 fps; a slow phone no longer lags the voice)
      const dtm = Math.min(120, Math.max(4, now - (AV.lastMf || now - 16.7))); AV.lastMf = now;
      const m = AV.m, f = 1 - Math.exp(-dtm / (c ? 30.7 : 38.7));
      if (envMode) { const fa = 1 - Math.exp(-dtm / 50), fr = 1 - Math.exp(-dtm / (AV.vk === "mbp" ? 28 : AV.hiss ? 35 : 80)); m.h += (tgt[1] - m.h) * (tgt[1] > m.h ? fa : fr); m.w += (tgt[0] - m.w) * (1 - Math.exp(-dtm / 90)); } /* v394: 50/80/90 ms (was 22/55/45: twitchy) */ // opens fast, closes softly (no flutter)
      else { m.w += (tgt[0] - m.w) * f; m.h += (tgt[1] - m.h) * f; } if (!c && m.h < 0.05) m.h = 0;
      const mood = c ? AV.mood : VC.st === "listening" ? "listen" : VC.st === "thinking" ? "think" : AV.after > now ? "joy" : "warm";
      const smileT = { joy: 10, excited: 6.5, ask: 4.2, warm: 4.4, listen: 5, think: 2.2 }[mood] || 4; const smB = AV.smB && now - AV.smB < 900 ? 1.3 * Math.sin(Math.PI * (now - AV.smB) / 900) : 0; const smArt = c ? Math.min(1.6, AV.m.h * 0.3) : 0; /* v395: a full smile relaxes while the lips shape the words */ AV.sm = (AV.sm == null ? smileT : AV.sm + (smileT + smB - smArt - AV.sm) * (1 - Math.exp(-dtm / 200))); /* v392: eased by time, not per frame */
      const smile = AV.sm, W = m.w * 6.4 + smile * 1.2, H = m.h * 5.6, y = 508;
      const up = y + 1.5 - smile - H * 0.22, dn = y + 2.5 + H;
      const lips = "M" + (200 - W).toFixed(1) + " " + (y - smile * 0.4).toFixed(1) + "Q200 " + up.toFixed(1) + " " + (200 + W).toFixed(1) + " " + (y - smile * 0.4).toFixed(1) + "Q200 " + dn.toFixed(1) + " " + (200 - W).toFixed(1) + " " + (y - smile * 0.4).toFixed(1) + "Z";
      /* v409: the drawn face's parts are looked up once (not 15 querySelector calls a frame); with the photo face on, the hidden drawing
         is not touched at all — writing to it every frame made the browser lay the call out 60 times a second */
      const QC = svg.__qc && svg.__qc.v === svg.childElementCount ? svg.__qc : (svg.__qc = { v: svg.childElementCount, m: {} }), drawn = !PH.on || (navigator.webdriver && !window.__vcSvgOff); /* under test automation the hidden drawing keeps moving, so lip-sync checks can read it */
      const q = (sel) => { if (!drawn) return null; let e = QC.m[sel]; if (e === undefined || (e && !e.isConnected)) e = QC.m[sel] = svg.querySelector(sel); return e; };
      const qa = (sel) => { if (!drawn) return []; let a = QC.m["*" + sel]; if (!a || (a[0] && !a[0].isConnected)) a = QC.m["*" + sel] = Array.from(svg.querySelectorAll(sel)); return a; };
      const mo = q(".vc-mouth"), mi = q(".vc-mouth-in"), mc = q(".vc-mclip"), te = q(".vc-teeth"), tg = q(".vc-tongue");
      if (mo) mo.setAttribute("d", lips); if (mi) mi.setAttribute("d", H > 0.6 ? lips : ""); if (mc) mc.setAttribute("d", lips);
      if (te) te.setAttribute("d", H > 4 ? "M" + (200 - W * 0.7).toFixed(1) + " " + (up - 2).toFixed(1) + "h" + (W * 1.4).toFixed(1) + "v" + Math.min(7, 2 + H * 0.3).toFixed(1) + "h-" + (W * 1.4).toFixed(1) + "Z" : "");
      const l2 = q(".vc-lip2"); if (l2) { l2.setAttribute("cy", (dn + 3).toFixed(1)); l2.setAttribute("rx", (W * 0.45).toFixed(1)); }
      if (tg) { tg.setAttribute("cy", (dn - 2).toFixed(1)); tg.setAttribute("rx", H > 9 ? (W * 0.55).toFixed(1) : "0"); tg.setAttribute("ry", H > 9 ? (H * 0.32).toFixed(1) : "0"); }
      // eyelids: natural blinks every 2.5–6 s; a little lower while thinking
      if (now > VC_BLINKT) { VC_BLINK = now; VC_BLINKT = now + (c && c.u && c.u.__env ? 4000 : 2500) + Math.random() * 3500; }
      const bl = now - VC_BLINK; let closeT = bl < 75 ? bl / 75 : bl < 165 ? 1 - (bl - 75) / 90 : 0;
      if (bl < 165 && bl >= 45 && VC_BLINKF !== VC_BLINK) { VC_BLINKF = VC_BLINK; closeT = 1; } // v381: every blink shows one fully closed frame, even on a slow phone
      const think = (VC.posed || VC.st) === "thinking", base = think ? 0.2 : VC.st === "listening" ? 0.02 : 0.06, t = Math.max(base, closeT);
      qa(".vc-lid").forEach((l) => { const x = +l.dataset.x, yy = +l.dataset.y, e = yy - 14 + t * 42, mid = e - 16 * (1 - t); l.setAttribute("d", "M" + (x - 36) + " " + (yy - 34) + "H" + (x + 36) + "V" + e.toFixed(1) + "Q" + x + " " + mid.toFixed(1) + " " + (x - 36) + " " + e.toFixed(1) + "Z"); });
      qa(".vc-lash").forEach((l) => { const x = +l.dataset.x, yy = +l.dataset.y, e = yy - 14 + t * 42, mid = e - 16 * (1 - t); l.setAttribute("d", "M" + (x - 31) + " " + (e - 1).toFixed(1) + "Q" + x + " " + (mid - 1).toFixed(1) + " " + (x + 31) + " " + (e - 1).toFixed(1)); });
      // gaze: at the learner while listening, up and aside while thinking, small natural shifts while speaking
      /* v395 (learner: «make him look at me more, not up»): eye contact most of the time — a listener looks at the speaker ~75 % of the
         time and a speaker ~50–60 % (Argyle & Cook 1976), glancing away mostly sideways or slightly down, never up; he always looks
         back at you at the end of a sentence (Kendon 1967) and while you talk */
      if (now > VC_GAZE.t) { const away = c && Math.random() < 0.38; VC_GAZE.t = now + (away ? 600 + Math.random() * 700 : 1600 + Math.random() * 2400); VC_GAZE.tx = away ? (Math.random() < 0.5 ? -1 : 1) * (1.6 + Math.random() * 1.6) : (Math.random() - 0.5) * 0.6; VC_GAZE.ty = away ? 0.4 + Math.random() * 1.2 : 0; }
      if (c && c.u && c.u.__envEnd && c.u.__env && avEnvLevel(c, now) === 0 && VC_GAZE.tx) { VC_GAZE.tx = 0; VC_GAZE.ty = 0; } // the sentence is ending: back to you
      const TP = think ? thinkPlan(now) : null, gx = reduce ? 0 : TP ? TP.gx : VC.st === "listening" ? 0 : VC_GAZE.tx, gy = reduce ? 0 : TP ? TP.gy : VC.st === "listening" ? 0.3 : VC_GAZE.ty; /* v398: the thinking plan */
      { const ft = 1 - Math.exp(-dtm / 380); AV.kn = (AV.kn || 0) + (((TP && TP.kn) || 0) - (AV.kn || 0)) * ft; AV.asy = (AV.asy || 0) + (((TP && TP.asy) || 0) - (AV.asy || 0)) * ft; AV.press = (AV.press || 0) + (((TP && TP.press) || 0) - (AV.press || 0)) * ft; } /* v395: thinking is a short glance aside, then back to you (it looked up the whole time) */
      { const fg = 1 - Math.exp(-dtm / 95); VC_GAZE.x += (gx - VC_GAZE.x) * fg; VC_GAZE.y += (gy - VC_GAZE.y) * fg; }
      qa(".vc-iris").forEach((g) => g.setAttribute("transform", "translate(" + VC_GAZE.x.toFixed(2) + " " + VC_GAZE.y.toFixed(2) + ")"));
      // brows: up when asking or excited, a lift on each beat, raised and soft while listening
      const kt = AV.kick ? now - AV.kick : 9e9, kick = kt < 440 ? Math.sin(Math.PI * kt / 440) : 0; /* v392: a soft rise and fall, not a jump */
      const bT = ({ joy: -6, excited: -7, ask: -8, warm: -2, listen: -5, think: -1 }[mood] || 0) - kick * 2.5 + (AV.kn || 0) * 1.6; /* v398: drawn together and down while thinking */ AV.bw = (AV.bw == null ? bT : AV.bw + (bT - AV.bw) * (1 - Math.exp(-dtm / 130)));
      { const hand = q(".vc-hand"); if (hand) { const want = !reduce && (VC.posed || VC.st) === "thinking" && VC.handOn && now - (VC.thinkT || now) > 2500 ? 1 : 0; /* v416: only on a long think */ AV.hand = (AV.hand || 0) + (want - (AV.hand || 0)) * (1 - Math.exp(-dtm / (want ? 420 : 160)));
        if (AV.hand < 0.01 && !want) AV.hand = 0; hand.setAttribute("opacity", Math.min(1, AV.hand * 1.6).toFixed(2));
        const hm = q(".vc-hand-m"); const side = VC.thinkSide || 1; if (hm && hm.dataset.s !== String(side)) { hm.dataset.s = String(side); hm.setAttribute("transform", side < 0 ? "matrix(-1 0 0 1 400 0)" : ""); }
        hand.setAttribute("transform", (AV.headT || "") + " translate(0 " + ((1 - AV.hand) * 70).toFixed(1) + ")"); } }
      const br = q(".vc-brows"); if (br) br.setAttribute("transform", "translate(0 " + AV.bw.toFixed(2) + ")");
      // smiling eyes: cheeks lift the lower lids when Profe is happy
      const ch = q(".vc-cheeks"); if (ch) ch.setAttribute("opacity", Math.max(0, Math.min(1, (smile - 4.6) / 3)).toFixed(2));
      // head and body: restrained, a little more while speaking; a slight tilt while listening; breathing
      if (!reduce) { const s = now / 1000, amp = c ? 1.3 : 0.6; avListenNod(now); const nodY = avNodY(now);
        // v245 thinking: the head tilts toward the side he looks to and the chin lifts (eased, so it never snaps)
        const thinkW = (VC.posed || VC.st) === "thinking" ? 1 : 0; AV.think = (AV.think || 0) + (thinkW - (AV.think || 0)) * (1 - Math.exp(-dtm / 480)); const th = AV.think;
        if (VC.st === "listening") { if (!AV.ltT || now > AV.ltT) { AV.ltT = now + 5000 + Math.random() * 3500; AV.ltW = (Math.random() < 0.7 ? 1 : -1) * (2 + Math.random() * 2.5); } } else AV.ltW = 0; AV.lt = (AV.lt || 0) + ((AV.ltW || 0) - (AV.lt || 0)) * (1 - Math.exp(-dtm / 900)); /* v398: an attentive tilt that changes side now and then */
        const rot = (Math.sin(s * 0.8) * 1.4 * amp + (VC.st === "listening" ? AV.lt : mood === "ask" ? -2.5 : 0) + (c ? Math.sin(s * 2.1) * 0.45 : 0)) * (1 - th) + th * (2.4 * (VC.thinkSide || 1) + Math.sin(s * 0.6) * 0.35) /* v416: ~2° not 5.5° */,
          ty = (Math.sin(s * 1.2) * 1.4 * amp + kick * 2.6 + nodY + (VC.st === "listening" ? 0.8 : 0) /* v398: leaning in a little */ + (mood === "joy" && c ? Math.abs(Math.sin(s * 5)) * -2 : 0)) * (1 - th) - th * 0.6; /* v395: chin lifts a little, not up to the ceiling */
        AV.headT = "translate(0 " + ty.toFixed(2) + ") rotate(" + rot.toFixed(2) + " 200 640)"; AV.rot = rot; AV.ty = ty; AV.br8 = Math.sin(s * 1.6);
        const hd = q(".vc-head"); if (hd) hd.setAttribute("transform", AV.headT);
        const bd = q(".vc-body"); if (bd) bd.setAttribute("transform", "translate(0 " + (Math.sin(s * 1.6) * 1.2).toFixed(2) + ")"); }
      if (reduce) { AV.rot = 0; AV.ty = 0; AV.br8 = 0; }
      // v381: the photo face follows the same signals (mouth, smile, brows, blink, gaze, head)
      if (PH.on) { const sd = VC.thinkSide || 1, th = AV.think || 0, ss = now / 1000;
        if (PH.hold) phFrame(now, PH.hold); else phFrame(now, { vk: AV.vk, vp: envMode && AV.vp ? AV.vp : null, h: m.h, w: m.w, sm: (smile - 4.4) / 5.6, br: -(AV.bw || 0) / 8, blink: t, gx: VC_GAZE.x / 7.5, gy: VC_GAZE.y / 7.5, speaking: !!c,
          roll: (AV.rot || 0) * Math.PI / 180, pitch: (AV.ty || 0) * 0.011, yaw: reduce ? 0 : (Math.sin(ss * 0.45) * 0.035 + VC_GAZE.x / 7.5 * 0.03) * (1 - th) + th * 0.045 * sd, ty: (AV.ty || 0) * 0.0006, breath: AV.br8 || 0, kn: AV.kn || 0, asy: AV.asy || 0, press: AV.press || 0 }); }
      VC_RAF = requestAnimationFrame(step);
    };
    VC_RAF = requestAnimationFrame(step);
  }
  window.__vcMouthH = () => AV.m.h;
  window.__vcGaze = () => ({ x: VC_GAZE.x, y: VC_GAZE.y });

  /* ---------- the call screen ---------- */
  const VC_IC = {
    mic: '<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    micoff: '<path d="M3 3l18 18M9 9v3a3 3 0 0 0 5.1 2.1M15 9.3V6a3 3 0 0 0-5.7-1.3M5 11a7 7 0 0 0 11.2 5.6M19 11a7 7 0 0 1-.6 2.8M12 18v3"/>',
    cc: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 10.5a2 2 0 1 0 0 3M16 10.5a2 2 0 1 0 0 3"/>',
    cam: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3z"/>',
    camoff: '<path d="M3 3l18 18M16 16H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2M10 6h4a2 2 0 0 1 2 2v4l6-3v10"/>',
    kb: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>',
    end: '<path d="M3 15.5c5-4.7 13-4.7 18 0l-2.4 2.4c-.5.5-1.3.5-1.8.1l-2-1.6c-.4-.3-.6-.8-.5-1.3l.3-1.6a12 12 0 0 0-5.2 0l.3 1.6c.1.5-.1 1-.5 1.3l-2 1.6c-.5.4-1.3.4-1.8-.1z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    video: '<rect x="2" y="6" width="14" height="12" rx="2.5"/><path d="m16 10.5 5.5-3.2v9.4L16 13.5z"/>',
  };
  const vcI = (k) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + VC_IC[k] + "</svg>";
  window.__vcBtn = () => (vcEnabled() ? '<button class="btn small vcbtn" data-act="vc-open" aria-label="Video call with Profe" title="Video call with Profe">' + vcI("video") + "</button>" : "");
  function vcRate() { return +vcP("rate", 1) || 1; }
  /* v373: the call speaks at the learner's real level (tools/CALL_LEVEL_SPEC.md). TS.clvl is shared with the chat panel:
     "" = Auto (lesson level, raised by how the learner speaks), a1…c2 = fixed, "open" = natural Spanish (C2 brief). */
  const LV_ORD = ["a1", "a2", "b1", "b2", "c1", "c2"];
  const lvMax = (a, b) => LV_ORD[Math.max(LV_ORD.indexOf(a), LV_ORD.indexOf(b))];
  function vcLvlMode() { const c = String((typeof TS !== "undefined" && TS.clvl) || ""); return c === "open" ? "open" : LV_ORD.includes(c) ? "fixed" : "auto"; }
  function vcLvlBase() { let l = "a2"; try { l = (S.last && S.last.l) || "a2"; } catch (e) {} return LV_ORD.includes(l) ? l : "a2"; }
  function vcLevel() { const m = vcLvlMode(); if (m === "open") return "c2"; if (m === "fixed") return TS.clvl; const H = VC.heard || {}; const base = vcLvlBase(); let l = base; if (H.lvl) l = lvMax(l, H.lvl); if (H.tdown) l = LV_ORD[Math.max(LV_ORD.indexOf(base), LV_ORD.indexOf(l) - H.tdown)]; /* v379 (FR-15): never below the lesson level */ if (H.down) l = LV_ORD[Math.max(0, LV_ORD.indexOf(l) - H.down)]; return l; }
  window.__vcLevel = () => (VC.on ? vcLevel() : null);
  function vcLvlLabel() { const m = vcLvlMode(), l = vcLevel().toUpperCase(); return m === "open" ? "Open" : m === "auto" ? "Auto " + l : l; }
  function vcLvlWhy() { const m = vcLvlMode(); if (m === "open") return "Open · natural Spanish, no simplifying"; if (m === "fixed") return "Fixed at " + TS.clvl.toUpperCase(); const H = VC.heard || {}; return "Now " + vcLevel().toUpperCase() + " · " + (H.lvl && LV_ORD.indexOf(H.lvl) > LV_ORD.indexOf(vcLvlBase()) ? "from how you speak" : "from your lessons"); }
  // what the learner's own Spanish shows (last five turns of 4+ words)
  const LV_CON = /\b(aunque|sin embargo|ya que|siempre que|de hecho|o sea|es decir|por lo tanto|a pesar de|en cambio|mientras que|puesto que|en cuanto|así que|por eso|además|incluso|en realidad|la verdad es que|depende de|dependiendo)\b/g;
  const LV_SUB = /\b(\w+(?:iéramos|áramos|ieran|aran|iera|ara|ieras|aras|iese|ase|ría|rías|ríamos|rían)|quiera|quieras|pueda|puedas|tenga|tengas|haya|hayas|sea|seas|vaya|vayas|haga|hagas|sepa|esté|estés|ojalá)\b/g;
  const LV_NOTSUB = /^(para|cara|clara|ahora|fuera|hora|mira|para|cora|sara|lara|tiara|vara|barra|guerra|tierra|sierra|perra|carrera|primera|tercera|manera|madera|bandera|cadera|escalera|frontera|mientras|ría|tía|día|guía|vía|cría|frías?|sería|.*(?:ería|goría|egría|logía|grafía|nomía|tría|ería|vería))$/;
  const LV_PER = /\b(ando|anda|andamos|estoy|está|estamos|estaba|sigo|sigue|seguimos|llevo|lleva|llevamos|voy|va|vamos)\s+\w+(ando|iendo|yendo)\b/g;
  const LV_COL = /\b(ahorita|o sea|pues|chévere|pana|vaina|bacano|chido|vale|tío|oye|mira|bueno pues|qué xopá|fren|ajá)\b/g;
  function vcHearLevel(t) {
    const H = VC.heard = VC.heard || { turns: [], lvl: "", down: 0, easy: 0, told: false };
    const q = String(t || "").toLowerCase();
    /* v379 (FR-15): three turns in a row with trouble («no entiendo», a 1–2 word answer to an open question) → one level easier */
    { const nw = q.split(/\s+/).filter(Boolean).length, openQ = /¿\s*(?:y\s+)?(?:qu[eé]|c[oó]mo|por qu[eé]|d[oó]nde|cu[aá]ndo|cu[aá]l(?:es)?|cu[aá]nt[oa]s?|qui[eé]n(?:es)?|de qu[eé]|a qu[eé]|con qui[eé]n|para qu[eé])(?![a-záéíóúñ])[^?]*\?\s*$/i.test(String(VC.lastPro || ""));
      const yn = /^(s[ií]|no|vale|ok|claro|bueno|yes)\W*$/i.test(q.trim());
      const trouble = VC_NU.test(q.trim()) || (openQ && nw <= 2 && !yn);
      if (trouble) { H.tr = (H.tr || 0) + 1; if (H.tr >= 3 && vcLvlMode() === "auto") { const b4 = vcLevel(); H.tr = 0; H.tdown = (H.tdown || 0) + 1; if (vcLevel() !== b4) { try { window.__vlog("call", "call level → " + vcLevel().toUpperCase() + " (three turns of trouble)"); } catch (e) {} vcSet(VC.st); } else H.tdown--; } }
      else if (nw >= 4) H.tr = 0; }
    if (/\b(más fácil|mas facil|más despacio|mas despacio|more simply|simpler|easier)\b/.test(q)) { H.easy++; if (H.easy >= 2 && vcLvlMode() === "auto") { H.easy = 0; H.down++; try { window.__vlog("call", "call level → " + vcLevel().toUpperCase() + " (asked for easier)"); } catch (e) {} vcSet(VC.st); } return null; }
    const w = q.split(/\s+/).filter(Boolean); if (w.length < 4 || (typeof looksEnglish === "function" && looksEnglish(q))) return null;
    H.turns.push(q); H.turns = H.turns.slice(-5); if (H.turns.length < 2) return null;
    const all = H.turns.join(" . "), avg = H.turns.reduce((n, x) => n + x.split(/\s+/).length, 0) / H.turns.length;
    const cnt = (re, bad) => (all.match(re) || []).filter((m) => !(bad && bad.test(m.trim()))).length;
    const con = cnt(LV_CON), sub = cnt(LV_SUB, LV_NOTSUB), per = cnt(LV_PER), col = cnt(LV_COL);
    const pts = (avg >= 6) + (avg >= 10) + (avg >= 14) + Math.min(2, con) + Math.min(2, sub) + Math.min(1, per) + Math.min(1, col);
    const lvl = pts >= 7 ? "c2" : pts >= 5 ? "c1" : pts >= 4 ? "b2" : pts >= 3 ? "b1" : pts >= 2 ? "a2" : "a1";
    if (vcLvlMode() !== "auto") return null;
    const before = vcLevel(); if (!H.lvl || LV_ORD.indexOf(lvl) > LV_ORD.indexOf(H.lvl)) H.lvl = lvl;
    const after = vcLevel(); if (after === before) return null;
    try { window.__vlog("call", "call level → " + after.toUpperCase() + " · heard " + Math.round(avg) + " words/turn, " + con + " connectors, " + sub + " subjunctive/conditional, " + per + " periphrases, " + col + " colloquial"); } catch (e) {}
    vcSet(VC.st);
    if (LV_ORD.indexOf(after) > LV_ORD.indexOf(before) && !H.told) { H.told = true; return "Hablas muy bien: voy a hablar más natural."; }
    return null;
  }
  window.__vcHearLevel = (t) => vcHearLevel(t); window.__vcLvl = () => ({ mode: vcLvlMode(), lvl: VC.on ? vcLevel() : null, heard: VC.heard, label: VC.on ? vcLvlLabel() : "" });
  function vcxHTML() {
    let face = ""; try { face = vcFace(); VC.audioOnly = false; } catch (e) { VC.audioOnly = true; }
    const rate = vcRate();
    /* v383 (learner's mock-up): header (logo, «Profe», level · Español, settings), a «Conectado · <look>» pill, Profe in a round
       portrait with a teal ring, a voice wave and what is happening («Profe está hablando»), a «Subtítulos en vivo» card with the
       speaker's name and «Toca para interrumpir» inside, then the six controls. The call's status words are Spanish (immersion);
       problem messages stay English. */
    return '<div class="vc-top"><span class="vc-logo" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path d="M9 5h15a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H13l-7 5v-5.4A6 6 0 0 1 3 19v-8a6 6 0 0 1 6-6Z"/></svg></span>' +
        '<span class="vc-who"><b>' + esc(pName()) + '</b><small class="vc-sub" id="vc-sub"></small><small class="vc-model" id="vc-model"></small></span>' +
        /* v415 (learner: «the top can be better organised and the video of Profe pushed up»): one header row — logo, name, the level ·
           Español · AI on one small line, the status pill, settings — so the portrait and the captions get the room */
        '<span class="vc-pill"><i class="vc-dot" aria-hidden="true"></i><span class="vc-st" id="vc-st" role="status" aria-live="polite"></span><span class="vc-time" id="vc-time">0:00</span></span>' +
        '<button class="vc-ibtn" data-act="vc-set" aria-label="Call settings">' + vcI("gear") + "</button></div>" +
      '<button type="button" class="vc-stage" data-act="vc-tap" aria-label="' + esc(pName()) + '. Tap to interrupt or to talk">' +
        (VC.audioOnly ? '<span class="vc-audio"><span class="vc-aav">' + esc(pName()[0]) + "</span><small>Audio only · the animation couldn’t load</small></span>" : '<span class="vc-face">' + face + '<span class="vc-thk" aria-hidden="true"><i></i><i></i><i></i></span></span>') + "</button>" +
      '<div class="vc-say" aria-hidden="true"><span class="vc-wave">' + "<i></i>".repeat(13) + '</span><span class="vc-saytx" id="vc-say"></span></div>' +
      '<video class="vc-self" id="vc-self" playsinline muted autoplay hidden aria-label="Your camera (only on your screen)"></video>' +
      '<div class="vc-bottom"><div class="vc-card"' + (VC.cc ? "" : ' data-off="1"') + '><div class="vc-cardh"><span class="vc-ccchip">' + vcI("cc") + "<b>Subtítulos " + (VC.cc ? "activados" : "desactivados") + '</b></span><button type="button" class="vc-enchip" role="switch" data-act="vc-en" aria-pressed="' + !TS.noEnLine + '" aria-checked="' + !TS.noEnLine + '" aria-label="English under what Profe says">English<i class="ensw" aria-hidden="true"></i></button></div>' + /* v455: the English switch is in the call too */
        '<div class="vc-fb" id="vc-fb" hidden aria-live="polite"></div>' + /* v398: ✓ right / ✗ to fix */
        '<div class="vc-q" id="vc-q" hidden></div><p class="vc-spk" id="vc-spk"></p>' + /* v455: what Profe just asked stays while you answer */
        '<div class="vc-cap" id="vc-cap" aria-live="off"' + (VC.cc ? "" : " hidden") + '><p class="vc-you" id="vc-you"></p><p class="vc-pro" id="vc-pro"></p><p class="vc-en" id="vc-en" lang="en" hidden></p></div>' +
        '<button type="button" class="vc-hint" id="vc-hint" data-act="vc-tap"></button></div>' + /* v380: the pill says «Tap to interrupt», so tapping it must interrupt */
        /* v379 (FR-19): type instead of speaking — hidden until tapped, or shown after two audio failures in a row */
        '<form class="vc-type" id="vc-type" hidden autocomplete="off"><input id="vc-tin" type="text" lang="es" enterkeyhint="send" placeholder="Escribe aquí…" aria-label="Type your answer to ' + esc(pName()) + '"><button type="submit" class="vc-tsend" data-act="vc-tsend" aria-label="Send">' + vcI("send") + "</button></form>" +
        '<div class="vc-bar" role="toolbar" aria-label="Call controls">' +
          '<button class="vc-b" data-act="vc-mute" aria-pressed="' + VC.muted + '" aria-label="' + (VC.muted ? "Unmute microphone" : "Mute microphone") + '"><i class="vc-glow" aria-hidden="true"></i>' + vcI(VC.muted ? "micoff" : "mic") + "</button>" +
          '<button class="vc-b" data-act="vc-cc" aria-pressed="' + VC.cc + '" aria-label="Captions ' + (VC.cc ? "on" : "off") + '">' + vcI("cc") + "</button>" +
          '<button class="vc-b vc-endb" data-act="vc-end" aria-label="End call">' + vcI("end") + "</button>" +
          '<button class="vc-b" data-act="vc-rate" aria-label="Speech speed ' + rate.toFixed(1) + '×"><b class="vc-rt">' + rate.toFixed(1) + "×</b></button>" +
          '<button class="vc-b" data-act="vc-cam" aria-pressed="' + !!VC.cam + '" aria-label="' + (VC.cam ? "Turn camera off" : "Turn camera on") + '">' + vcI(VC.cam ? "cam" : "camoff") + "</button>" +
          "</div></div>" + /* v389: no keyboard in calls (learner: «not seeing the need for a keyboard in the video chat») */
      '<div class="vc-sheet" id="vc-sheet" hidden></div>';
  }
  const vcMed = (k) => { const a = VC.metrics.slice(-20).map((x) => x[k] || 0).sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : 0; };
  function vcSheet() {
    const opt = (k, map, d) => '<div class="vc-opts" role="group">' + Object.entries(map).map(([v, [n]]) => '<button class="vc-o" data-act="vc-opt" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + (vcP(k, d) === v) + '">' + n + "</button>").join("") + "</div>";
    const ms = VC.metrics.slice(-20).map((x) => x.lat).filter((x) => x > 0).sort((a, b) => a - b), med = ms.length ? ms[Math.floor(ms.length / 2)] : null;
    return '<div class="vc-sh-in"><span class="vc-grab" aria-hidden="true"></span><div class="vc-sh-h"><b>Call settings</b><button class="vc-ibtn" data-act="vc-set" aria-label="Close settings">✕</button></div>' +
      (window.__gemHas && window.__gemHas() ? '<p class="vc-l">Conversation</p>' + opt("live", { on: ["Live"], off: ["Step by step"] }, "off") + '<p class="vc-note">Live: Profe hears your voice directly, answers like a person and you can talk over him. It uses Gemini 4 Live with your free key; your voice goes to Google, which may use it to improve its products. Exercises stay step by step: the app listens, then Profe answers.</p>' : "") + /* v451 */
      '<p class="vc-l">Captions</p>' + opt("txt", { all: ["Profe and me"], pro: ["Only Profe"], off: ["Off"] }, vcTxt()) +
      '<p class="vc-l">Level</p><div class="vc-opts" role="group">' + [["", "Auto · matches how you speak"], ["a1", "A1"], ["a2", "A2"], ["b1", "B1"], ["b2", "B2"], ["c1", "C1"], ["c2", "C2"], ["open", "Open · natural Spanish"]].map(([v, n]) => '<button class="vc-o" data-act="vc-opt" data-k="clvl" data-v="' + v + '" aria-pressed="' + (String((typeof TS !== "undefined" && TS.clvl) || "") === v) + '">' + n + "</button>").join("") + '</div><p class="vc-note vc-lvwhy">' + esc(vcLvlWhy()) + "</p>" +
      "<p class=\"vc-l\">Language</p>" + opt("lang", VC_LANG, "bilingual") +
      (window.PV_PHOTO ? '<p class="vc-l">Profe’s look</p>' + opt("look", { photo: ["Real person · photo"], drawn: ["Drawn"] }, "photo") : "") + /* v381 */
      '<p class="vc-l">Check what I said</p>' + opt("hear", { unsure: ["When Profe isn’t sure he heard you"], always: ["Always repeat it back"], off: ["Never"] }, "unsure") + /* v380 */
      '<p class="vc-l">Second listen (Gemini)</p>' + opt("second", { on: ["When the phone is unsure or loses words, Gemini listens again (your free key; short clips go to Google)"], off: ["Off — keep my voice on the phone"] }, "on") + /* v438 */
      "<p class=\"vc-l\">Corrections</p>" + opt("corr", VC_CORR, "every") +
      '<p class="vc-l">How Profe explains your answers</p>' + opt("expl", { en: ["In English · word by word"], es: ["In Spanish"] }, "en") + /* v397 */
      (/^(every|now)$/.test(vcP("corr", "every")) ? '<p class="vc-l">How many corrections</p>' + opt("cxn", { all: ["Every mistake, one by one"], one: ["One now, the rest at the end"] }, "all") +
        '<p class="vc-l">Let me fix it myself first</p>' + opt("cxp", { on: ["On · what I got right and a hint first"], off: ["Off · tell me the answer"] }, "on") : "") +
      '<p class="vc-l">English help for a repeated mistake</p>' + opt("enhelp", { "2": ["After 2 times"], "3": ["After 3 times"], off: ["Only when I ask"] }, "3") +
      '<p class="vc-l">Ringing when the call connects</p>' + opt("ring", { on: ["On"], off: ["Off"] }, "on") +
      '<p class="vc-l">Thinking out loud («A ver…», «Buena pregunta…»)</p>' + opt("fill", { on: ["On"], off: ["Off"] }, "on") +
      '<p class="vc-l">Interrupt Profe by speaking</p><div class="vc-opts"><button class="vc-o" data-act="vc-opt" data-k="barge" data-v="' + (vcP("barge", "off") === "on" ? "off" : "on") + '" aria-pressed="' + (vcP("barge", "off") === "on") + '">' + (vcP("barge", "off") === "on" ? "On · best with headphones" : "Off · tap Profe to interrupt") + "</button></div>" +
      '<p class="vc-note">Profe is an AI tutor, an animated character drawn on your phone. Your phone’s speech service turns your voice into text (on Android, Google’s); the app keeps no audio or video. Your camera, if you turn it on, is only shown to you: Profe can’t see it. The words of the call are saved in Profe › History, where you can delete them.</p>' +
      '<button class="vc-o vc-report" data-act="vc-report">Copy call report (to send to support)</button>' +
      (med != null ? '<p class="vc-note">This call: Profe starts answering about ' + (vcMed("total") / 1000).toFixed(1) + " s after you stop talking (" + (vcMed("eot") / 1000).toFixed(1) + " s waiting to be sure you’ve finished, " + (med / 1000).toFixed(1) + " s to answer · " + ms.length + " turns).</p>" : "") + "</div>";
  }
  /* v258 — a phone-like call. «Calling…» with a soft ringback (two tones, WebAudio, no files) while Profe's AI gets ready
     (Gemma loading into memory, or the first second of every call), then «Connected». When Claude stops working mid-call
     (credit, limit, busy, offline), a banner says why with «Add credit» / «Use free AI», the status shows «Reconnecting…»,
     then «Calling…» while Gemma loads in the background, then «Connected · Gemma», and Profe answers the same turn. */
  const RING = { ctx: null, on: false, tm: 0 };
  function vcRing(on) {
    if (!on) { const was = RING.on || RING.ctx; RING.on = false; clearTimeout(RING.tm); if (RING.ctx) { try { RING.ctx.close(); } catch (e) {} RING.ctx = null; } if (was) try { window.__vlog("call", "ring off, audio released"); } catch (e) {} return; }
    if (RING.on || vcP("ring", "on") === "off") return; RING.on = true;
    try { RING.ctx = RING.ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const beat = () => { if (!RING.on || !VC.on) { RING.on = false; return; } try { const c = RING.ctx, t0 = c.currentTime, g = c.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.045, t0 + 0.05); g.gain.setValueAtTime(0.045, t0 + 1.6); g.gain.linearRampToValueAtTime(0, t0 + 1.7); g.connect(c.destination);
        [440, 480].forEach((f) => { const o = c.createOscillator(); o.frequency.value = f; o.connect(g); o.start(t0); o.stop(t0 + 1.75); }); } catch (e) {}
      window.__vcRings = (window.__vcRings || 0) + 1; RING.tm = setTimeout(beat, 3600); };
    beat();
  }
  window.__vcRingOn = () => RING.on;
  function vcBanner(text, btns, cls) { const root = document.getElementById("vcall"); if (!root) return; let b = root.querySelector(".vc-banner"); if (!b) { b = document.createElement("div"); b.className = "vc-banner"; b.setAttribute("role", "alert"); root.appendChild(b); }
    b.className = "vc-banner" + (cls ? " " + cls : "");
    b.innerHTML = "<p>" + esc(text) + "</p>" + (btns ? '<div class="vc-bbtns">' + btns + "</div>" : "") + '<button class="vc-bx" data-act="vc-bclose" aria-label="Close">×</button>'; b.hidden = false; }
  // wait for Gemma to be ready: «Calling…» + ring while it loads, then «Connected»
  function vcAwaitPhoneAI(after) { const g0 = VC.gen, t0 = Date.now(); VC.awaiting = 1;
    const tick = () => { if (!VC.on || g0 !== VC.gen) { vcRing(false); VC.awaiting = 0; return; }
      const st = window.__natState; if (AV.speaking) { vcRing(false); VC.awaiting = 0; return; } // the answer already started
      if (st !== "loaded" && Date.now() - t0 < 120000) { if (VC.st !== "calling") vcSet("calling", "Gemma is getting ready on your phone…"); vcRing(true); setTimeout(tick, 400); return; }
      vcRing(false); VC.awaiting = 0; vcToast("Connected" + (window.__aiShort && window.__aiShort() ? " · " + window.__aiShort() : "")); if (VC.st === "calling" || VC.st === "aiswitch") vcSet("thinking"); if (after) after(); };
    tick(); }
  window.__vcKeyBad = (note) => { if (VC.on) vcBanner(note); }; /* v445: a refused key is said once */
  window.__vcAiSwitch = (why, canPhone, note) => { if (!VC.on) return;
    /* v459: the phone's AI is loaded and answers in under a second — no «Reconectando…», no ringing in the middle of the exercise */
    if (why === "busy" && canPhone && window.__natState === "loaded") return;
    vcBanner(note, (why === "credit" || why === "limit" ? '<button class="vc-bb" data-act="vc-credit">Add credit</button>' : "") + (canPhone && TS.engine === "api" ? '<button class="vc-bb" data-act="vc-free">Use free AI</button>' : ""));
    if (!canPhone) return; vcSet("aiswitch", "Switching to Gemma on your phone…"); setTimeout(() => { if (VC.on && VC.st === "aiswitch") vcAwaitPhoneAI(); }, 900); };
  window.__vcAiBack = () => { if (!VC.on) return; vcToast("Connected · " + (window.__aiShort ? window.__aiShort() : "Claude")); const b = document.querySelector("#vcall .vc-banner"); if (b) b.hidden = true; vcSet(VC.st); };
  function vcMicWait(on, quiet) { VC.micWait = !!on; const root = document.getElementById("vcall"); if (root) { if (on) root.dataset.mic = "wait"; else delete root.dataset.mic; }
    if (quiet) return;
    if (VC.st === "listening") { const h = document.getElementById("vc-hint"); if (h) h.textContent = on ? "Un momento… el micrófono se reinicia" : "Tu turno · habla ahora"; } const y = document.getElementById("vc-say"); if (y && VC.st === "listening") y.textContent = on ? "Un momento…" : VC_SAY.listening; }
  /* v396 (S24 recording: «PROFE · MATEO» above the learner's own «Hola mi nombre es tima» while Profe's first words had not come yet,
     since v395 hides each word until it is said): the label names whoever's words are on screen; once Profe's first word shows,
     the learner's line goes */
  function vcSpk() {
    const p = document.getElementById("vc-pro"), y = document.getElementById("vc-you"), box = document.getElementById("vc-cap"), k = document.getElementById("vc-spk");
    const proOn = VC.st !== "listening" && !!(p && (p.querySelector("span.said, span.on") || (!p.querySelector("span") && p.textContent.trim())));
    if (box) box.classList.toggle("pro-on", proOn);
    const you = VC.st === "listening" || (!proOn && !!(y && y.textContent.trim()));
    const kt = (you ? "Tú" : pName() + " · " + vcLook()).toUpperCase(); if (k && k.textContent !== kt) k.textContent = kt; try { vcAsked(); } catch (e) {}
  }
  /* v440 (Tab S9 FE 18 Dec 20:10:57: «Déjame pensar…» then 67 s of «thinking» until a tap): Profe never sits thinking for ever — after
     25 s with nothing said (and the phone's model not loading) the reply is dropped, he says so and listens again */
  function vcThinkWatch(st) { clearTimeout(VC.thinkWd); if (st !== "thinking") return; const g = VC.gen;
    VC.thinkWd = setTimeout(() => { if (!VC.on || VC.st !== "thinking" || g !== VC.gen) return; if (window.__natState === "loading") { vcThinkWatch("thinking"); return; }
      try { window.__vlog("call", "thinking for " + Math.round((window.__vcThinkMax || 25000) / 1000) + " s with no answer: Profe drops it and asks again"); } catch (e) {}
      VC.gen++; try { if (typeof tBusy !== "undefined" && tBusy && tCtl) tCtl.abort(); } catch (e) {} if (VC.tm) VC.tm.stall = (VC.tm.stall || 0) + 1;
      vcSay([["Perdona, se me ha ido la respuesta. ¿Me lo dices otra vez?", true]], () => vcListen()); }, window.__vcThinkMax || 25000); }
  function vcSet(st, hint) {
    try { const tn = performance.now(); if (st === "thinking" && VC.st !== "thinking") avNod("single"); if (st === "speaking" && VC.st === "thinking") { AV.kick = tn; VC.inhaleAt = tn; } else if (st === "speaking" && VC.st !== "speaking") VC.inhaleAt = tn; } catch (e) {} /* v398: «mm» nod when he starts thinking; «aha» brows and a breath in when he starts to speak */
    if (VC.micWait && st !== "listening") vcMicWait(false);
    if (VC.st !== st) try { window.__vlog("call", "state → " + st); } catch (e) {}
    if (VC.st !== st) vcThinkWatch(st);
    VC.st = st; const root = document.getElementById("vcall"); if (!root) return;
    root.dataset.state = st; const e = document.getElementById("vc-st"), on = /^(listening|speaking|thinking|muted)$/.test(st), lk = vcLook(); if (e) { const tx = on ? "Conectado" : (VC_ES[st] || "") /* v451: the look's name is over the captions; with it the pill and the line under «Profe» were both cut off */; if (e.textContent !== tx) e.textContent = tx; }
    { const y = document.getElementById("vc-say"); if (y) { const tx = VC_SAY[st] || ""; if (y.textContent !== tx) y.textContent = tx; } vcSpk();
      const sb = document.getElementById("vc-sub"); if (sb) { let lv = ""; try { lv = (vcLevel() || "").toUpperCase(); } catch (x) {} const ai = window.__aiShort ? window.__aiShort() : ""; const t2 = (lv ? lv + " · " : "") + "Español" + (ai ? " · " + ai : ""); if (sb.textContent !== t2) sb.textContent = t2; } }
    const mc = document.getElementById("vc-model"); if (mc) { const s = window.__aiShort ? window.__aiShort() : ""; let lv = ""; try { lv = vcLvlLabel(); } catch (e) {} const l = (lv ? lv + (s ? " · " : "") : "") + (s ? "powered by " + s : ""); /* v383: shown small under «B2 · Español» */ if (mc.textContent !== l) mc.textContent = l; }
    if (st !== "calling") vcRing(false);
    const h = document.getElementById("vc-hint"); if (h) h.textContent = hint != null ? hint : st === "speaking" ? "Toca para interrumpir" : st === "thinking" ? "Toca para interrumpir" : st === "listening" ? "Tu turno · habla ahora" : st === "paused" ? "Toca para hablar" : "";
  }
  const vcPlain = (t) => String(t || "").replace(/\*\*|__|`|#+\s/g, "").replace(/\[[^\]]*\]\([^)]*\)/g, "").replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "").replace(/\n+/g, " ").replace(/\s{2,}/g, " ").trim();
  const CAP = { gen: -1, text: "", n: 0 };
  /* v455 (learner 28 Dec: «the English on/off… was intended to help persons understand what Profe says in Spanish»): with English on,
     the sentence Profe is saying has its English under it, and it changes when he goes on to the next one. Known lines first, then the
     phone's own translator (free). His English sentences have nothing under them; English off = nothing at all. */
  const CEN = { k: -1, S: [] };
  function cenPlan() { const T = CAP.text, S = []; let w = 0; (T.match(/[^.!?…]+[.!?…»)"”]*|[.!?…]+/g) || []).forEach((x) => { const n = avWords(x).length; if (!n) return; S.push({ a: w, b: w + n, t: x.trim(), en: "" }); w += n; });
    CEN.S = S.map((x) => { const o = CEN.S.find((y) => y.t === x.t); if (o) { o.a = x.a; o.b = x.b; return o; } return x; });
    if (!TS.noEnLine) CEN.S.forEach((x) => { if (x.asked) return; x.asked = 1; let es = false; try { es = /[¿¡]/.test(x.t) || (isSpanish(x.t) && !(window.__isEnTurn && window.__isEnTurn(x.t))); } catch (e) {} if (!es || !window.__psEnglish) return; window.__psEnglish(x.t, (en) => { x.en = en; cenShow(CEN.k); vcAsked(); }); }); }
  function cenShow(k) { const el = document.getElementById("vc-en"); if (!el) return; if (VC.st === "listening") { el.hidden = true; return; } CEN.k = k; const x = CEN.S.find((y) => k >= y.a && k < y.b), en = !TS.noEnLine && VC.cc && x ? x.en : ""; if (el.textContent !== en) el.textContent = en; el.hidden = !en; }
  /* while the learner answers, what Profe just asked stays above their words, with its English when the switch is on */
  function vcAsked() { const q = document.getElementById("vc-q"), p = document.getElementById("vc-pro"); if (!q) return; const S = CEN.S, on = VC.cc && VC.st === "listening" && S.length && !(p && p.textContent.trim() && p.offsetParent);
    if (!on) { if (!q.hidden) q.hidden = true; return; } const x = [...S].reverse().find((y) => /\?/.test(y.t)) || S[S.length - 1], en = !TS.noEnLine && x.en ? x.en : "", h = '<b>' + esc(x.t) + "</b>" + (en ? '<span lang="en">' + esc(en) + "</span>" : "");
    if (q.dataset.sig !== h) { q.dataset.sig = h; q.innerHTML = h; } q.hidden = false; const e = document.getElementById("vc-en"); if (e) e.hidden = true; }
  window.__vcEnUI = () => { const b = document.querySelector("#vcall .vc-enchip"); if (b) { b.setAttribute("aria-pressed", String(!TS.noEnLine)); b.setAttribute("aria-checked", String(!TS.noEnLine)); } if (!TS.noEnLine) cenPlan(); cenShow(CEN.k); vcAsked(); if (b) vcToast(TS.noEnLine ? "English off · solo español" : "English on · under what Profe says"); };
  function capAdd(t) { // a new spoken part: add it to this turn's caption, return the index of its first word
    t = vcPlain(t); if (!t) return CAP.n;
    if (CAP.gen !== VC.gen) { CAP.gen = VC.gen; CAP.text = ""; CAP.n = 0; }
    const at = CAP.n; if (CAP.text.endsWith(t)) return Math.max(0, CAP.n - avWords(t).length); // the same part again ("repeat")
    if (!CAP.text) { CEN.S = []; cenShow(-1); }
    CAP.text = CAP.text ? CAP.text + " " + t : t; CAP.n = avWords(CAP.text).length; capPaint(); try { cenPlan(); } catch (e) {} return at;
  }
  /* v398: the ✓ / ✗ panel of a teaching reply (from trdMark); cleared by the next reply without one, the next turn, or the end of the call */
  /* v400 (learner, 10 Dec 10:11, screenshot: «Right · ¡Eso es! duelen…» — «when it says right I think my whole sentence is correct; prefer
     those structures don't remain on screen but move up and out of view to make space for what is said after»):
     - a fully correct answer is its own row, «✓ All correct», gold-green; a partly right one says «You got right»;
     - the panel slides up and fades out once Profe moves on (his «Try again / Next one» piece starts: `__vcFbOut`), when he starts
       listening, or after 14 s at most. */
  let FBT = null, FBW = null;
  function vcFbOut(ms) { if (window.__fbKeep) return; const el = document.getElementById("vc-fb"); if (!el || el.hidden || el.classList.contains("vc-fb-out")) return; clearTimeout(FBT);
    FBT = setTimeout(() => { fbSync(Infinity); el.classList.add("vc-fb-out"); fbCard(0); setTimeout(() => { if (el.classList.contains("vc-fb-out")) { el.hidden = true; el.innerHTML = ""; el.classList.remove("vc-fb-out"); } }, 750); }, Math.max(el.querySelector(".vc-fball") ? 2200 - (Date.now() - (el.__at || 0)) : 0, ms || 0)); }
  window.__vcFbOut = vcFbOut;
  /* v455: each row of the panel opens when Profe says it and the one being said is lit; the running caption steps aside meanwhile, so the
     same words are never on the screen twice */
  const fbK = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "");
  const fbCard = (on) => { const c = document.querySelector("#vcall .vc-card"); if (c) c.classList.toggle("fbon", !!on); };
  function fbSync(k) { const el = document.getElementById("vc-fb"); if (!el || el.hidden || !el.__k) return; const said = k === Infinity ? null : fbK((CAP.text.match(/[\p{L}\d'’]+/gu) || []).slice(0, k + 1).join(" ")); const R = [...el.children]; let last = -1;
    R.forEach((r, i) => { const key = el.__k[i] || ""; if (said == null || !key || said.includes(key)) last = Math.max(last, i); });
    if (last > (el.__last == null ? -1 : el.__last)) { el.__last = last; R.forEach((r, i) => { r.classList.toggle("fbw", i > last); r.classList.toggle("fbnow", i === last && said != null); }); try { R[last].scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) {} } }
  function vcFb(fb) { const el = document.getElementById("vc-fb"); if (!el) return; clearTimeout(FBT); clearInterval(FBW); el.classList.remove("vc-fb-out");
    if (!fb || (!fb.all /* v456: a short «¡Eso es! All correct.» has nothing after it, and its row never showed */ && !fb.right && !(fb.fixes || []).length)) { el.hidden = true; el.innerHTML = ""; fbCard(0); return; }
    const q = (t) => esc(String(t)).replace(/«([^»]+)»/g, "<q>«$1»</q>").replace(/\u0001(.*)$/, '<small class="vc-fben" lang="en">$1</small>'), on = !window.__psOn || window.__psOn(), LB = on ? ["All correct", "You got right", "Look again"] : ["Todo correcto", "Está bien", "Míralo otra vez"]; /* v460: the learner's language; a hint, not «To fix» */
    el.innerHTML = (fb.all ? '<div class="vc-fbr vc-fball"><i aria-hidden="true">✓</i><span><b>' + LB[0] + '</b>' + (fb.right ? " · " + q(fb.right.replace(/\.\s*$/, "")) : "") + "</span></div>"
      : fb.right ? '<div class="vc-fbr"><i aria-hidden="true">✓</i><span><b>' + LB[1] + '</b> · ' + q(fb.right.replace(/\.\s*$/, "")) + "</span></div>" : "") + (fb.fixes || []).map((x, k) => '<div class="vc-fbx"><i aria-hidden="true">' + (k + 1) + "</i><span><b>" + (window.__hintOff ? "To fix" : LB[2]) + "</b> · " + q(x.replace(/\.\s*$/, "")) + "</span></div>").join("");
    el.hidden = false; el.__at = Date.now(); el.__k = (fb.all ? [fb.right ? fbK(fb.right).slice(0, 9) : ""] : fb.right ? [fbK(fb.right).slice(0, 9)] : []).concat((fb.fixes || []).map((x) => fbK(String(x).split("\u0001")[0]).slice(0, 12))); el.__last = null; [...el.children].forEach((r) => r.classList.add("fbw")); if (fb.now) fbSync(Infinity); /* live conversation: the correction arrives with or after the words, so it is simply shown beside the caption */ else if (VC.cc) fbCard(1); const t0 = Date.now(); let spoke = false;
    FBW = setInterval(() => { if (el.hidden) { clearInterval(FBW); return; } const st = VC.st; if (st === "speaking") spoke = true; if ((spoke && st === "listening") || Date.now() - t0 > (spoke ? 13000 : 6000)) fbSync(Infinity);
      if ((spoke && st === "listening") || Date.now() - t0 > 14000) { clearInterval(FBW); vcFbOut(st === "listening" ? 1200 : 0); } }, 250); }
  window.__vcFb = (fb) => { try { vcFb(fb); } catch (e) {} };
  function capPaint() {
    const p = document.getElementById("vc-pro"); if (!p) return; let h = "", last = 0, k = 0; const re = /[\p{L}\d'’]+/gu; let m;
    /* v395 (learner: «the call always starts with the words already there»): each word, with the punctuation around it, is its own
       span and stays invisible (.fut) until the voice reaches it — the caption builds up as Profe talks, like live subtitles */
    const ws = []; while ((m = re.exec(CAP.text))) ws.push([m.index, m.index + m[0].length]);
    ws.forEach(([a, b], j) => { const pre = j === 0 ? CAP.text.slice(0, a) : "", post = CAP.text.slice(b, j + 1 < ws.length ? ws[j + 1][0] : CAP.text.length);
      const said = p.querySelector('span[data-w="' + j + '"].said, span[data-w="' + j + '"].on'); h += '<span data-w="' + j + '" class="' + (said ? "said" : "fut") + '">' + esc(pre + CAP.text.slice(a, b) + post) + "</span>"; });
    if (!ws.length) h = esc(CAP.text); p.innerHTML = h; capMark(AV.cur); vcSpk();
  }
  function capMark(c) {
    const p = document.getElementById("vc-pro"); if (!p || !c || c.capOff == null) return; const k = c.capOff + c.wi;
    try { if (CEN.k !== k) cenShow(k); fbSync(k); } catch (e) {} /* v455 */
    const ons = p.querySelectorAll("span.on"); if (ons.length === 1 && +ons[0].dataset.w === k) return; ons.forEach((x) => x.classList.remove("on")); // v239: exactly one lit word
    p.querySelectorAll("span:not(.said)").forEach((x) => { if (+x.dataset.w < k) { x.classList.add("said"); x.classList.remove("fut"); } });
    const sp = p.querySelector('span[data-w="' + k + '"]'); if (!sp) return; sp.classList.add("on"); sp.classList.remove("fut"); vcSpk();
    const box = document.getElementById("vc-cap"); if (box && !box.__user) { const y = sp.offsetTop - box.clientHeight * 0.35; box.scrollTop = Math.max(0, y); }
  }
  function vcCapYou(fin, im) { const y = document.getElementById("vc-you"); if (!y) return; if (!fin && !im) { y.textContent = ""; return; }
    y.innerHTML = esc(fin) /* v389: the «TÚ» label already says who */ + (im ? ' <span class="vc-prov" title="still listening">' + esc(im) + "</span>" : ""); vcSpk(); }
  /* v420: the learner's line shows the words that were graded; the phone's own spelling of a word is marked (tap-free, a dotted line,
     «the phone wrote …» as its title) so the screen never shows one thing while Profe marks another */
  window.__vcYouShow = (shown, pairs) => { const y = document.getElementById("vc-you"); if (!y) return; let h = esc(String(shown || ""));
    (pairs || []).forEach(([w, m]) => { const em = esc(m); h = h.replace(new RegExp("(^|\\s)" + em.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?=\\s|$)"), "$1<span class=\"vc-fixw\" title=\"the phone wrote «" + esc(w) + "»\">" + em + "</span>"); });
    y.innerHTML = h; y.dataset.fixed = "1"; vcSpk(); };
  function vcCap(you, pro) { if (you != null) { const y = document.getElementById("vc-you"); if (y) y.textContent = you || ""; } if (pro != null) { CAP.gen = VC.gen; CAP.text = vcPlain(pro); CAP.n = avWords(CAP.text).length; capPaint(); } vcSpk(); }
  function vcOnSpeak(u) {
    if (!VC.on || (u && u.__filler)) return; /* v403: a thinking filler: still thinking */ vcHoldStop(); vcSet("speaking");
    if (VC.tTurn) { const ans = Date.now() - VC.tTurn; VC.metrics.push({ lat: ans, eot: VC.eot || 0, total: ans + (VC.eot || 0), t: Date.now() }); if (VC.metrics.length > 60) VC.metrics.shift(); VC.tTurn = 0; }
    if (vcP("barge", "off") === "on" && !VC.muted && !(u && u.__nv)) vcBargeOn(); /* v451: the natural voice plays through the page: a second microphone would stop it (Android); tap to interrupt, or use Live conversation */
  }

  /* ---------- the conversation loop ---------- */
  function vcStopMic() { if (window.__lv) window.__lv.pause(); vcHoldStop(); const r = VC.rec; VC.rec = null; if (r) { try { r._vcDead = 1; r.abort(); } catch (e) {} } clearTimeout(VC.qT); clearTimeout(VC.sT); }
  function vcQuietThen(fn) { // wait until Profe has finished speaking (all queued parts), then go on
    const g = VC.gen; let quiet = 0; clearInterval(VC.qi);
    VC.qi = setInterval(() => { if (!VC.on || g !== VC.gen) return clearInterval(VC.qi); let sp = false; try { sp = speechSynthesis.speaking || speechSynthesis.pending; } catch (e) {} if (AV.speaking || AV.q > 0 || sp || (typeof tBusy !== "undefined" && tBusy) || (window.__spkBusy && window.__spkBusy()) || (AV.pendQ && AV.pendQ.length)) quiet = 0; else quiet++; const andr = !!(window.AndroidTTS || window.AndroidSTT); if (quiet === 1) { try { window.AndroidSTT && AndroidSTT.prime && AndroidSTT.prime(); } catch (e) {} } /* v431: the phone starts keeping the microphone's audio as soon as Profe is quiet */
      /* v431 (learner 15 Dec: «the time it takes for my mic to open after Profe speaks is too long; my first words get truncated»; Tab S9 FE
         log: 1.2–1.5 s from Profe's last word to the mic). v261 waited 1.2 s of quiet + 1 s after the last sentence because Android left
         gaps between streamed sentences; since v392 the streaming speaker counts every piece it handed to the phone (`__spkBusy` stays
         true until the last one has ended and the reply is finished), so a gap is no longer «quiet». 0.3 s is enough now. */
      if (quiet >= 2 && (!andr || Date.now() - (AV.lastEnd || 0) > 300)) { clearInterval(VC.qi); fn(); } }, 150);
  }
  function vcLang() { const es = typeof sttLang === "function" ? sttLang() : "es-US";
    /* v398: after «Which word? Say just the English word» the next turn is heard in ENGLISH (Spanish as the second language when the phone can do both) */
    if (window.__vcEnOnce) { try { window.__vlog("call", "mic in English for the asked word"); } catch (e) {} return window.AndroidSTT && window.AndroidSTT.multiLang ? "en-US|" + es : "en-US"; }
    return window.AndroidSTT && window.AndroidSTT.multiLang ? es + "|en-US" : es; }
  // v235 end of turn, tuned for language learners: how long a silence must last before Profe answers.
  // A sentence that is clearly unfinished (ends on «pero», «and», «porque», «the», «um»…, a comma, or is still only provisional
  // text from the recogniser) waits much longer; after «wait / espera» Profe is extra patient for half a minute.
  const VC_OPEN_END = /(?:^|\s)(?:y|e|o|u|ni|pero|porque|que|qué|si|cuando|como|donde|de|del|a|al|en|con|sin|para|por|el|la|los|las|un|una|mi|tu|su|muy|más|es|está|estoy|soy|tengo|quiero|hay|and|but|or|because|so|the|a|an|to|of|in|with|for|my|your|is|was|i|it|that|if|um+|uh+|eh+|em+|mm+|este|pues|bueno|o sea|like|well|i mean|you know)$/i;
  // v302 (S24 log: «ayer yo» was answered after 1.5 s): a longer sentence stopping on a pronoun, «no», «ya», «también»… is
  // unfinished too — but a one-word answer («no», «yo», «ya») is complete
  const VC_OPEN_END2 = /\s(?:yo|tú|tu|él|ella|nosotros|nosotras|ellos|ellas|usted|ustedes|me|te|se|le|les|lo|nos|no|también|ya|entonces|después|luego|we|they|he|she)$/i;
  function vcEot(t, isFinal) {
    /* v377 (S24, 7 Dec: «Profe video does not give sufficient time for me to talk. It should give as much time as the role-play
       exercises»): the call waited 1.1 s after the last words (v237 shortened it); role-plays wait 3 s (the learner's «pause before
       Profe answers», TS.waitMs) + 1 s for a word or two + 2.5 s when the sentence goes on, up to 9 s. The call now uses the same
       rule (endWait); a trailing «.» is the recogniser's punctuation, so it is judged without it, as before. */
    t = String(t || "").trim(); const n = (t.match(/\S+/g) || []).length, ev = !window.__sttEvOn || window.__sttEvOn(), tt = ev ? t.replace(/\.+$/, "") : t;
    if (window.__eotFast) { /* tests only (h.js): the pre-v377 waits, so tests written around them stay fast; sCALL17 checks the real ones */ let f = isFinal ? (/[?!]$/.test(t) ? 800 : /\.$/.test(t) ? 900 : 1100) : 1700; if (n <= 2) f += 400; if ((VC_OPEN_END.test(tt.replace(/[.,;:!?…]+$/, "")) || (n >= 2 && VC_OPEN_END2.test(tt.replace(/[.,;:!?…]+$/, "")))) && !/[.?!]$/.test(tt)) f += 1300; else if (/[,…-]$/.test(tt)) f += 600; if ((VC.patient || 0) > Date.now()) f += 2500; return f; }
    let w = window.__endWait ? window.__endWait(tt) : 3000;
    if (/[?!]$/.test(t) && n >= 3) w -= 500; // a clear question or exclamation ends the sentence
    if (n >= 2 && VC_OPEN_END2.test(tt.replace(/[.,;:!?…]+$/, "")) && !/[.?!]$/.test(tt) && !(window.__endWait && window.__endWait(tt) >= 5000)) w += 1300;
    if (!isFinal) w += 500; // still provisional: the phone usually sends the final words first
    if ((VC.patient || 0) > Date.now()) w += 2500;
    /* v410 (Tab S9 FE call 11 Dec: «too many stops and starts… delayed speech»; Profe answered 3–5.5 s after the last word, then the
       AI needed 1–8 s more): in open conversation, a finished sentence or a short complete answer («una hora», «mi día») that the
       phone has finalised gets max(1.8 s, the learner's wait − 1 s) = 2 s by default. Unfinished turns (ending on «y», «pero»,
       «porque», «eh», «bueno», a pronoun, a comma…), exercises, corrections and «espera» keep the longer waits. */
    try { const exer = (typeof tCur !== "undefined" && tCur && ((tCur.trd && !tCur.trd.done) || (tCur.drill && !tCur.drill.done))) || (window.__drillOn && window.__drillOn()) || (window.__cx && window.__cx.on && window.__cx.on());
      const open = (window.__eotOpen ? window.__eotOpen(tt) : false) || VC_OPEN_END.test(tt.replace(/[.,;:!?…]+$/, "")) || (n >= 2 && VC_OPEN_END2.test(tt.replace(/[.,;:!?…]+$/, ""))) || /[,…-]$/.test(tt);
      if (isFinal && !exer && !open && !((VC.patient || 0) > Date.now()) && !window.__eotFast) { const quick = Math.max(1800, (TS.waitMs || 3000) - 1000); if (w > quick) { w = quick; VC.eotQuick = 1; } } } catch (e) {}
    return Math.max(1500, Math.min(w, 11000));
  }
  window.__vcEot = vcEot;
  function vcListen(seed) {
    if (!seed && (AV.speaking || AV.q > 0 || (window.__spkBusy && window.__spkBusy()))) { vcQuietThen(() => vcListen()); return; } // v260
    vcRing(false); // v259: never open the mic while the ring's audio is still held (Android's recogniser couldn't start)
    if (!VC.on || VC.paused) return;
    if (VC.typing) { vcSet("listening", "Type your answer, or tap ⌨ again to talk"); return; } // v379 (FR-19)
    if (document.hidden) { try { window.__vlog("call", "not listening: the app is in the background (it listens again when you come back)"); } catch (e) {} return; } // v377
    /* v451: in the free conversation, Live (opt-in): Gemini hears the learner and answers directly; exercises stay the app's */
    if (!seed && !VC.muted && window.__lv && (window.__lv.on() || window.__lv.want())) { VC.listenAt = Date.now(); if (VC.askName) VC.askName = 0; if (!window.__lv.on()) vcStopMic(); window.__lv.go(); return; }
    // v302 (S24 log 18:27): the learner often answers the moment Profe stops; the interrupt-by-voice mic is still open then.
    // Closing it and opening a new one lost what was in flight («estoy bien hoy» → «bien hoy»), so the turn takes that same
    // session over: finals heard before now are skipped (his own words; anything of the learner's in them becomes the seed).
    let adopt = null;
    if (!seed && VC.rec && VC.rec._barge && !VC.rec._vcDead && !IS_IOS) { adopt = VC.rec; adopt._barge = 0; adopt._skip = adopt._nf || 0;
      if (adopt._ftxt && Date.now() - (adopt._t || 0) < 4000) { const sd = vcOwnSeed(adopt._ftxt); /* finals only: a partial still in progress goes on in this same session */ if (sd) { seed = sd; VC.heardAt = adopt._t; VC.barged = true; try { window.__vlog("call", "kept what the learner said as Profe finished: «" + sd.slice(0, 60) + "»"); } catch (x) {} } }
      vcHoldStop(); clearTimeout(VC.qT); clearTimeout(VC.sT); }
    else vcStopMic();
    if (!VC.primed && window.__natPrime) { try { VC.primed = !!window.__natPrime("start"); } catch (e) {} } /* v410: the phone's AI reads Profe's brief while the learner answers, not on their first real turn */
    if (VC.preloadAt === 1) { VC.preloadAt = 0; setTimeout(() => { try { if (VC.on && window.__natState !== "loaded" && window.AndroidLLM && AndroidLLM.preload && !(window.__TB && window.__TB() === "api")) { /* v257: not when Claude is the brain (2 GB for nothing; loading it during calls caused the restarts) */ window.__vlog("ai", "loading the model after the greeting"); AndroidLLM.preload(); } } catch (e) {} }, 1200); }
    if (VC.muted) { vcSet("muted", "You’re muted. Tap the mic to talk."); return; }
    if (!CAN_MIC) { vcSet("paused", "This browser can’t listen. Use Chrome on Android or Safari on iPhone."); return; }
    const r = adopt || new SR(); VC.rec = r; VC.listenAt = Date.now(); /* v433 */ if (!adopt) { r.lang = vcLang(); r.continuous = !IS_IOS; r.interimResults = true; } try { window.__sttEvSync && window.__sttEvSync(); } catch (e) {}
    let fin = seed || "", live = seed || "", done = false; const g = VC.gen; const skip = adopt ? adopt._skip || 0 : 0;
    const finish = (text) => { if (done) return; done = true; VC.cut = r.__cut || 0; VC.cutMs = r.__cutMs || 0; VC.cutTail = r.__cutTail || 0; /* v393 */ /* v384; v392 how much */ try { if (text && window.__sttTurn) window.__sttTurn(String(text).trim(), r.__evs, "call"); } catch (e) {} VC.eot = VC.lastHeard ? Date.now() - VC.lastHeard : 0; try { const tx = String(text || "").trim(); if (tx) window.__vlog("call", "end of turn " + VC.eot + " ms after the last words" + (r.__spX ? " (waited " + r.__spX + "× while the phone heard speech)" : "") + "; last final ends «" + tx.slice(-12) + "»"); } catch (e) {} /* v348 */ clearTimeout(VC.qT); clearTimeout(VC.sT); if (VC.rec === r) VC.rec = null; try { r._vcDead = 1; r.abort(); } catch (e) {} if (!VC.on || g !== VC.gen) return;
      text = String(text || "").trim(); if (text) { VC.empties = 0; VC.askedRep = false; VC.lostN = 0; vcTurn(text); } else { VC.empties++; if (VC.empties === 2) vcTypeShow(false); if (VC.empties >= 3) vcSet("paused", "Still there? Tap Profe to talk."); else vcListen(); } };
    // the learner's turn ends after a pause; learners pause more, so short or unfinished sentences get longer
    const wait = (t, isFinal) => vcEot(t, isFinal);
    // v381: the phone restarted its listening (or the guard reopened it): not green until it is really listening again
    r.onreopen = () => { if (r._vcDead || !VC.on) return;
      /* v433 (15 Dec 18:28:07–27: 20 s of mic restarts and not a word from Profe): after 8 s of listening with no speech, one gentle line */
      if (vcAware() && !VC.presSaid && Date.now() - (VC.listenAt || Date.now()) > (window.__vcPresMs || (window.__drillOn && window.__drillOn() ? 20000 : 8000)) /* v450: in an exercise the learner is thinking (24 Dec: he started just as Profe said «Te escucho», and was lost) */ && !String(live || "").trim() && !((r.__spAt || 0) > (VC.listenAt || 0)) && g === VC.gen) {
        VC.presSaid = 1; try { window.__vlog("call", "aware · mic trouble and silence: «Te escucho»"); } catch (e) {} r._vcDead = true; vcStopMic(); VC.lastPro = VC.lastPro || ""; vcSay([["Te escucho. Cuando quieras.", true]], () => vcListen()); return; }
      /* v383 (S24 log 8 Dec 19:56:11–23: three answers of 1.3–3.1 s, each ended by the phone with «no match» (error 7) and a silent
         restart — the learner's speech was lost three times and the call was ended). Speech that ends in a restart with no words is
         counted and Profe asks at once; the second time in a turn he also offers the keyboard. */
      const now = Date.now(), dur = r.__spDur || 0;
      const lostNow = r.__lostGo === 1 || (r.__spEnd && now - r.__spEnd < 1500 && dur >= 600 && !((r.__resAt || 0) > (r.__spAt || 0)));
      /* v388 (S24 call 9 Dec 03:49:49, 03:52:15: «it is rushing me… give some time to respond before interrupting»): the phone lost the
         first 0.7–0.8 s of an answer and Profe said «Perdona, no te he oído» at once, over the learner who was just starting. Now he
         waits 3.5 s: if they go on, the turn carries on; only silence brings the question. (A short «sí» after a yes/no check and the
         name step keep their own handling.) */
      if (lostNow && !r.__lostGo && !String(live || "").trim() && !done && !(dur <= 1800 && (VC.askName === "confirm" || (VC.hc && VC.hc.text))) && !(VC.askName === 1 || VC.askName === 2)) {
        r.__lostGo = 2; const at = Date.now(); try { window.__vlog("call", "the phone lost " + (dur / 1000).toFixed(1) + " s of speech: waiting 3.5 s for the learner to go on"); } catch (e) {}
        clearTimeout(VC.lwT); VC.lwT = setTimeout(() => { if (done || r._vcDead || !VC.on || g !== VC.gen) return; if ((r.__spAt || 0) > at || String(live || "").trim()) { r.__lostGo = 0; return; } r.__lostGo = 1; r.__spDur = dur; r.onreopen(); }, 3500);
        vcMicWait(true); return; }
      if (lostNow && !String(live || "").trim() && !done) { r.__lostGo = 0;
        VC.lostN = (VC.lostN || 0) + 1; try { window.__vcm && window.__vcm("nm"); window.__vlog("call", "the phone heard " + (dur / 1000).toFixed(1) + " s of speech and returned no words (no match, " + VC.lostN + "× this turn): Profe asks again"); } catch (e) {}
        done = true; clearTimeout(VC.qT); clearTimeout(VC.sT); clearTimeout(VC.nhT); VC.askedRep = true; if (VC.rec === r) VC.rec = null; try { r._vcDead = 1; r.abort(); } catch (e) {}
        /* v384 (Tab S9 FE log 21:30:43, 21:31:57: a short «sí» to «¿Te llamas Timar?» / «¿Dijiste…?» came back as «no match» twice and the
           name took four extra turns): a short reply lost right after a yes-or-no check of what Profe heard is taken as «sí» — said out
           loud, so a «no» can still correct it */
        if (dur <= 1800 && ((VC.askName === "confirm" && !vcNameEn(VC.nameGuess)) || (VC.hc && VC.hc.text))) { try { window.__vlog("call", "short reply lost after a yes/no check: taken as «sí»"); } catch (e) {} VC.lostN = 0; setTimeout(() => { if (VC.on && g === VC.gen) vcTurn("sí"); }, 50); return; }
        /* v385 (Tab S9 FE log 22:25:30–50: the name was lost three times and Profe said the same line twice; the call was ended):
           while asking the name, the keyboard comes at once with «me llamo…» (a longer phrase is heard better), and after two losses
           Profe carries on without the name */
        if (VC.askName === 1 || VC.askName === 2) { try { vcTypeShow(false); } catch (e) {}
          if (VC.lostN >= 2) { VC.askName = 0; VC.lostN = 0; try { window.__vlog("call", "name lost twice: carrying on without it"); } catch (e) {} vcSay([["No pasa nada, me lo dices luego. ¿De qué quieres hablar hoy?", true]], () => vcListen()); return; }
          vcSay([["Perdona, no te he oído. Dime «me llamo» y tu nombre, despacio.", true]], () => vcListen()); return; }
        /* v385 (22:20:37–55: «iban» lost three times — single words are what the phone loses most): the 2nd loss asks for a short
           phrase instead of a lone word, the 3rd asks to type, never the same line twice */
        if (VC.lostN >= 3) { try { vcTypeShow(false); } catch (e) {} vcSay([["Sigo sin oírte bien. Dilo otra vez en una frase, despacio, por favor.", true]], () => vcListen()); }
        else if (VC.lostN >= 2) { try { vcTypeShow(false); } catch (e) {} vcSay([["Tu teléfono no me deja oírte bien. A tu teléfono le cuestan las palabras sueltas: dilo en una frase corta.", true]], () => vcListen()); }
        else { if (vcSecondOk() && dur >= 500) { const g1 = g; try { vcSet("thinking"); } catch (e) {} vcSecond(dur + 900, "", "the phone returned no words").then((t2) => { if (!VC.on || g1 !== VC.gen) return; if (t2) { VC.lostN = 0; vcTurn(t2); } else vcSay([["Perdona, no te he oído. ¿Puedes repetirlo?", true]], () => vcListen()); }); return; } /* v438 */
          vcSay([["Perdona, no te he oído. ¿Puedes repetirlo?", true]], () => vcListen()); }
        return; }
      /* v384 (21:33:55: «que continúe el buen» lost between «Ojalá» and «tiempo este fin de semana», then the retry was marked wrong):
         speech lost while the turn already has words, or the phone restarting just as speech began, marks the turn as cut */
      if ((r.__spOn && now - (r.__spAt || now) < 2500) || (r.__spEnd && now - r.__spEnd < 1500 && dur >= 500 && !((r.__resAt || 0) > (r.__spAt || 0)))) { r.__cut = (r.__cut || 0) + 1; r.__cutMs = (r.__cutMs || 0) + dur;
        /* v393 (S24 10:25:53: the learner's last 1.8 s were lost and the turn ended 80 ms later): speech lost AFTER the last words the
           phone returned is the end of the answer — it is marked, and the end-of-turn wait starts again so the learner can go on */
        const tail = String(live || "").trim() && (r.__resAt || 0) < (r.__spAt || 0); if (tail) { r.__cutTail = 1; /* v401: the wait starts again once per turn (twice made the learner wait 16 s) */ if (!done && !r.__tailRe) { r.__tailRe = 1; clearTimeout(VC.qT); VC.qT = setTimeout(fT, wait(live, true)); } }
        try { window.__vlog("call", "part of the answer was lost (the phone returned no words for " + (dur / 1000).toFixed(1) + " s of speech" + (tail ? ", after the last words" : "") + ")"); } catch (e) {} }
      /* v397 (Tab S9 FE log 9 Dec 22:33–22:56: 57 restarts in 23 min — «Un momento… el micrófono se reinicia» popped up every ~5 s of
         silence, which read as errors): the phone restarting its listening while nobody is speaking is routine and takes ~0.2 s — the
         button still leaves green (it is not listening), but no message is shown. «Un momento…» shows only when speech was going on. */
      const quiet = !r.__spOn && !(r.__spEnd && now - r.__spEnd < 3000) && !(r.__spAt && now - r.__spAt < 3000);
      if (quiet) VC.quietRe = (VC.quietRe || 0) + 1;
      vcMicWait(true, quiet); };
    r.onstart = () => { if (r._vcDead) return; if (VC.micWait) { vcMicWait(false); if (VC.st === "listening") return; } VC.fails = 0; vcSet("listening"); clearTimeout(VC.sT); VC.sT = setTimeout(() => finish(live), 20000);
      if (seed) { VC.lastHeard = Date.now(); vcCapYou(seed, ""); clearTimeout(VC.qT); VC.qT = setTimeout(() => finish(live), wait(seed, true)); } }; // a continued turn: answer after the usual pause if nothing more comes
    if (!seed) VC.heardAt = 0;
    // v348: while the phone still hears speech the turn isn't over (at most 4 × 700 ms more); a final closes a stretch of speech
    const fT = () => { if ((!window.__sttEvOn || window.__sttEvOn()) && r.__spOn && (r.__spX || 0) < 4) { r.__spX = (r.__spX || 0) + 1; clearTimeout(VC.qT); VC.qT = setTimeout(fT, 700); return; } finish(live); };
    /* v376 (Tab S9 FE log 19:45:52: 3.6 s of speech, no words, 20 s of silence until the watchdog): when the phone heard the learner
       speak for a while but returned nothing, Profe asks once — «Perdona, no te he oído bien…» — and listens again. */
    r.onspeechstart = () => { if (!r._vcDead) { r.__spOn = true; r.__spAt = Date.now(); clearTimeout(VC.nhT); } };
    r.onspeechend = () => { if (r._vcDead) return; r.__spOn = false; const dur = r.__spAt ? Date.now() - r.__spAt : 0; r.__spEnd = Date.now(); r.__spDur = dur;
      if (dur >= 1800 && !fin && !live && !VC.askedRep) { clearTimeout(VC.nhT); VC.nhT = setTimeout(() => { if (done || r._vcDead || r.__spOn || fin || live || !VC.on || g !== VC.gen) return;
        VC.askedRep = true; done = true; clearTimeout(VC.qT); clearTimeout(VC.sT); if (VC.rec === r) VC.rec = null; try { r._vcDead = 1; r.abort(); } catch (e) {}
        try { window.__vlog("call", "the phone heard " + (dur / 1000).toFixed(1) + " s of speech but no words: Profe asks again"); } catch (e) {}
        if (vcSecondOk()) { const g1 = g; try { vcSet("thinking"); } catch (e) {} vcSecond(dur + 4400, "", "speech but no words").then((t2) => { if (!VC.on || g1 !== VC.gen) return; if (t2) vcTurn(t2); else vcSay([["Perdona, no te he oído bien. ¿Puedes repetirlo?", true]], () => vcListen()); }); return; } /* v438 */
        vcSay([["Perdona, no te he oído bien. ¿Puedes repetirlo?", true]], () => vcListen()); }, 3500); } };
    r.onresult = (e) => { if (r._vcDead) return; if (!VC.heardAt) VC.heardAt = (r.__spAt && r.__spAt > (r.__resAt || 0)) ? r.__spAt : Date.now(); r.__resAt = Date.now(); /* v377: the start of the speech these words came from, even when the phone has already said the speech ended (S24 21:11:37: Profe's own question, heard while he spoke, arrived after «speech end» and was answered) */ /* v374: when the phone began hearing it (a final can arrive seconds later, e.g. after a network error) */ VC.langFails = 0; let f = "", im = ""; const fins = [], evs = []; for (let i = skip; i < e.results.length; i++) { const x = e.results[i][0].transcript; if (e.results[i].isFinal) { fins.push(x); try { evs.push(window.__sttEvOf && window.__sttEvOf(e.results[i])); } catch (y) {} } else im += x + " "; }
      r.__evs = evs; if (fins.length > (r.__nf || 0)) { r.__nf = fins.length; r.__spOn = false; }
      { const nz = (s) => String(s).toLowerCase().replace(/[^a-záéíóúüñ0-9 ]/gi, "").replace(/\s+/g, " ").trim(); const keep = []; fins.forEach((x) => { const k = nz(x), p = keep.length ? nz(keep[keep.length - 1]) : ""; if (!k) return; if (k === p || (p && p.endsWith(k))) return; if (p && k.startsWith(p)) { keep[keep.length - 1] = x; return; } keep.push(x); }); f = keep.join(" ") + (keep.length ? " " : ""); } // v260: «quiero practicar quiero practicar»
      fin = seed ? vcMergeSeed(seed, f) : f.trim(); live = (fin + " " + im).trim(); vcCapYou(fin, im.trim()); VC.lastHeard = Date.now();
      { const nw = (live.match(/\S+/g) || []).length; if (nw > (VC.lwN || 0)) { VC.lwAt = performance.now(); VC.nodW = (VC.nodW || 0) + (nw - (VC.lwN || 0)); VC.segW = (VC.segW || 0) + (nw - (VC.lwN || 0)); } VC.lwN = nw; } // v392: nods come in the pauses (avListenNod)
      /* v420 (S24 13 Dec 21:17:01–08, 21:17:32–38, 21:26:03, 21:27:12: the turn ended 6.5–8 s after the last words — the phone kept sending
         results with nothing new while it decoded background sound, and each one restarted the countdown): only new words restart it */
      const sig = live + "|" + (im.trim() ? 1 : 0); if (sig === r.__sig && VC.qT) return; r.__sig = sig;
      clearTimeout(VC.sT); clearTimeout(VC.qT); VC.qT = setTimeout(fT, wait(live, !im.trim())); };
    r.onerror = (e) => { if (r._vcDead) return; r._err = e && e.error; };
    r.onend = () => { if (r._vcDead || done) return; const er = r._err;
      if (/not-allowed|service-not-allowed/.test(er || "")) { done = true; VC.rec = null; vcSet("disconnected", "The microphone is blocked. Allow it for Ruta DELE, then tap to try again."); VC.blocked = true; return; }
      if (live) { finish(live); return; }
      /* v374 (S24, 7 Dec 14:15–14:17): after a network error the phone's offline recogniser refused Spanish («language-not-supported») on every
         session; the mic opened first, so VC.fails was reset each time and the call looped «Reconnecting…» every 3 s. Count these apart,
         pause with an explanation, and try again quietly every 20 s (the native fix in the next APK goes back online at once). */
      if (er === "language-not-supported") { done = true; VC.rec = null; VC.langFails = (VC.langFails || 0) + 1;
        if (VC.langFails >= 2) { try { window.__vlog("call", "speech recogniser refuses Spanish (" + VC.langFails + "×): paused, trying again in 20 s"); } catch (x) {}
          vcSet("paused", "Your phone's speech service isn't working right now (it lost the internet). Check your connection; I'll try again in a moment, or tap Profe.");
          clearTimeout(VC.lnT); VC.lnT = setTimeout(() => { if (VC.on && g === VC.gen && VC.st === "paused") vcListen(); }, 20000); return; }
        vcSet("reconnecting"); setTimeout(() => { if (VC.on && g === VC.gen) vcListen(); }, 1500); return; }
      if (er && !/no-speech|aborted/.test(er)) { done = true; VC.rec = null; VC.fails++; if (VC.fails === 2) vcTypeShow(false); if (VC.fails > 3) { vcSet("paused", "The mic keeps dropping. Tap Profe to try again."); return; } vcSet("reconnecting"); setTimeout(() => { if (VC.on && g === VC.gen) vcListen(); }, 600 * VC.fails); return; }
      done = true; VC.rec = null; if (VC.on && g === VC.gen) vcListen(); };
    if (adopt) { if (adopt._live) r.onstart(); else vcSet("connecting"); try { window.__vlog("call", "the turn kept the open mic (no restart)"); } catch (x) {} return; }
    try { if (window.AndroidSTT && window.AndroidSTT.setBias && window.__biasWords) window.AndroidSTT.setBias(JSON.stringify(window.__biasWords())); } catch (e) {} // v376: the call's own hint words (Profe's line, the learner's places)
    vcSet("connecting"); try { r.start(); } catch (e) { done = true; vcSet("reconnecting"); setTimeout(() => vcListen(), 800); }
  }
  // interrupt by voice (headphones): listen while Profe talks; anything that isn't Profe's own words takes the turn
  function vcBargeOn() {
    if (VC.rec || !VC.on || VC.muted || document.hidden) return; const r = new SR(); VC.rec = r; r.lang = vcLang(); r.continuous = !IS_IOS; r.interimResults = true; const g = VC.gen;
    r._barge = 1; r.whileSpeaking = 1; /* v465: since v311 the guard waited for Profe's voice to end, so «interrupt by voice» opened its mic when there was nothing left to interrupt */ r.onstart = () => { r._live = 1; }; r.onspeechstart = () => { if (!r._vcDead) { r.__spOn = true; r.__spAt = Date.now(); } }; r.onspeechend = () => { if (!r._vcDead) r.__spOn = false; }; /* v374: the turn that adopts this mic knows when speech began */
    r.onresult = (e) => { if (r._vcDead) return; let t = ""; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript + " "; t = t.trim(); r._txt = t; r._t = Date.now(); r._nf = [...e.results].filter((x) => x.isFinal).length; r._ftxt = [...e.results].filter((x) => x.isFinal).map((x) => x[0].transcript).join(" ");
      // v302 (S24 log 18:27): Profe has finished and the learner answers before the turn's own mic opens (it waits ~1.2 s on
      // Android): their first words were heard here and then thrown away («estoy bien hoy» → «bien hoy»). Now they start the turn.
      if (!AV.speaking && !(AV.q > 0) && !(window.__spkBusy && window.__spkBusy())) { const sd = vcOwnSeed(t);
        if (sd) { VC.heardAt = Date.now(); VC.barged = true; try { window.__vlog("call", "the learner started talking before the turn's mic opened: «" + sd.slice(0, 60) + "»"); } catch (x) {}
          clearInterval(VC.qi); vcListen(); return; } } // v302: the turn takes over THIS mic session (vcListen adopts it), so nothing in flight is lost
      const ws = (t.toLowerCase().match(/[\p{L}']+/gu) || []); if (ws.length < 2) return;
      // v300: Profe hearing himself = any of his sentences of the last 20 s; his words at the start are cut off first, then
      // what is left must be mostly the learner's — on a final result, or a partial with 4+ words of their own
      const said = vcProSet(), seed = vcStripEcho(t), ew = vcEW(seed), mine = ew.filter((w) => !said.has(w)).length, fin = [...e.results].some((x) => x.isFinal);
      if (ew.length < 2 || mine < 2 || mine / ew.length < 0.5 || (!fin && mine < 4)) return;
      VC.heardAt = Date.now(); VC.barged = true; try { window.__vlog("call", "interrupted by the learner: «" + seed.slice(0, 60) + "»"); } catch (x) {}
      r._vcDead = 1; try { r.abort(); } catch (x) {} if (VC.rec === r) VC.rec = null; vcInterrupt(seed); };
    r.onend = () => { if (VC.rec === r) VC.rec = null; if (!r._vcDead && VC.on && g === VC.gen && AV.speaking) setTimeout(() => { if (AV.speaking) vcBargeOn(); }, 300); };
    try { r.start(); } catch (e) { VC.rec = null; }
  }
  function vcInterrupt(seed) {
    if (window.__lv && window.__lv.on() && window.__lv.tap()) { avStopAll(); vcSet("listening"); return; } /* v451 */
    VC.gen++; clearInterval(VC.qi);
    try { if (typeof SPK_GEN !== "undefined") SPK_GEN++; } catch (e) {}
    const wasThink = VC.st === "thinking"; try { if (VC.st === "speaking" && tCur && tCur.trd && !tCur.trd.done) tCur.brkTaps = (tCur.brkTaps || 0) + 1; } catch (e) {} /* v453: they tap past the explanations → shorter ones */
    try { if (typeof tBusy !== "undefined" && tBusy && tCtl) tCtl.abort(); } catch (e) {}
    try { speechSynthesis.cancel(); } catch (e) {} avStopAll();
    /* v411 (Tab S9 FE 12 Dec 05:47:22: a tap while the phone's AI was writing, then its next reply came back empty at once and the
       retry read the whole brief again, 5.6 s): a cut-off reply leaves the model's session unusable, so a fresh one is prepared now,
       while the learner speaks */
    if (wasThink) setTimeout(() => { try { window.__natPrime && window.__natPrime("fresh"); } catch (e) {} }, 400);
    VC.paused = false; vcListen(seed);
  }
  async function vcSay(parts, then) { // Profe speaks something of the call's own (greeting, confirmations)
    /* v444 (S24 19 Dec 21:42: the app went to the background 2 s before the greeting; the greeting played to nobody, and on return
       Profe only listened, so the learner came back to a silent call and hung up): nothing is said while the app is hidden — it
       waits and is said when the learner comes back */
    if (document.hidden && VC.on) { VC.heldSay = { parts, then }; try { window.__vlog("call", "held until you come back: «" + String(Array.isArray(parts) ? parts.map((x) => x[0]).join(" ") : parts).slice(0, 60) + "»"); } catch (e) {} return; }
    // v240: Spanish first — the English half of a bilingual confirmation is only spoken in «Mostly English» mode
    if (Array.isArray(parts) && vcP("lang", "bilingual") !== "english") { const es = parts.filter((x) => x[1] || x[2]); if (es.length) parts = es; } // v378: x[2] = a tag-team English line, always said
    const g = VC.gen; vcStopMic(); vcSet("speaking");
    const t0 = Date.now(); await new Promise((res) => { try { speakMixed(parts, res); } catch (e) { res(); } setTimeout(res, 15000); });
    // v251 (S24 log: the first greeting failed with «synthesis-failed» and the call went silent): one more try
    if (VC.on && g === VC.gen && (AV.synthFail || 0) >= t0 && Date.now() - t0 < 3000) { try { window.__vlog("speak", "synthesis failed: saying it again"); } catch (e) {}
      await new Promise((r) => setTimeout(r, 500)); await new Promise((res) => { try { speakMixed(parts, res); } catch (e) { res(); } setTimeout(res, 15000); }); }
    if (VC.on && g === VC.gen && then) vcQuietThen(then);
  }
  const VC_CMD = [
    [/^(?:please\s+)?(?:end|finish|stop)\s+(?:the\s+)?call\b|^hang\s*up\b|^(?:termina|terminar|acaba|acabar|finaliza)\s+(?:la\s+)?llamada\b|^cuelga\b|^colgar\b/i, "end"],
    [/^(?:stop|wait|hold on|one moment|espera|para|un momento|alto)\W*$/i, "stop"],
    [/^(?:repeat(?: that)?|say (?:that|it) again|again|once more|pardon|what\?|repite(?:lo)?|otra vez|¿?puedes repetir(?:lo)?\??|¿?c[oó]mo\?|(?:pero es|pues|puedo|pued[ea]s?|me puedes?) repet[ií]r(?:lo|me)?)\W*$/i, "repeat"], // v378: «pero es repetir» = «puedes repetir» misheard
    [/\b(?:speak|talk|go)\s+(?:more\s+)?slow(?:er|ly)\b|^slower\b|m[aá]s despacio|m[aá]s lento|habla despacio/i, "slower"],
    [/\b(?:speak|talk|go)\s+faster\b|^faster\b|m[aá]s r[aá]pido/i, "faster"],
  ];
  const VC_NU = /^(?:(?:lo siento|perd[oó]na?|sorry|disculpa|ay),?\s*)?(?:(?:es que |pero |todav[ií]a |a[uú]n )?no (?:te |lo |le )?(?:entiendo|entend[ií]|comprendo|he entendido|capto)(?: (?:nada|bien|eso|esto|la pregunta|lo que (?:dices|dijiste|me dices)))?|sigo sin entender(?:te)?|no s[eé] qu[eé] (?:dices|significa(?: eso)?|quieres decir)|i (?:still )?(?:don'?t|do not) (?:understand|get it)(?: (?:that|you|the question))?|i'?m (?:lost|confused)|¿?qu[eé]\??|what\??|huh\??)(?:,?\s*(?:profe|por favor|please))*\W*$/i;
  // one step of the ladder; returns true when the call has already answered (step 1), false when the AI answers with a steer
  function vcLadder(t, isRep, g) {
    const pt = VC.lad ? VC.lad.pt : String(VC.lastPro || "").trim(); if (!pt) return false;
    if (!VC.lad) VC.lad = { pt, step: 0 };
    const imm = vcP("lang", "bilingual") === "immersion"; let st = VC.lad.step + 1; if (!isRep && st < 2) st = 2;
    if (imm && (st === 3 || st === 4)) st = 5; VC.lad.step = st; if (VC.tm) VC.tm.lad++;
    try { window.__vlog("call", "ladder step " + st + " for «" + pt.slice(0, 60) + "»"); } catch (e) {}
    const q = (pt.match(/¿[^?]*\?/g) || []).pop() || pt;
    if (st === 1) { const r0 = window.__vcRate || 1, pt1 = vcAware() ? vcShortRepeat(pt) : pt; if (pt1 !== pt) try { window.__vlog("call", "aware · repeat: the key part only («" + pt1.slice(0, 60) + "»)"); } catch (e) {} window.__vcRate = Math.min(r0, 0.85); vcSay([[pt1, true]], () => { window.__vcRate = r0; vcListen(); }); return true; }
    const gl = (() => { try { const W = (q.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{5,}/g) || []).sort((a, b) => b.length - a.length); for (const w of W) { const x = window.__selPartGloss ? window.__selPartGloss(w) : ""; if (x && !/…/.test(x)) return [w, String(x).split(/[;,(]/)[0].trim()]; } } catch (e) {} return null; })();
    let steer, reply;
    if (st === 2) { steer = "(The learner did not understand your last line: «" + pt.slice(0, 300) + "». Say the same thing again in VERY simple Spanish (A1: present tense, short sentences, common words). If it was a question, ask it again simply and offer two possible answers to choose from. No English.)";
      reply = "Te lo digo más fácil: " + q; }
    else if (st === 3) { steer = "(The learner still does not understand «" + pt.slice(0, 300) + "». Pick the ONE key word they probably don't know and give its English meaning inside one short Spanish sentence, like: «Madrugar» es «to get up early». Then ask the question again in very simple Spanish. Only that word's meaning in English; everything else in Spanish.)";
      reply = gl ? "«" + gl[0] + "» es «" + gl[1] + "». " + q : "Más fácil: " + q; VC.ladGloss = true; }
    else if (st === 4) { steer = "(The learner still does not understand «" + pt.slice(0, 300) + "», even with simpler Spanish and the key word. Explain what you said in one or two short, simple ENGLISH sentences, then ask the question again in simple Spanish.)";
      VC.ladEn = true; let L = null; try { L = window.__aiLastSaidEn && window.__aiLastSaidEn(); } catch (e) {} reply = L ? "En inglés: " + L + " " + q : gl ? "«" + gl[0] + "» means «" + gl[1] + "». " + q : q; }
    else { steer = "(The learner could not follow your last question. Say «No pasa nada», then ask a DIFFERENT, much easier question on the same topic (A1 level) with two answers to choose from. No English.)";
      reply = "No pasa nada. Hablemos de otra cosa. ¿Te gusta más el café o el té?"; VC.lad = null; }
    window.__vcLad = { steer, reply }; return false;
  }
  // while Profe is thinking (before any speech), keep listening: more words from the learner mean the turn wasn't over
  function vcHold(text, g) {
    vcHoldStop(); if (VC.muted || !CAN_MIC || window.AndroidTTS || window.AndroidSTT) return; /* v260: off on Android (self-echo loop in the S24 log) */ let r; try { r = new SR(); } catch (e) { return; } VC.hold = r; r.lang = vcLang(); r.continuous = !IS_IOS; r.interimResults = true;
    r.onresult = (e) => { if (r._dead || VC.hold !== r || g !== VC.gen || AV.speaking || AV.q > 0 || (window.__spkBusy && window.__spkBusy() && AV.lastBegin > VC.tTurn)) return; let t = ""; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript + " "; t = t.trim();
      const n = (t.match(/[\p{L}\d']+/gu) || []).length, fin = [...e.results].some((x) => x.isFinal); if (n < 2 && !fin) return;
      vcHoldStop(); VC.gen++; VC.conts = (VC.conts || 0) + 1; VC.contDrop = text; try { speechSynthesis.cancel(); } catch (x) {} try { if (typeof speechCut === "function") speechCut(); } catch (x) {}
      vcListen(text + " " + t); };
    r.onerror = () => {}; r.onend = () => { if (VC.hold === r) VC.hold = null; };
    try { r.start(); } catch (e) { VC.hold = null; }
  }
  function vcHoldStop() { const r = VC.hold; VC.hold = null; if (r) { r._dead = 1; try { r.abort(); } catch (e) {} } }
  // v245: a name from «me llamo Ana», «soy Ana», «I'm Ana» or just «Ana», as speech recognition writes it
  /* v388 (S24 call 9 Dec 03:49: «mi nombre estimar Mi nombre es timer Mi nombre es timar» in one turn): the learner corrected
     themselves twice — the LAST name statement is the one that counts */
  function vcNameLast(t) { const s = String(t || ""), re = /\b(?:mi nombre|me llamo|my name)\b/gi; let m, at = -1, k = 0; while ((m = re.exec(s))) { at = m.index; k++; } return k >= 2 ? s.slice(at) : s; }
  window.__vcNameLast = vcNameLast;
  function vcNameFrom(t) { t = String(t || "").replace(/(^|\s)me amo\s+(?!(?:mucho|muchísimo|a|como|tanto|mi|tu|yo|así)(?![a-záéíóúñ]))(?=[A-Za-zÁÉÍÓÚÑáéíóúñ]{2,20}[\s.!?]*$)/i, "$1me llamo "); /* v437 (S24 06:23:00: «la profe buenas tardes me amo timer» — the phone's «me amo» for «me llamo») */ t = vcNameLast(t);
    /* v353 (S24 call: «Hola profe soy timer» went to the AI, which said «Mucho gusto, timer»): a greeting and «profe» in front don't hide the name */
    const s = String(t || "").trim().replace(/[.!?¡¿,]/g, "").replace(/^(?:(?:hola|buenas(?: tardes| noches)?|buenos d[ií]as|hi|hello|hey|oye)\s+)?(?:profe(?:sor|sora)?\s+)?/i, ""); const STOP = /^(sorry|perd[oó]n|perdona|disculpa|disculpe|siento|pardon|excuse|what|qu[eé]|c[oó]mo|eh|um|uh|mm|ah|okey|profe|hola|hello|hi|bien|muy|yes|no|si|sí|gracias|thanks|okay|ok|vale|el|la|un|una|yo|me|my|name|is|soy|llamo|i|am|im|bueno|what|que|qué|como|cómo)$/i;
    const ADJ = /^(cansad[oa]s?|bien|mal|feliz|contento|contenta|nervios[oa]|de|del|estudiante|profesor|profesora|nuevo|nueva|tired|good|fine|ok|happy|sad|from|a|an|the|not|very|so|here|ready|listo|lista|confused|confundid[oa]|lost|perdid[oa]|sorry|sure|done|back|busy|ocupad[oa]|stuck|bored|aburrid[oa]|hungry|late|okay|thinking)$/i; /* v389: «I'm confused» is not a name */
    let m = /\b(?:me llamo|mi nombre es|my name is|my name's|i'?m called|ll[aá]mame|call me)\s+(?:(?:to|a|the|is|es|el|la|de)\s+)?([A-Za-zÁÉÍÓÚÑáéíóúñü]{2,20})/i.exec(s);
    if (!m) m = /\bmi nombre es([a-záéíóúñ]{3,20})\b/i.exec(s); // «mi nombre estimar» = «mi nombre es Timar» run together
    // «soy Ana» / «I'm Ana» only in a short answer, and not «soy cansado» / «I'm tired»
    if (!m && s.split(/\s+/).length <= 3) { const m2 = /\b(?:soy|i am|i'?m)\s+([A-Za-zÁÉÍÓÚÑáéíóúñü]{2,20})/i.exec(s); if (m2 && !ADJ.test(m2[1])) m = m2; }
    /* v396 (S24 call 20:04: «estoy yo soy yo soy timer» went to the AI, which asked about a «temporizador»): a longer answer that
       starts again and ends on «(yo) soy X» still gives the name */
    if (!m) { const m3 = /(?:^|\s)(?:yo\s+)?soy\s+([A-Za-zÁÉÍÓÚÑáéíóúñü]{2,20})$/i.exec(s); if (m3 && !ADJ.test(m3[1]) && !STOP.test(m3[1])) m = m3; }
    vcNameFrom.sure = !!m; vcNameFrom.ex = !!m; let n = m && m[1];
    /* v357 (Tab S9 FE call: «me llamo estimar» → «¿Te llamas Estimar?»): «es» + name run together into a dictionary word */
    if (m && n && /^es[a-záéíóúñ]{4,}$/i.test(n)) { try { const lx = n.toLowerCase(); if ((typeof TG !== "undefined" && TG[lx]) || (window.__verbForms && window.__verbForms() && window.__verbForms().has(lx))) n = n.slice(2); } catch (e) {} } if (!n) { const w = s.split(/\s+/).filter(Boolean); if (w.length && !STOP.test(w[w.length - 1]) && !ADJ.test(w[w.length - 1]) && (w.length === 1 || (w.length === 2 && /^(hola|hi|hello|hey|bueno|pues|ah|oh|eh|um|mm|ok|vale)$/i.test(w[0])))) n = w[w.length - 1]; } // v248: «me gusta» / «number Smart» are not names
    if (!n || STOP.test(n)) return "";
    /* v353: the phone heard «timer» but its alternatives say «timar»: a name that is an ordinary word gives way to the alternative that isn't, and is confirmed */
    let enLike0 = () => false;
    try { const isWord = (x) => { x = x.toLowerCase(); const L = (window.__raLex ? window.__raLex() : null); return !!((L && (L.en && L.en.has && L.en.has(x))) || (typeof TG !== "undefined" && TG[x])); };
      enLike0 = (x) => isWord(x) || /(er|or|ing|th|w|y)$/i.test(x) && !/^(peter|walter|oscar|victor|héctor|hector|nestor|néstor|roy|andy)$/i.test(x);
      const alts = (window.__sttLast && Date.now() - (window.__sttLast.at || 0) < 15000 && window.__sttLast.alts) || [];
      const cands = []; for (const a of alts) { const m3 = new RegExp("(?:soy|llamo|es|am|is)\\s+([A-Za-zÁÉÍÓÚÑáéíóúñü]{2,20})", "i").exec(a); const c = m3 && m3[1]; if (c && !STOP.test(c) && !cands.some((x) => x.toLowerCase() === c.toLowerCase())) cands.push(c); }
      /* v384 (Tab S9 FE log 8 Dec 21:30: «me llamo timar» with alternatives «tima», «time» → «¿Te llamas Timar?» three times): other
         spellings of the SAME name (one or two letters off) don't make it unsure; only a really different name, or an English word, does */
      const nOdd = cands.filter((x) => x.toLowerCase() !== n.toLowerCase() && !vcNameNear(x, n));
      if (nOdd.length || ((cands.length > 1 || (cands.length === 1 && cands[0].toLowerCase() !== n.toLowerCase())) && enLike0(n))) { vcNameFrom.sure = false; /* the phone isn't sure of the name: confirm it */
        const enLike = (x) => isWord(x) || /(er|or|ing|th|w|y)$/i.test(x) && !/^(peter|walter|oscar|victor|héctor|hector|nestor|néstor|roy|andy)$/i.test(x);
        if (enLike(n)) { const c = cands.find((x) => x.toLowerCase() !== n.toLowerCase() && !enLike(x)); if (c) n = c; } }
      /* v357: a name heard earlier in this call that sounds like this one wins over an English-looking word («timer» after «soy timar») */
      VC.nameSeen = VC.nameSeen || []; const seen = VC.nameSeen;
      const enW = (x) => { x = x.toLowerCase(); const L = (window.__raLex ? window.__raLex() : null); return !!(L && L.en && L.en.has && L.en.has(x)) || /(er|or|ing|th|w|y)$/i.test(x) && !/^(peter|walter|oscar|victor|héctor|hector|nestor|néstor|roy|andy)$/i.test(x); };
      if (enW(n)) { const c = seen.find((x) => x.toLowerCase() !== n.toLowerCase() && !enW(x) && vcNameNear(x, n, 1)); if (c) n = c; }
      /* v388 (03:48:46: «Hola profe soy timer» → «¡Mucho gusto, Timer!»): an English word heard as a name, with nothing better, is checked first */
      if (vcNameFrom.sure && !cands.some((x) => x.toLowerCase() !== n.toLowerCase())) { const L0 = (window.__raLex ? window.__raLex() : null), lx = n.toLowerCase(); if (L0 && L0.en && L0.en.has && (L0.en.has(lx) || (/er$/.test(lx) && (L0.en.has(lx.slice(0, -1)) || L0.en.has(lx.slice(0, -2)))) /* timer ← time */) && !(typeof TG !== "undefined" && TG[lx]) && !seen.some((y) => y.toLowerCase() === lx)) { vcNameFrom.sure = false; try { window.__vlog("call", "name «" + n + "» is an English word: Profe checks it"); } catch (e) {} } }
      [n].concat(cands).forEach((x) => { if (x && !STOP.test(x) && !seen.some((y) => y.toLowerCase() === x.toLowerCase())) seen.push(x); });
    } catch (e) {}
    return n.charAt(0).toUpperCase() + n.slice(1).toLowerCase();
  }
  // two spellings of one name as the phone hears it (timar / timer / chimar): close in letters, same ending sound
  function vcNameNear(a, b, strict) { a = String(a).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); b = String(b).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const d = []; for (let i = 0; i <= a.length; i++) { d[i] = [i]; for (let j = 1; j <= b.length; j++) d[i][j] = i ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : j; }
    const L = Math.min(a.length, b.length); return d[a.length][b.length] <= (strict ? Math.max(1, Math.floor(L / 3)) : Math.max(1, Math.min(2, Math.floor(L / 2)))); }
  window.__vcNameNear = vcNameNear;
  window.__vcNameFrom = vcNameFrom;
  window.__vcNameSeen = () => (VC.nameSeen || []).slice();
  /* v421 (S24 22:51:02: «¿Te llamas Timer?», the answer lost, taken as «sí» → «¡Mucho gusto, Timer!»): a guess that is an English
     word (timer ← time) is never confirmed by a lost answer */
  function vcNameEn(x) { try { const L = window.__raLex && window.__raLex(), lx = String(x || "").toLowerCase(); if (/^(peter|walter|oscar|victor|héctor|hector|nestor|néstor|roy|andy|mark|marc|john|james|paul|tom|sam|max|leo|ivan|iván)$/i.test(lx)) return false; return !!lx && (!!(L && L.en && L.en.has && (L.en.has(lx) || (/er$/.test(lx) && (L.en.has(lx.slice(0, -1)) || L.en.has(lx.slice(0, -2)))))) || /(er|or|ore|ing|th|w)$/i.test(lx) && !/^(peter|walter|oscar|victor|héctor|hector|nestor|néstor|roy|andy)$/i.test(lx)); } catch (e) { return false; } }
  window.__vcNameEn = vcNameEn;
  /* v384 (Tab S9 FE log 21:31:46: «quiero practicar tradiciendo oraciones» → a «¿Dijiste…?» check, a lost «sí», then «practicar siguiendo»
     sent to the AI): a word the app doesn't know that is one or two letters from a practice word is that word */
  const VC_KW = ["traduciendo", "traducir", "traduce", "oraciones", "conjugando", "conjugar", "conjugaciones", "vocabulario", "practicar", "repetir", "siguiente", "subjuntivo", "pretérito", "imperfecto", "condicional"]; /* v399: «congregaciones», «búscamelario» (Tab S9 FE 10 Dec) */
  function vcFixKw(t) { /* v385 (S24 22:52:34: «pero es de Peter», conf 0.74, was graded as an answer): the phone's spellings of «puedes repetir» */
    if (/^\s*(?:pero|pued[ea]s?|puede|pues|pueda)\s+(?:es\s+|yo\s+)?(?:de\s+|d\s+)?(?:re)?p[eií]t[eií]?r?(?:lo|me)?[\s.!?]*$/i.test(String(t || ""))) { try { window.__vlog("call", "heard «" + t + "» as «puedes repetir»"); } catch (e) {} return "puedes repetir"; }
    /* v399 (Tab S9 FE 08:19:02: «quiero practicar congregaciones»): after «practicar / repasar», a real word that sounds like a practice keyword is that keyword */
    t = String(t || "").replace(/\b(practicar|practicando|repasar|aprender)\s+((?:las?|los|el)\s+)?([A-Za-zÁÉÍÓÚÑáéíóúñü]{6,})/gi, (m, a, b, w) => { const lw = w.toLowerCase(); if (VC_KW.includes(lw)) return m; const hit = VC_KW.find((k) => k.length >= 8 && vcNameNear(k, lw, true)); if (!hit) return m; try { window.__vlog("call", "heard «" + w + "» → «" + hit + "» (after «" + a + "»)"); } catch (e) {} return a + " " + (b || "") + hit; });
    let L = null; try { L = (window.__raLex ? window.__raLex() : null); } catch (e) {}
    return String(t || "").replace(/[A-Za-zÁÉÍÓÚÑáéíóúñü]{6,}/g, (w) => { const lw = w.toLowerCase(), nf = lw.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); if (VC_KW.includes(lw)) return w;
        let known = false; try { known = !!(L && ((L.esN && L.esN.has(nf)) || (L.es && L.es.has(lw)))) || !!(window.__verbForms && window.__verbForms().has && window.__verbForms().has(lw)); } catch (e) {} if (known) return w;
        const hit = VC_KW.find((k) => vcNameNear(k, lw, true)); if (hit) { try { window.__vlog("call", "heard «" + w + "» → «" + hit + "»"); } catch (e) {} return hit; } return w; }); }
  window.__vcFixKw = vcFixKw;
  function vcExAns(text) { try { const D = window.__coach && window.__coach.trd && window.__coach.trd(); if (!D || D.done || !D.it) return false; const n = (x) => vcEW(x).join(" "); const t0 = n(text); if (!t0) return false; return (D.it.ans || []).some((a) => { const a0 = n(a); return a0 && (t0.startsWith(a0.split(" ").slice(0, 3).join(" ")) || a0.startsWith(t0)); }); } catch (e) { return false; } }
  /* v398 — listening to a non-native speaker (learner, 10 Dec 07:59: «as an English speaker I leave off the articles a lot and this
     sometimes creates problems in how the system hears the words… same with the wrong form of an irregular verb… Profe has to be
     trained to receive voice from non-native Spanish speakers as well as English words»). Research: recognisers make 2–3× more
     errors on L2-accented speech, and the standard remedies are contextual biasing and re-scoring the recogniser's N-best list with
     the dialogue context (Aleksic et al., Interspeech 2015; Pundak et al., «Deep context», 2018) — the listener's expectations, as
     a human teacher uses them. S24 call 10 Dec 07:53: «¿Te gusta el jugo?» → «sí me gusta Google», «not Google me gusta Hugo drink
     Hugo me gusta yugo»: the learner said «jugo» without «el» each time. Here, before anything else reads the turn:
     (1) an alternative of the phone that holds more of the words Profe just said wins (07:54:26: «me gusta jugo» was its 1st
         alternative, «me gusta Google» its 2nd);
     (2) a word the phone wrote as an English word or a name, or a word that isn't Spanish, that SOUNDS like a word Profe just
         said (same consonant classes: j/h/y/g/k/c/q/x one class — what an English ear and the phone confuse —, b/v/p, d/t,
         s/z/c, r, l, m/n, f; vowels ignored; one class off at most for words of 3+ classes) becomes Profe's word, logged.
     Never on «¿cómo se dice X?» / «how do you say X» (the English word is the point) or a typed turn. */
  const VCK = (w) => { let x = String(w || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zñ]/g, "");
    x = x.replace(/ch/g, "C").replace(/ll/g, "Y").replace(/rr/g, "r").replace(/qu/g, "k").replace(/c(?=[ei])/g, "s").replace(/g(?=[ei])/g, "j").replace(/(.)\1+/g, "$1");
    let o = ""; for (const c of x) { const k = /[jhgkcqxY]/.test(c) || (c === "y" && !o) ? "K" : /[bvpw]/.test(c) ? "B" : /[dt]/.test(c) ? "D" : /[sz]/.test(c) ? "S" : /[mnñ]/.test(c) ? "N" : c === "r" ? "R" : c === "l" ? "L" : c === "f" ? "F" : c === "C" ? "C" : ""; if (k) o += k; } return o; };
  const vcLev = (a, b) => { const d = []; for (let i = 0; i <= a.length; i++) { d[i] = [i]; for (let j = 1; j <= b.length; j++) d[i][j] = i ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : j; } return d[a.length][b.length]; };
  let VTOP = null; const vcTopW = () => { if (VTOP) return VTOP; VTOP = new Set(); try { W.slice(0, 3000).forEach((r) => String(r[0]).split(/,\s*/).forEach((x) => VTOP.add(x.toLowerCase()))); } catch (e) {} return VTOP; };
  function vcProWords() { const out = new Map(); const add = (t) => (String(t || "").match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{4,}/g) || []).forEach((w) => { const l = w.toLowerCase(); if (!/^(este|esta|estos|estas|como|c[oó]mo|para|pero|porque|qu[eé]|cu[aá]l|donde|d[oó]nde|cuando|tienes|est[aá]s|gusta|gustan|mucho|mucha|muy|bien|ahora|tambi[eé]n|hola|dime|eres|algo|todo|nada|m[aá]s)$/.test(l)) out.set(l, w); });
    try { add(VC.lastPro); [...(tCur && tCur.msgs || [])].reverse().filter((m) => m.r === "a" && m.c).slice(0, 2).forEach((m) => add(m.c)); } catch (e) {} return out; }
  function vcCtxFix(t) { const s0 = String(t || ""); if (window.__drillOn && window.__drillOn()) return s0; /* an exercise answer is graded by sound already, against the answer */ if (!s0.trim() || /c[oó]mo se dice|c[oó]mo digo|how do (?:you|i) say|how to say|qu[eé] significa|what does/i.test(s0)) return s0;
    try { const L = window.__sttLast; if (L && L.typed && Date.now() - (L.t || L.at || 0) < 8000) return s0; } catch (e) {}
    const P = vcProWords(); if (!P.size) return s0; let pk = null;
    const hits = (x) => (String(x).toLowerCase().match(/[a-záéíóúüñ]{4,}/g) || []).filter((w) => P.has(w)).length;
    let s = s0, why = "";
    /* v439 (S24 16 Dec 22:14: «explicarme el verbo tardar» → «… tarda», Profe's word, from the phone's other hearing): another hearing is
       taken only when it replaces a word that is NOT real Spanish — a real word the learner said (above all a verb form) stays theirs */
    const realW = (w) => { const l = String(w || "").toLowerCase(); try { const X = window.__raLex && window.__raLex(), VF = window.__verbForms && window.__verbForms();
        return !!(X && X.es && X.es.has(l)) || !!(VF && VF.has && VF.has(l)) || !!(window.__verbLemma && window.__verbLemma(l)); } catch (e) { return false; } };
    const okSwap = (from, to) => { const A = (String(from).toLowerCase().match(/[a-záéíóúüñ]+/g) || []), B = new Set(String(to).toLowerCase().match(/[a-záéíóúüñ]+/g) || []);
      const gone = A.filter((w) => !B.has(w)); return gone.length > 0 && !gone.some((w) => w.length >= 3 && realW(w)); };
    try { const L = window.__sttLast; if (L && L.alts && L.alts.length > 1 && Date.now() - (L.at || 0) < 15000) { const h0 = hits(s); let best = null, bh = h0;
        L.alts.forEach((a) => { const h = hits(a); const r = String(a).split(/\s+/).length / Math.max(1, s.split(/\s+/).length); if (h > bh && r > 0.6 && r < 1.6 && okSwap(L.heard || s, a)) { bh = h; best = a; } });
        if (best && vcEW(s).join(" ").indexOf(vcEW(L.heard || "").join(" ")) >= 0 && String(L.heard || "").trim().length) { s = s.replace(String(L.heard).trim(), best); if (s !== s0) why = "the phone's other hearing has Profe's word"; } } } catch (e) {}
    /* v412 (S24 12 Dec 08:12: «dusa dulsa», with «dulce» — Profe's word — among that piece's other hearings): each piece's alternatives count too */
    try { const L = window.__sttLast; if (L && Array.isArray(L.segs) && Date.now() - (L.at || 0) < 15000) L.segs.forEach((sg) => { if (!Array.isArray(sg) || sg.length < 2) return; const top = String(sg[0] || "").trim(); if (!top || s.indexOf(top) < 0) return;
        let best = null, bh = hits(top); sg.slice(1).forEach((a) => { const h = hits(a); const r = String(a).split(/\s+/).length / Math.max(1, top.split(/\s+/).length); if (h > bh && r > 0.4 && r < 1.6 && okSwap(top, a)) { bh = h; best = String(a).trim(); } });
        if (best) { s = s.replace(top, best); why = (why ? why + "; " : "") + "another hearing of that piece has Profe's word"; } }); } catch (e) {}
    let LX = null; try { LX = window.__raLex && window.__raLex(); } catch (e) {} const V = (() => { try { return window.__verbForms && window.__verbForms(); } catch (e) { return null; } })();
    const isEs = (w) => { const l = w.toLowerCase(); try { return !!LX && (LX.es.has(l) || (LX.esN && LX.esN.has(l.normalize("NFD").replace(/[̀-ͯ]/g, "")))) || !!(V && V.has && V.has(l)); } catch (e) { return false; } };
    const isEn = (w) => { const l = w.toLowerCase(); try { return !!LX && !!LX.en && LX.en.has(l); } catch (e) { return false; } };
    /* v399 (Tab S9 FE 08:30:40: «búscamelario · busca velario · vocabulario» — the learner said «vocabulario» three times until the phone
       got it): tries that SOUND alike, the last one made of real words, are one answer — the last one */
    try { const L = window.__sttLast; if (L && Array.isArray(L.segs) && L.segs.length >= 2 && Date.now() - (L.at || 0) < 15000) {
        const tops = L.segs.map((a) => String((Array.isArray(a) ? a[0] : a) || "").trim()).filter(Boolean), last = tops[tops.length - 1];
        const lw = (last.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,}/g) || []);
        if (last && lw.length && lw.length <= 4 && lw.every((w) => isEs(w)) && s.trim().toLowerCase().endsWith(last.toLowerCase()) && s.trim().length > last.length) { const kL = VCK(last);
          const sim = tops.slice(0, -1).every((x) => { const k = VCK(x); return k && vcLev(k, kL) <= Math.max(2, Math.ceil(kL.length * 0.4)); });
          if (sim) { why = (why ? why + "; " : "") + "the same word tried again until the phone got it"; s = last; } } } } catch (e) {}
    pk = [...P.keys()].filter((w) => isEs(w) && !(isEn(w) && !/[áéíóúñ]/.test(w) && !vcTopW().has(w))).map((w) => [w, VCK(w)]).filter((x) => x[1].length >= 1);
    /* a turn in English stays English (sCALL19: «Great» → «Try: …»): sound replacements only in a turn that is mostly Spanish */
    { const ww = (s.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,}/g) || []); let ne = 0, nn = 0; ww.forEach((w) => { const e1 = isEs(w), n1 = isEn(w); if (e1 && !n1) ne++; else if (n1 && !e1) nn++; else if (e1 && n1 && /^(me|te|se|le|lo|la|de|en|el|mi|tu|su|que|no|y|a|es|son)$/i.test(w)) ne++; }); /* v399: a word in both lists is neutral, Spanish function words count as Spanish (sCALL31 «not Google me gusta Hugo…») */ if (nn > 0 && ne < nn) { /* v412: a turn of unknown words only («dusa dulsa» for «dulce») is not English: it is exactly what this fixes */ if (s !== s0) { try { window.__vlog("call", "heard in context: «" + s0.slice(0, 60) + "» → «" + s.slice(0, 60) + "» (" + why + ")"); } catch (e) {} } return s; } }
    const NMP = new Set(); s.replace(/(?:me llamo|me amo|mi nombre es|ll[aá]mame|my name is|(?:^|\s)soy|(?:^|\s)i'?m)\s+(?:(?:to|a|the|is|es|el|la|de)\s+)?([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,20})/gi, (m, n) => { NMP.add(n.toLowerCase()); return m; }); /* v437 (S24 06:23:12: «me llamo timer» → «me llamo decir»): a name is never replaced by Profe's word */
    const sw = []; s = s.replace(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{3,}/g, (w) => { const l = w.toLowerCase(); if (P.has(l) || NMP.has(l)) return w;
      /* suspicious: not Spanish, or an English word / name the phone wrote, or a rare Spanish word (outside the 3,000 most used:
         «yugo», yoke) with exactly Profe's word's sound */
      const es = isEs(w), rare = es && !vcTopW().has(l) && !(V && V.has && V.has(l)) && !/^(?:est|son|soy|era|fue|hay|ten|teng|qui|pued|hag|dig|voy|vas|van)/.test(l), sus = !es || (/^[A-Z]/.test(w) && isEn(w)) || rare; if (!sus) return w;
      const k = VCK(w); if (!k) return w; let hit = null;
      for (const [pw, pkk] of pk) { if (pw === l) { hit = null; break; } const d = vcLev(k, pkk); if ((d === 0 || (d === 1 && Math.max(k.length, pkk.length) >= 3)) && pkk[0] === k[0] && (!hit || d < hit[1])) hit = [pw, d]; }
      if (!hit || (es && hit[1] > 0)) return w; const rep = P.get(hit[0]).toLowerCase();
      /* v412 (S24 12 Dec: «salada» → «salado»): a real Spanish word that is Profe's word with another ending (gender / number) is the learner's own form */
      if (l.replace(/(os|as|es|o|a|s)$/, "") === rep.replace(/(os|as|es|o|a|s)$/, "")) return w; sw.push(w + " → " + rep); return rep; });
    if (sw.length) why = (why ? why + "; " : "") + "sounds like Profe's word: " + sw.join(", ");
    if (s !== s0) { try { window.__vlog("call", "heard in context: «" + s0.slice(0, 60) + "» → «" + s.slice(0, 60) + "» (" + why + ")"); } catch (e) {} try { if (window.__sttLast) window.__sttLast.ctx = s; } catch (e) {} }
    return s; }
  window.__vcCtxFix = vcCtxFix; window.__vck = VCK;
  /* v399 (Tab S9 FE call 10 Dec 08:31–08:33): the learner wanted to leave — «Goodbye» got «Adiós. ¡Qué bien! ¿Y qué piensas de eso?»,
     «I want to go» got «¿A dónde quieres ir?», and «I want to leave this call», heard as «I want to live this called / Cold / disco»
     and «I don't want to stay in this Go», got a «¿Dijiste…?» check and two more questions. A goodbye, «I have to go», or leaving /
     ending / not staying in «this call» (as the phone spells it) ends the call with the recap — anywhere in a turn of ≤ 30 words
     for the «call» phrases (the learner said it five times), alone for a bare goodbye. «I want to go to Mexico» is not a goodbye. */
  const VC_CALLW = "(?:call|called|calls|cold|coal|col|cole|colt|go|goal|disco|this go|chat|class)";
  const VC_LEAVE_IN = new RegExp("\\b(?:(?:leave|live|leaf|lift|leaving|end|ending|exit|quit|close|stop|finish|hang up)\\s+(?:(?:this|the|dis|that|de|el)\\s*)?" + VC_CALLW.replace("disco|", "") + "|live disco|leave disco|(?:don'?t|do not|no) (?:want to |wanna )?stay (?:in |on )?(?:this|the) " + VC_CALLW + "|(?:terminar|terminamos|termina|termine|terminemos|acabar|acaba|acabemos|colgar|cuelga|cortar|corta|finalizar|finaliza|salir de|dejar) (?:la |esta |nuestra )?llamada|(?:end|finish) (?:the |this |our )?call|quiero (?:colgar|salir|terminar)(?:$|\\s))", "i");
  const VC_BYE = /^(?:(?:ok(?:ay)?|vale|bueno|well|so|pues|gracias|thank you|thanks),?\s+)*(?:(?:good ?)?bye(?: bye)?|goodbye|adi[oó]s|chao|chau|ciao|hasta (?:luego|ma[nñ]ana|pronto|la pr[oó]xima)|nos vemos|i (?:have|need|got|gotta|must|want) to go(?: now)?|i(?:'m| am) (?:going|leaving)(?: now)?|i have to leave(?: now)?|(?:tengo|necesito) que irme|me tengo que ir|me voy(?: ya)?|ya me voy|that'?s (?:all|it) for today|eso es todo(?: por hoy)?)(?:,?\s+(?:now|ya|ahora|profe|gracias|thank you|thanks|for today|por hoy|see you(?: later| soon| tomorrow)?|nos vemos|hasta (?:luego|ma[nñ]ana|pronto|la pr[oó]xima)|adi[oó]s|chao|chau|(?:good ?)?bye))*[.!]*$/i; /* v451: «tengo que irme, hasta luego» */
  function vcLeave(t) { const s = String(t || "").trim().toLowerCase().replace(/[¿?¡!.,]/g, " ").replace(/\s+/g, " ").trim(); if (!s) return false; if (window.__trdIsTry && window.__trdIsTry(t)) return false; /* v463: «Hasta mañana, profesora» as an answer */
    /* v402 (behavioural audit, test 20): «¿cómo se dice "I want to leave this call"?» asks for a translation — it must never end the call */
    if (/c[oó]mo se dice|how (do|would|can) (you|i) say|qu[eé] significa|qu[eé] quiere decir|what does .* mean|tradu[cz]|translate|en espa[nñ]ol|in spanish|en ingl[eé]s|in english|se dice/.test(s)) return false;
    if (VC_BYE.test(s.replace(/^a dios$/, "adiós"))) return true; const n = s.split(" ").length; return n <= 30 && VC_LEAVE_IN.test(s); }
  window.__vcLeave = vcLeave;
  /* ==AWARE (v433, tools/VCALL_TURN_SPEC.md)== Every turn is HEARD with doubt and UNDERSTOOD as one act before anything acts
     on it (15 Dec call: a request was corrected three times, four corrections were built on misheard words, «no podemos seguir»
     was graded as a retry). `window.__vcAwareOff = 1` gives the v432 behaviour. */
  const vcAware = () => !window.__vcAwareOff;
  window.__vcAware = vcAware;
  const AW_N = (w) => String(w || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]/g, "");
  const AW_SMALL = new Set("a al el la los las lo le les un una unos unas de del que en con por para y o e u no me te se nos os mi mis tu tus su sus es son ha he han muy mas ya".split(" "));
  // DOUBTFUL words: unknown to the app, marked unsure by the phone, missing from its other hearings, or put in by Profe's own sound fixes
  function vcDoubt(t) {
    const out = new Set(), L = window.__sttLast || {}, ws = String(t || "").split(/\s+/).map(AW_N).filter(Boolean);
    try { (window.__garbled ? window.__garbled(t) || [] : []).forEach((w) => out.add(AW_N(w))); } catch (e) {}
    (L.unsure || []).forEach((w) => out.add(AW_N(w)));
    const heard = new Set(String(L.heard || "").split(/\s+/).map(AW_N).filter(Boolean));
    if (heard.size && Date.now() - (L.at || L.t || 0) < 20000) ws.forEach((w) => { if (!heard.has(w)) out.add(w); }); // changed by vcCtxFix / vcFixKw: a guess
    (L.segs || []).forEach((alts) => { if (!alts || alts.length < 2) return; const top = String(alts[0] || "").split(/\s+/).map(AW_N).filter(Boolean);
      top.forEach((w) => { if (AW_SMALL.has(w)) return; const n = alts.slice(1).filter((a) => !String(a || "").split(/\s+/).map(AW_N).includes(w)).length; if (n >= Math.ceil((alts.length - 1) / 2)) out.add(w); }); });
    return out; }
  window.__vcDoubt = (t) => [...vcDoubt(t)];
  const AW_REQ = /(?:^|\s)(?:quiero|quiere|quieres|queremos|quisiera|prefiero|preferir[ií]a|me gustar[ií]a|podemos|vamos a|puedes|podr[ií]as|necesito|let'?s|i want(?: to)?|i'?d like to|can you|can we)\s+(?:\S+\s+){0,3}?(?:practic\w*|aprend\w*|repas\w*|ense[ñn]\w*|explic\w*|comprend\w*|entend\w*|traduc\w*|conjug\w*|estudi\w*|hablar de|hablar sobre|cambiar|learn\w*|teach\w*|explain\w*|practi[cs]e\w*|review\w*|translat\w*|understand)|(?:^|\s)(?:ens[eé][nñ]ame|expl[ií]ca(?:me|lo)|teach me|explain)(?![a-záéíóúñ])|^\W*(?:dame|give me|quiero|otra|another)\s+(?:otra|otro|another|una nueva|un nuevo)?\s*(?:oraci[oó]n|frase|pregunta|ejercicio|ronda|sentence|question|one)(?![a-záéíóúñ])/i;
  const AW_MOVE = /^\W*(?:(?:no|vale|ok|okay|bueno|claro|perfecto)[,.]?\s+)?(?:(?:yo\s+)?(?:quiero|podemos|vamos a|prefiero)\s+(?:seguir|continuar|avanzar)|sigamos|seguimos|sigue|continuemos|contin[uú]a|siguiente|next|let'?s (?:move on|continue|go on)|move on)(?:\s+(?:profe|por favor|please|ya|adelante))*\W*$/i;
  const AW_PROT = /^\W*(?:no[,.!]?\s+no(?:[,.!]?\s+no)*|para(?:[,.!]?\s+profe)?|espera(?:[,.!]?\s+profe)?|(?:pero\s+)?(?:eso\s+)?no\s+es\s+(?:lo\s+que\s+(?:dije|quiero)|eso)|no\s+(?:dije|quise\s+decir)\s+eso|that'?s\s+not\s+what\s+i\s+(?:said|meant)|no\s+profe|stop)(?![a-záéíóúñ])/i;
  const AW_FRUS = /(?:no\s+(?:me\s+)?entiendes|no\s+me\s+escuchas|(?:esto|eso)\s+es\s+(?:frustrante|molesto)|you'?re\s+not\s+(?:listening|understanding)|this\s+is\s+(?:frustrating|annoying))/i;
  // one act per turn (spec §2); priority: leave > request > repair > move on > protest > question > say
  function vcAct(t) { const s = String(t || "").trim(), low = s.toLowerCase(), nW = (low.match(/\S+/g) || []).length; let I = null; try { I = window.__aiIntent && window.__aiIntent(s); } catch (e) {}
    const exOn = !!(window.__drillOn && window.__drillOn()), prot = (AW_PROT.test(low) && !(exOn && nW <= 3 && !/no\W+no/.test(low))) || AW_FRUS.test(low); // in an exercise «para» may be the answer
    if (window.__trdIsTry && window.__trdIsTry(s)) return { k: "say" }; /* v464 */
    if (vcLeave(s)) return { k: "leave" };
    if (VC_NU.test(s)) return { k: "repair" }; // «no entiendo» as a whole turn is a repair, even though the AI path reads it as «explain that»
    if (AW_MOVE.test(low) || (nW <= 8 && /(?:^|\s)(?:podemos|vamos a|quiero|prefiero)\s+(?:seguir|continuar|avanzar|empezar|practicar(?:\s+(?:ya|ahora))?)\W*$/.test(low))) return { k: "move" }; // «para profe, yo quiero seguir», «…podemos seguir»
    let dr = null; try { dr = window.__drReq && window.__drReq(s); } catch (e) {}
    if (dr || (nW <= 24 && AW_REQ.test(low)) || (I && /^(style|say|mean|that|stop|expEn|learnEn|review)$/.test(I.k || "")) || /^\W*(?:hablemos|cambiemos de tema|otro tema|let'?s talk about|change the (?:topic|subject)|quiero hablar de|podemos hablar de)(?![a-záéíóúñ])/i.test(low)) return { k: "request", prot, why: dr ? "verb drill" : I && I.k ? "intent " + I.k : "asks for an activity" };
    if (VC_NU.test(s) || (/(?:^|\s)(?:repite|rep[ií]telo|puedes repetir|otra vez|m[aá]s despacio|again|repeat)(?![a-záéíóúñ])/i.test(low) && nW <= 8) || (/^\W*(?:ah\s+)?no\s+(?:lo\s+|te\s+)?(?:comprendo|entiendo|entend[ií]|comprend[ií])(?![a-záéíóúñ])/i.test(low) && nW <= 8)) return { k: "repair" };
    if (prot) return { k: "protest" };
    if (/[¿?]/.test(s) || /^(?:qu[eé]|c[oó]mo|por qu[eé]|d[oó]nde|cu[aá]ndo|qui[eé]n|cu[aá]l|cu[aá]nto|what|why|how|where|when|who)\s/i.test(low)) return { k: "question" };
    return { k: "say" }; }
  window.__vcAct = vcAct;
  window.__vcForceState = (st) => vcSet(st); // tests
  // an AI correction must be about form: every word it puts in sounds like a word the learner said, or is a small grammar word
  function vcAiFormOk(it) { const W = String(it.wrong || it.from || "").split(/\s+/).map(AW_N).filter(Boolean), R = String(it.right || it.to || "").split(/\s+/).map(AW_N).filter(Boolean);
    const near = (a, b) => { if (!a || !b) return false; if (a.slice(0, 4) === b.slice(0, 4) && Math.min(a.length, b.length) >= 4) return true; let m = 0; const bb = b.split(""); a.split("").forEach((c) => { const i = bb.indexOf(c); if (i >= 0) { m++; bb.splice(i, 1); } }); return m / Math.max(a.length, b.length) >= 0.6; };
    return R.filter((w) => !W.includes(w)).every((w) => AW_SMALL.has(w) || W.some((x) => near(w, x))); }
  window.__vcAiFormOk = vcAiFormOk;
  // which items may be corrected at all (spec §4)
  /* v440 (Tab S9 FE 18 Dec 20:10:29: «Hola profe buenas como estas» → «…cómo estás», a spoken turn corrected for accents; 20:12:56:
     «…ya si en español» → «…ya en español», a heard filler deleted): a call is spoken — accents, capitals and punctuation can't be
     heard, and a filler (sí, ya, eh, pues…) or a word said twice is how people talk, not a mistake */
  const VC_FILL = /^(s[ií]|ya|eh|em|mm+|ah|pues|bueno|este|o sea|vale|ok|okay|uh|um)$/;
  const vcPlainK = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zñ0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  function vcSpokenOk(it) { const W = vcPlainK(it.wrong || it.from), R = vcPlainK(it.right || it.to); if (!W) return true; if (W === R) return "only accents, capitals or punctuation (they can't be heard)";
    const w = W.split(" "), r = R.split(" "); if (w.length > r.length) { const dropped = []; let j = 0; for (let i = 0; i < w.length; i++) { if (j < r.length && w[i] === r[j]) j++; else dropped.push(w[i]); }
      if (j === r.length && dropped.length && dropped.every((d, k) => VC_FILL.test(d) || w.filter((x) => x === d).length > 1)) return "only a filler or a repeated word dropped (" + dropped.join(", ") + ")"; }
    return true; }
  window.__vcSpokenOk = vcSpokenOk;
  function vcCxFilter(t, items) { if (items && items.length && !(window.__sttLast && window.__sttLast.typed)) items = items.filter((it) => { const why = vcSpokenOk(it); if (why === true) return true; try { window.__vlog("call", "not corrected: «" + (it.wrong || it.from) + "» — " + why); } catch (e) {} return false; });
    if (!vcAware() || !items || !items.length) return items; const D = vcDoubt(t), kept = [];
    items.forEach((it) => { const ws = String(it.wrong || it.from || "").split(/\s+/).map(AW_N).filter(Boolean), dw = ws.filter((w) => D.has(w));
      if (dw.length) { try { window.__vlog("call", "aware · not corrected: «" + (it.wrong || it.from) + "» has words the phone may have misheard (" + dw.join(", ") + ")"); } catch (e) {} return; }
      if (it.ai && !vcAiFormOk(it)) { try { window.__vlog("call", "aware · not corrected: «" + (it.wrong || it.from) + "» → «" + (it.right || it.to) + "» is a guess about meaning, not form"); } catch (e) {} return; }
      kept.push(it); });
    return kept; }
  window.__vcCxFilter = vcCxFilter;
  // the learner's goal for this call (spec §3)
  function vcGoalSet(t) { const s = String(t || "").trim(); let r = null; try { r = window.__drReq && window.__drReq(s); } catch (e) {} if (r && !r.goal) VC.goalVerb = r.I;
    if (!(r || !VC.goal || /practic|traduc|conjug|repas|translat|practi[cs]e/i.test(s))) return; if (!/practic|aprend|ense[ñn]|repas|conjug|traduc|learn|teach|practi[cs]e|translat|comprend|entend|explic/i.test(s)) return; VC.goal = s.slice(0, 140); try { window.__vlog("call", "aware · the learner's goal: «" + VC.goal.slice(0, 80) + "»"); } catch (e) {} }
  window.__vcGoalNote = () => (window.__vcOn && VC.goal ? "The learner's goal for this call: «" + VC.goal + "». Serve it; don't drift to other practice unless they ask. Answer in about two short sentences, one question at most." : "");
  window.__vcGoalVerb = () => (window.__vcOn && VC.goalVerb) || null;
  // «repite» repairs the specific trouble: the last question, or the last two sentences, never a long replay (spec §5)
  function vcShortRepeat(pt) { const s = String(pt || "").trim(), q = (s.match(/¿[^?]*\?/g) || []).pop(); if (q && q.split(/\s+/).length >= 3) return q;
    const ss = s.match(/[^.!?…]+[.!?…]+/g) || [s]; let out = ss.slice(-2).join(" ").trim(); const w = out.split(/\s+/); if (w.length > 25) out = ss.slice(-1)[0].trim(); return out; }
  window.__vcShortRepeat = vcShortRepeat;
  /* v440: what a yes to «¿Te llamas X?» carries besides the yes and the name */
  const VC_PNAME_Q = /(cu[aá]l es tu nombre|c[oó]mo te llamas|c[oó]mo se llama usted|tu nombre\??$|what'?s your name|your name\??$|^y t[uú]\W*$|^and you\W*$)/i;
  function vcYesRest(t, nm) { let r = String(t || "").replace(/^\W*(s[ií]|yes|yeah|yep|correcto|eso es|exacto|claro|as[ií] es|that'?s right|right)(?![a-záéíóúñ])[\s,.!¡]*/i, "");
    r = r.replace(/^(?:s[ií],?\s*)?(?:me llamo|mi nombre es|soy|my name is)\s+\S+[\s,.!]*/i, "").trim();
    if (nm) r = r.replace(new RegExp("^" + String(nm).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "[\\s,.!]*", "i"), "").trim();
    return (r.match(/[a-záéíóúñü]+/gi) || []).length >= 2 || VC_PNAME_Q.test(r) ? r : ""; }
  window.__vcYesRest = vcYesRest;
  /* ==/AWARE== */
  /* ==SECOND LISTEN (v438)== learner 16 Dec: «solve all the missed or misheard word issues» + «yes, use Gemini for unsure audio».
     The phone's recogniser decodes one language per stretch and drops words from a non-native speaker (error 7 «no match», lost
     stretches, English heard as Spanish). When a turn is unsure, partly lost or lost altogether, the app hands the last stretch of the
     learner's own audio (AndroidSTT.clip, memory only, the APK's app-owned mic ring) to Gemini with the learner's free key and Profe's
     last line as context — never the expected answer (v348: hints of the answer pull mistakes into the right sentence). Gemini writes
     what was really said, mistakes and English included; that text becomes the turn. Off in Call settings › «Second listen». */
  function vcSecondOk() { try { if (window.__cloudDown && window.__cloudDown() && !(window.__whOk && window.__whOk())) return false; return (window.__whOk && window.__whOk()) || (vcP("second", "on") !== "off" && window.__gemHas && window.__gemHas() && window.AndroidSTT && typeof AndroidSTT.clip === "function"); } catch (e) { return false; } }
  async function vcSecond(ms, phone, why, ctx0) {
    if (!vcSecondOk()) return null;
    /* v441: Whisper (the learner's free Groq key) first; Gemini only when Whisper isn't set up or heard nothing */
    if (window.__whOk && window.__whOk() && Date.now() - (window.__whTried || 0) > 4000) { let w = null; try { w = await window.__whTurn(ms, phone, ctx0 != null ? ctx0 : VC.lastPro || ""); } catch (e) {}
      if (w) { if (window.__vcOn && VC.tm) VC.tm.sl = (VC.tm.sl || 0) + 1; return w; }
      if (!(vcP("second", "on") !== "off" && window.__gemHas && window.__gemHas()) || (window.__cloudDown && window.__cloudDown())) return null; }
    let b64 = await window.__micClipWait(ms, 8000); /* v442, v450 */
    if (!b64 || b64.length < 8000) { try { window.__vlog(window.__vcOn ? "call" : "mic", "second listen: no audio kept (" + why + ") · app-owned mic audio " + (window.__ownMicLive ? (AndroidSTT.ownState ? String(AndroidSTT.ownState()) : "on") : "off") + " · clip " + b64.length + " chars"); } catch (e) {} return null; }
    const ctx = String(ctx0 != null ? ctx0 : VC.lastPro || "").slice(-300), t0 = Date.now();
    const prompt = "You are the second listener in a Spanish lesson. The audio is a learner of Spanish (a native English speaker) answering their teacher; they may make grammar mistakes and mix in English words. Write EXACTLY what they said, word for word, in the language(s) they used — keep their mistakes, do not correct or complete anything, do not add words they did not say. If a stretch is silent or unclear, leave it out. The teacher had just said: «" + ctx + "». The phone's own recogniser heard: «" + String(phone || "").slice(0, 200) + "». Answer only JSON: {\"text\": \"…\", \"sure\": 0 to 1}.";
    try { window.__vlog(window.__vcOn ? "call" : "mic", "second listen: asking Gemini about " + Math.round(ms / 100) / 10 + " s of audio (" + why + ")"); } catch (e) {}
    let j = null; try { const raw = await Promise.race([window.__gemAudio(b64, "audio/wav", prompt), new Promise((_, no) => setTimeout(() => no({ message: "no answer in 9 s" }), window.__secondMs || 9000))]);
      j = JSON.parse(String(raw || "").replace(/^```(?:json)?|```$/g, "").trim()); } catch (e) { try { window.__vlog(window.__vcOn ? "call" : "mic", "second listen failed: " + String((e && (e.message || e.status)) || e).slice(0, 80)); } catch (x) {} return null; }
    const txt = String((j && j.text) || "").replace(/\s+/g, " ").trim(), sure = +((j && j.sure) || 0);
    try { window.__vlog(window.__vcOn ? "call" : "mic", "second listen (" + (Date.now() - t0) + " ms): «" + txt.slice(0, 80) + "» sure " + sure.toFixed(2) + " · phone «" + String(phone || "").slice(0, 60) + "»"); } catch (e) {}
    if (!txt || sure < 0.5) return null; try { if (window.__sttLast) { window.__sttLast.second = txt; window.__sttLast.unsure = []; window.__sttLast.conf = Math.max(window.__sttLast.conf || 0, sure); } } catch (e) {}
    if (window.__vcOn && VC.tm) VC.tm.sl = (VC.tm.sl || 0) + 1; return txt; }
  window.__vcSecond = vcSecond; window.__vcSecondOk = vcSecondOk;
  /* ==/SECOND LISTEN== */
  async function vcTurn(text) {
    try { vcFb(null); } catch (e) {} window.__vcEnOnce = 0; /* v398: the English mic is for one turn */
    /* v402: an off-policy line is judged as the learner said it — never «fixed» into something milder first («háblame sucio» became «hablamos sucio») */
    const leave0 = vcLeave(text); /* v404 (live Claude test: «termina la llamada» became «termina la comida» after the sound fix — Profe had just said «comida»): leaving is judged on what was heard */
    if (!(window.__safeIn && window.__safeIn(text, { peek: 1 }))) { text = vcFixKw(text); text = vcCtxFix(text); }
    const resumed = !!VC.cxBack && VC.cxBack === text; VC.cxBack = null; const cxOn = !!(window.__cx && window.__cx.on()); // v378
    if (resumed) return vcTurn2(text, true);
    /* v441: every spoken turn is written down again by Whisper from the learner's own recording (the phone's words are the fallback) */
    { const L = window.__sttLast, typed = !!(L && L.typed && Date.now() - (L.t || L.at || 0) < 8000), fresh = Date.now() - (window.__whFresh || 0) < 4000;
      const st = VC.heardAt || VC.listenAt || 0;
      if (!typed && !fresh && st && window.__whOk && window.__whOk() && st >= (AV.lastEnd || 0) - 300) { const g0 = VC.gen; try { vcSet("thinking"); } catch (e) {}
        const ph0 = { conf: (L && L.conf) || 0, unsure: !!(L && L.unsure && L.unsure.length) }; let w = null; try { w = await window.__whTurn(Date.now() - st + 600, text, VC.lastPro || ""); } catch (e) {}
        if (!VC.on || g0 !== VC.gen) return;
        /* v450 (S24 24 Dec 05:58:22: the phone heard «puedes repetir» clearly (0.96), Whisper wrote «¿Puedo repetir?» (0.55)): a weak second hearing doesn't replace a clear first one */
        if (w && !(VC.cut || VC.cutTail) && ph0.conf >= 0.9 && !ph0.unsure && (window.__whConf || 1) < 0.62) { try { window.__vlog("call", "the phone was surer than Whisper: kept «" + String(text).slice(0, 50) + "»"); } catch (e) {} w = null; }
        /* v454 (S24 21:31:52: «qué había decidido» came back as «¿Qué habéis decidido?»): no «vosotros» for a learner of Latin American Spanish unless the phone heard it too */
        { const vo = /(?:^|[^a-záéíóúñ])(?:vosotr[oa]s|hab[eé]is|sois|[a-z]{2,}[áé]is)(?![a-záéíóúñ])/i; let la = false; try { la = window.__store().region !== "es"; } catch (e) {} if (w && la && vo.test(w) && !vo.test(text)) { try { window.__vlog("call", "Whisper wrote «vosotros» forms: the phone's words kept"); } catch (e) {} w = null; } }
        /* v452 (S24 28 Dec 13:36:20: «esta mañana me levanté a las seis», heard clearly, came back from Whisper as Profe's own English sentence) */
        /* v454 (S24 21:35:39: «Can you explain the difference between el doctor and el médico?» was dropped for the phone's «que han ido explain de DeForest between…»): when the phone's words are not clean Spanish, English was spoken — unless it is Profe's own sentence */
        const enReal = (() => { try { const X = window.__raLex && window.__raLex(), tk = (x) => String(x).toLowerCase().match(/[a-záéíóúüñ']+/g) || []; const en = X && X.en ? tk(text).filter((x) => x.length > 3 && X.en.has(x) && !(X.es && X.es.has(x))).length : 0; const own = tk((VC.lastPro || "") + " " + ((window.__tc && window.__tc() && window.__tc().trd && window.__tc().trd.it && window.__tc().trd.it.src) || "")), W = tk(w); return en >= 1 && W.filter((x) => own.includes(x)).length < W.length * 0.6; } catch (e) { return false; } })();
        if (w && window.__isEnTurn && window.__isEnTurn(w) && !enReal && !window.__isEnTurn(text) && window.__whLang && window.__whLang(text) === "es") { try { window.__vlog("call", "Whisper wrote English for a Spanish answer: the phone's words kept"); } catch (e) {} w = null; }
        if (w) { const nz = (x) => String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ ]+/g, " ").replace(/\s+/g, " ").trim();
          if (nz(w) !== nz(text)) { try { window.__vlog("call", "heard by Whisper: «" + w.slice(0, 70) + "» (phone «" + String(text).slice(0, 50) + "»)"); } catch (e) {} try { vcCap(w, ""); } catch (e) {} }
          VC.cut = 0; VC.cutTail = 0; VC.cutMs = 0; /* v459 (S24 01:06:05: «¿Estás viendo al Playa?», a try at the sentence, was answered as a question; «Si, pero yo quiero practicar, continuar…» was not
             understood): in an exercise Whisper's commas, question marks and «Si,» are written the way the phone writes speech; the caption keeps them */
          text = window.__drillOn && window.__drillOn() ? (w.replace(/^\s*Si(?=[,.\s])/, "sí").replace(/[¿?¡!.,;:«»"“”]+/g, " ").replace(/\s+/g, " ").trim() || w) : w; if (VC.tm) VC.tm.wh = (VC.tm.wh || 0) + 1; } } }
    VC.turns = (VC.turns || 0) + 1;
    // echo = 5+ of Profe's words in a row AND first heard within 3 s of him finishing AND he didn't ask for a repeat
    { const dt = (VC.heardAt || Date.now()) - (AV.lastEnd || 0), rep = cxOn || /\b(repite|rep[ií]telo|repeat|say it|dilo|ahora t[uú]|tu turno|your turn|di:)/i.test(VC.lastPro || "");
      // v300: «Jamaica es un país muy Sí pero de dónde eres» — his words heard first, then the learner's: keep the learner's
      /* v385 (sCOACH: «Completa con «traer»: «Quiero que tú…»» → the learner's «Quiero que tú traigas» lost «Quiero que tú»): an answer that
         starts with the exercise's own expected words is the learner's, even when Profe just said them */
      const exAns = vcExAns(text);
      if (!rep && !exAns && (dt < 1500 || VC.barged)) { const st = vcStripEcho(text); if (st !== text && vcEW(st).length >= 1) { try { window.__vlog("call", "cut Profe's own words off the start: «" + String(text).slice(0, 40) + "» → «" + st.slice(0, 40) + "»"); } catch (e) {} text = st; } }
      VC.barged = false;
      if (vcIsEcho(text)) try { window.__vlog("call", "sounds like Profe's words (heard " + (dt < 0 ? "while he was speaking" : dt + " ms after he stopped") + ")"); } catch (e) {} }
    if (!cxOn && !vcExAns(text) && vcIsEcho(text) && (VC.heardAt || Date.now()) - (AV.lastEnd || 0) < 1500 && /* v256: was 3 s; learners repeating a modelled sentence were dropped */ !/\b(repite|rep[ií]telo|repeat|say it|dilo|ahora t[uú]|tu turno|your turn|di:)/i.test(VC.lastPro || "")) { try { window.__vlog("call", "ignored Profe's own voice: «" + String(text).slice(0, 60) + "»"); } catch (e) {} vcListen(); return; }
    /* v353 (S24 call 19:23:41: the mic came back after the app was in the background and heard «ba»; the AI answered «¿Baile?»): a scrap of a syllable is not a turn */
    /* v389 (S24 call 9 Dec 05:58: «vas» — the answer to «Traduce el verbo: you go» — was ignored twice as «a scrap»): never during an
       exercise, never a real Spanish word or verb form */
    const scrapW = String(text).trim().toLowerCase(), realW = (() => { try { const L = window.__raLex && window.__raLex(), V = window.__verbForms && window.__verbForms(); return !!((L && L.es && L.es.has && L.es.has(scrapW)) || (V && V.has && V.has(scrapW))); } catch (e) { return false; } })();
    if (/^\s*[a-záéíóúñ]{1,3}\s*$/i.test(text) && !realW && !(window.__drillOn && window.__drillOn()) && !/^\s*(s[ií]|no|ya|yo|ok|bien|mal|vale|hola|qu[eé]|t[uú]|eso|yes|uno|dos|par|mas|más|pan|sol|mar|luz|fin|voy|soy|veo|hay|vas|va|van|ir|ve|da|doy|das|dio|fue|fui|son|es|era|sé|se|di|dé|vi|vio|oí)\s*$/i.test(text)) { try { window.__vlog("call", "ignored a scrap «" + String(text).trim() + "» (not a word); listening on"); } catch (e) {} if (VC.on) vcListen(); return; }
    /* v380 (S24 call 8 Dec 13:11–13:26): «if what it picks up doesn't make sense, say so, or repeat back what was heard and ask
       if that's what I meant». The learner started again inside one turn → keep the last start; then, when the phone was
       unsure (low confidence, uncertain words, masked words, words the app doesn't know), Profe repeats what he heard and asks. */
    { const rs = (window.__drillOn && window.__drillOn()) ? text : vcRestart(text); /* v392 (Tab S9 FE 9 Dec 09:08:59: «con un millones de dólares qué haría con un millones…» was cut to its last half; in an exercise the grader picks the try that matches the answer) */ if (rs !== text) { try { window.__vlog("call", "they started again: «" + text.slice(0, 50) + "» → «" + rs.slice(0, 50) + "»"); } catch (e) {} text = rs; } }
    if (leave0 || vcLeave(text)) { try { window.__vlog("call", "the learner is leaving: «" + String(text).slice(0, 60) + "» → end the call"); } catch (e) {} VC.leaveNow = 1; return vcTurn2(text, false); }
    /* v438: a turn the phone was unsure of, or of which it lost a stretch, gets a second listen before Profe asks «¿Dijiste…?» */
    if (!cxOn && !VC.askName && !VC_CMD.some(([re]) => re.test(text.trim().toLowerCase()))) { const why = vcUnclear(text), cut = VC.cut || VC.cutTail;
      if ((why || cut) && vcSecondOk() && !VC.slBusy) { VC.slBusy = 1; const g0 = VC.gen; try { vcSet("thinking"); } catch (e) {}
        const ms = Date.now() - (VC.listenAt || Date.now() - 8000) + 400; let t2 = null; try { t2 = await vcSecond(ms, text, why || "part of the answer lost"); } catch (e) {} VC.slBusy = 0;
        if (!VC.on || g0 !== VC.gen) return;
        if (t2) { VC.cut = 0; VC.cutTail = 0; VC.cutMs = 0; if (t2 !== text) { try { vcCap(t2, ""); } catch (e) {} } VC.hcN = 0; return vcTurn2(t2, false); } }
      if (why) { vcHeardAsk(text, why); return; } }
    VC.hcN = 0;
    return vcTurn2(text, false);
  }
  /* v388 (03:50:38: «exactamente» answering «¿Dijiste: prefiero practicar traduciendo oraciones?» wasn't a yes; the phone AI then talked about food) */
  const VC_YES = /^(?:s[ií]+|sip|correcto|exact(?:o|a|amente)|efectivamente|justo|justamente|eso dije|eso mismo|por supuesto|de acuerdo|as[ií] mismo|eso(?: es)?|as[ií] es|claro(?: que s[ií])?|vale|ok(?:ay)?|yes|yeah|yep|right|that'?s right|perfecto|eso mismo)(?![a-záéíóúñ])/i;
  const VC_NOPE = /^(?:no+|nop|nope|eso no|no es eso|no dije eso|incorrecto|wrong|that'?s not (?:it|right))(?![a-záéíóúñ])/i;
  // «Cómo se dice parking en español paque … Cómo se dice packing in spanish»: the learner started the same words again → the last start
  function vcRestart(t) { const w = String(t || "").trim().split(/\s+/); if (w.length < 6) return t;
    const nz = (x) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ]/g, ""), hd = w.slice(0, 3).map(nz);
    if (hd.some((x) => !x)) return t; let last = -1; for (let i = 3; i <= w.length - 3; i++) if (w.slice(i, i + 3).map(nz).join(" ") === hd.join(" ")) last = i;
    return last > 0 ? w.slice(last).join(" ") : t; }
  window.__vcRestart = vcRestart;
  // "" = clear enough; else why Profe should check what he heard (Call settings › «Check what I said»: when unsure / always / never)
  function vcUnclear(t) { const m = vcP("hear", "unsure"); if (m === "off") return ""; const L = window.__sttLast;
    if (L && L.wh && Date.now() - L.wh < 15000 && L.whisper === t && m !== "always") return ""; /* v441: Whisper heard the whole answer */
    if (L && L.typed && Date.now() - (L.t || L.at || 0) < 8000) return "";
    if (/\S\*{2,}/.test(t)) { try { const D = window.__coach && window.__coach.trd(); if (D && !D.done && /(c[oó]mo se dice|c[oó]mo digo|how do (you|i) sa|how to say)/i.test(t)) return ""; } catch (e) {} return "masked"; } /* v382: «¿cómo se dice ******?» in an exercise: the sentence's word */
    try { if (window.__safeIn && window.__safeIn(t, { peek: 1 })) return ""; } catch (e) {} // the conduct policy answers off-policy lines itself
    if (m === "always") return vcEW(t).length >= 3 ? "always" : "";
    /* v388 (03:50:28: «prefiero practicar traduciendo oraciones» at 0.75 confidence got «¿Dijiste…?»): a clear request for an activity
       is understood by its key words — no check (a wrong guess would just be the wrong activity, and they can say so) */
    if (vcEW(t).length <= 9 && /(?:quiero|prefiero|queremos|vamos a|podemos|me gustar[ií]a|let'?s|i want to)\s+(?:\S+\s+){0,2}(?:practicar|traducir|traduciendo|repasar|conjugar|practice|translate)/i.test(t)) return "";
    const ex = !!(window.__drillOn && window.__drillOn()), a = vcEW(t).join(" "), h = L && L.heard ? vcEW(L.heard).join(" ") : "", same = !!(h && a && (h.includes(a) || a.includes(h)) && Date.now() - (L.at || 0) < 15000);
    const conf = same && typeof L.conf === "number" && L.conf > 0 ? L.conf : null;
    /* v399 (Tab S9 FE 08:30:19: «vocabulario» at 0.78 got «No te he entendido bien»): a turn of words the app knows, each a real Spanish
       (or English) word, is clear enough down to 0.65 — the phone's low score is about its own doubt, not about a mishearing */
    const allKnown = (() => { try { const LX = window.__raLex && window.__raLex(), V = window.__verbForms && window.__verbForms(); const ws = String(t).toLowerCase().match(/[a-záéíóúüñ']{2,}/g) || []; return ws.length > 0 && ws.length <= 8 && ws.every((w) => { const nn = w.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); return (LX && (LX.es.has(w) || (LX.esN && LX.esN.has(nn)) || (LX.en && LX.en.has(w)))) || (V && V.has && (V.has(w) || V.has(w.replace(/(me|te|se|lo|la|le|nos|los|las|les)$/, "")))); }); } catch (e) { return false; } })();
    if (conf != null && conf < (ex ? 0.6 : 0.8) && !(allKnown && conf >= 0.65)) return "low " + conf.toFixed(2);
    if (ex) return "";
    const un = same && L.unsure ? L.unsure.length : 0; if (un >= 2 || (un >= 1 && conf != null && conf < 0.9)) return "unsure " + L.unsure.join(",");
    const allEn = !/[áéíóúñ¿¡]/i.test(t) && !/\b(el|la|los|las|de|que|en|es|y|un|una|mi|yo|no|se|me|te|lo|por|para|con|qu[eé])\b/i.test(t); // plain English is English, not misheard Spanish
    if (!allEn && !VC_NU.test(t.trim()) && !/c[oó]mo se dice|qu[eé] (?:significa|quiere decir)|what does|how do you say|en ingl[eé]s|in english|in spanish|en espa[ñn]ol/i.test(t)) { let gb = null; try { gb = window.__garbled && window.__garbled(t); } catch (e) {} gb = (gb || []).filter((w) => String(w).length > 3); /* short ones are often acronyms (CFI, ONU) */ if (gb.length === 1 && conf != null && conf >= 0.9 && vcEW(t).length >= 3) { /* v412 (S24 12 Dec: «manuelitos de queso y guayaba» at 0.93): one unknown word, heard clearly, among real words is a name or a local food */ try { window.__vlog("call", "one unknown word «" + gb[0] + "» heard clearly (" + conf.toFixed(2) + "): not checked"); } catch (e) {} gb = []; } if (gb.length) return "odd " + gb.join(","); }
    return ""; }
  window.__vcUnclear = vcUnclear;
  function vcHeardAsk(t, why) {
    const n = (VC.hcN || 0) + 1; VC.hcN = n; if (VC.tm) VC.tm.hc = (VC.tm.hc || 0) + 1;
    const shown = String(t).replace(/\S*\*{2,}\S*/g, "…").replace(/\s+/g, " ").trim(), en = !/[áéíóúñ¿¡]/i.test(shown) && /\b(the|is|are|in|of|to|and|my|you|this|what|how)\b/i.test(shown) && !/\b(el|la|los|las|de|que|en|es|y|un|una|mi|yo)\b/i.test(shown);
    try { window.__vlog("call", "not sure what was said (" + why + "): Profe checks «" + shown.slice(0, 70) + "»"); } catch (e) {}
    VC.cxFixed = null; vcCap(t, "");
    if (n >= 3 || vcEW(shown).length < 2 || vcEW(shown).length > 14) { /* v382: a 258-character «¿Dijiste…?» took 16.6 s (Tab S9 FE log 16:36) */ VC.hc = { text: "", n }; VC.lastPro = "No te he entendido bien. ¿Puedes repetirlo despacio?";
      if (n >= 2) vcTypeShow(false);
      vcSay([[n >= 2 ? "No te he entendido bien. Dilo otra vez, despacio." : VC.lastPro, true]], () => vcListen()); return; }
    VC.hc = { text: t, n }; VC.lastPro = "No estoy seguro de haberte entendido. ¿Dijiste: «" + shown + "»?";
    vcSay([["No estoy seguro de haberte entendido. ¿Dijiste:", true], ["«" + shown + "»?", !en, 1]], () => vcListen()); }
  async function vcTurn2(text, resumed) {
    if (!VC.on) return; const g = ++VC.gen; VC.presSaid = 0; /* v433 */ VC.nodN = 0; VC.lwN = 0; VC.nodW = 0; VC.segW = 0; if (!resumed) vcCap(text, ""); vcStopMic();
    const t = text.trim(), low = t.toLowerCase();
    try { if (!resumed && VC.tm) VC.tm.lw += (t.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g) || []).length; } catch (e) {}
    if (!resumed) { VC.turnN = (VC.turnN || 0) + 1; try { vcRcScan(t); } catch (e) {} try { window.__lrn && window.__lrn.scan(t); } catch (e) {} }
    // a command is a short utterance; inside a longer sentence ("…habla despacio y explica mis errores") it's an instruction
    const nW = (low.match(/\S+/g) || []).length;
    const tryU = !!(window.__trdIsTry && window.__trdIsTry(t)); /* v464: an answer that looks like a command («¿Puede repetir, por favor?») is an answer */
    const cmd = tryU ? undefined : VC.leaveNow ? (VC.leaveNow = 0, "end") : (VC_CMD.find(([re, k]) => re.test(low) && (k === "end" ? nW <= 6 : nW <= 4)) || [])[1];
    /* v378 (tools/CORRECTION_SPEC.md): a correction is open, so this turn is the learner's answer to it — right, again, «repite»,
       «no entiendo» (the Spanish and English voices tag team), «siguiente», or a new sentence (the corrections stop) */
    /* v433 AWARE: understand the turn before anything acts on it; an open correction yields to a request, a protest or «sigamos» */
    /* v433: the rest of a long reply («¿Sigo?» → «sí» / «sigue») comes in the same short chunks; anything else drops it */
    if (!resumed && window.__vcMore && window.__vcMore.length && cmd !== "end") { const more = window.__vcMore; window.__vcMore = null;
      if (nW <= 5 && /^\W*(?:s[ií]+|sigue|sigamos|contin[uú]a|dale|vale|claro|ok(?:ay)?|yes|go on|m[aá]s|por favor)(?![a-záéíóúñ])/i.test(low) && !/(?:^|\s)no(?![a-záéíóúñ])/.test(low)) {
        const ch = []; let w = 0; while (more.length && (w < 45 || !ch.length)) { const x = more.shift(); w += x.split(/\s+/).length; ch.push(x); } if (more.length) { window.__vcMore = more; ch.push("¿Sigo?"); }
        try { window.__vlog("call", "aware · «¿Sigo?» → yes: the next part (" + w + " words)"); } catch (e) {} VC.lastPro = ch.join(" "); vcSay(VC.lastPro, () => vcListen()); return; }
      try { window.__vlog("call", "aware · «¿Sigo?» → the learner moved on: the rest dropped"); } catch (e) {} }
    let ACT = null; VC.act = null; window.__vcNoCap = false;
    if (!resumed && vcAware() && cmd !== "end") { try { ACT = vcAct(t); } catch (e) {} VC.act = ACT;
      if (ACT) { try { window.__vlog("call", "aware · act: " + ACT.k + (ACT.prot ? " (with a protest)" : "") + (ACT.why ? " — " + ACT.why : "")); } catch (e) {}
        if (ACT.k === "request") vcGoalSet(t); if (ACT.why === "intent review") window.__vcNoCap = true; // a summary they asked for is said whole
        if (ACT.k === "protest" || ACT.prot || (ACT.k === "repair" && VC_NU.test(t))) { VC.frus = (VC.frus || 0) + 1; window.__vcFrus = VC.frus; }
        if (window.__cx && window.__cx.on()) {
          if (ACT.k === "move") { const s0 = window.__cx.s(), back = s0 && s0.text; window.__cx.stop(); try { window.__vlog("call", "aware · «" + t.slice(0, 40) + "» moves on: the correction is closed"); } catch (e) {}
            VC.lastPro = "Vale. Sigamos."; vcSay([[VC.lastPro, true]], () => { if (!VC.on || g !== VC.gen) return; if (!back) return vcListen(); VC.cxBack = back; vcTurn(back); }); return; }
          if ((ACT.k === "request" || ACT.k === "protest") && !/no me corrijas|deja de corregir|sin correcciones|stop correcting|don'?t correct|no (?:quiero|necesito) correcciones/i.test(t)) { window.__cx.stop(); /* «no me corrijas» stays with the correction, which then answers the original sentence */ try { window.__vlog("call", "aware · the open correction yields to a " + ACT.k); } catch (e) {} } } } }
    if (!resumed && cmd !== "end" && window.__cx && window.__cx.on()) { let r = null; try { r = window.__cx.reply(t); } catch (e) {}
      if (r && !r.pass) { if (r.off) VC.cxOff = true; VC.lastPro = r.parts.map((x) => x[0]).join(" ");
        if (r.done) { const back = r.back; vcSay(r.parts, () => { if (!VC.on || g !== VC.gen) return; if (!back) return vcListen(); VC.cxBack = back; vcTurn(back); }); return; }
        vcSay(r.parts, () => vcListen()); return; } }
    if (VC.hc && !resumed && cmd !== "end") { const H = VC.hc; VC.hc = null; // v380: the answer to «¿Dijiste: «…»?»
      if (H.text && VC_YES.test(low) && nW <= 4) { try { window.__vlog("call", "they confirmed what Profe heard"); } catch (e) {} VC.hcN = 0; return vcTurn2(H.text, false); }
      if (VC_NOPE.test(low) && nW <= 4) { VC.hc = { text: "", n: H.n }; VC.lastPro = "Vale. Dilo otra vez, despacio, por favor."; vcSay([[VC.lastPro, true]], () => vcListen()); return; }
      const said = /^(?:no[,.]?\s+)?(?:dije|quise decir|quer[ií]a decir|i said|i meant)\s+(.{3,})/i.exec(t); if (said) { VC.hcN = 0; return vcTurn2(said[1], false); }
      return vcTurn(t); } // a new try: it goes through the check again (a 3rd unclear try offers the keyboard)
    if (VC.askName === "confirm" && cmd !== "end") { // v248: «¿Te llamas Smart?»
      /* v357: «Sí me llamo chimar» was not a yes — JS \b after «í» never matches — and «chimar» is the phone's spelling of the same name */
      /* v384: «me llamo timar» answering «¿Te llamas Timar?» is a yes (it was asked a third time); «puedes repetir» repeats the question */
      if (/(repet|repit|otra vez|no (te )?(entend|o[ií]))/i.test(low) && nW <= 5) { vcSay([["¿Te llamas " + VC.nameGuess + "? Di «sí» o «no».", true]], () => vcListen()); return; }
      const said0 = vcNameFrom(t), yes = /^(s[ií]|yes|yeah|yep|correcto|eso es|exacto|claro|as[ií] es|that'?s right|right)(?![a-záéíóúñ])/i.test(low) || (nW <= 3 && !/(^|\s)no(?![a-záéíóúñ])/.test(low) && /(^|\s)(s[ií]|claro|exacto|correcto|yes)(?![a-záéíóúñ])/.test(low)) /* v408: «amigo, sí» */ || !!(said0 && vcNameNear(said0, VC.nameGuess || "")), better = said0, fem = (() => { try { return pvGender() === "f"; } catch (e) { return false; } })();
      if (yes && !(better && vcNameFrom.sure && !vcNameNear(better, VC.nameGuess || ""))) { const enG = (x) => { try { const L = window.__raLex && window.__raLex(), lx = String(x).toLowerCase(); return !!(L && L.en && L.en.has && (L.en.has(lx) || (/er$/.test(lx) && (L.en.has(lx.slice(0, -1)) || L.en.has(lx.slice(0, -2)))))); } catch (e) { return false; } }; const nm3 = said0 && vcNameNear(said0, VC.nameGuess || "") && enG(VC.nameGuess) && !enG(said0) ? said0 : VC.nameGuess; /* v388: «me llamo timar» answering «¿Te llamas Timer?» → Timar */ VC.askName = 0; TS.lname = nm3; tsave();
        /* v440 (Tab S9 FE 18 Dec 20:12:39: «sí, cuál es tu nombre» got «¡Mucho gusto, Timar!» and the question was ignored): the rest of
           a yes turn is answered — a question about Profe's name by the app, anything else as an ordinary turn */
        const rest = vcYesRest(t, nm3);
        if (rest && VC_PNAME_Q.test(rest)) { const pn = (() => { try { return pName(); } catch (e) { return "Profe"; } })(); try { window.__vlog("call", "name confirmed + they asked Profe's name"); } catch (e) {} VC.lastPro = "Yo me llamo " + pn + ". ¿De qué quieres hablar hoy?"; vcSay([["¡Mucho gusto, " + nm3 + "! Yo me llamo " + pn + ".", true], ["¿De qué quieres hablar hoy?", true]], () => vcListen()); return; }
        if (rest) { try { window.__vlog("call", "name confirmed; the rest of the turn is answered: «" + rest.slice(0, 60) + "»"); } catch (e) {} vcSay([["¡Mucho gusto, " + nm3 + "!", true]], () => vcTurn2(rest, true)); return; }
        vcSay([["¡Mucho gusto, " + nm3 + "! " + (fem ? "Encantada" : "Encantado") + " de conocerte.", true], ["¿De qué quieres hablar hoy?", true]], () => vcListen()); return; }
      if (better && vcNameFrom.sure) { VC.askName = 0; TS.lname = better; tsave(); vcSay([["¡Ah, " + better + "! ¡Mucho gusto! " + (fem ? "Encantada" : "Encantado") + " de conocerte.", true], ["¿De qué quieres hablar hoy?", true]], () => vcListen()); return; }
      /* v385 (Tab S9 FE log 22:25:13–23: «¿Te llamas Iván?» → «cimar … timar» — the learner gave the right name, and Profe asked
         «¿Cómo te llamas?» from the start): another name in the answer becomes the new guess, checked once more */
      if (better && !vcNameNear(better, VC.nameGuess || "") && (VC.cfN || 0) < 2) { VC.cfN = (VC.cfN || 0) + 1; VC.nameGuess = better; try { window.__vlog("call", "name: a different name in the answer → «¿Te llamas " + better + "?»"); } catch (e) {} vcSay([["Perdona. ¿Te llamas " + better + "?", true]], () => vcListen()); return; }
      VC.askName = 2; vcSay([["Perdona. ¿Cómo te llamas? Dime «me llamo…» y tu nombre.", true], ["Say «me llamo» and your name.", false]], () => vcListen()); return;
    }
    if (window.__notMyName && window.__notMyName(t) && !(vcNameFrom(t) && vcNameFrom.sure && !/no me llamo/i.test(low))) { TS.lname = ""; tsave(); VC.askName = 2; vcSay([["¡Perdona! ¿Cómo te llamas? Dime «me llamo…» y tu nombre.", true]], () => vcListen()); return; }
    /* v421 (S24 22:52:04: Profe asked «¿Y tú, cómo te llamas?» though he knew it; «me llamo timar» went to the corrections and
       came back «Se dice: me llamo amar»): the name they already gave, said again, is just acknowledged */
    if (!VC.askName && TS.lname && cmd !== "end" && vcNameLast(low).split(/\s+/).length <= 7 && /(?:me llamo|mi nombre|my (?:real )?name|(?:^|\s)soy\s)/i.test(low)) { const nm6 = vcNameFrom(t);
      if (nm6 && vcNameFrom.ex && nm6.toLowerCase() === String(TS.lname).toLowerCase()) { try { window.__vlog("call", "they said their name again («" + TS.lname + "»): acknowledged"); } catch (e) {} const fem6 = (() => { try { return pvGender() === "f"; } catch (e) { return false; } })();
        const asked = /llamas/i.test(String(VC.lastPro || "")); VC.lastPro = asked ? "¡Mucho gusto, " + TS.lname + "! ¿De qué quieres hablar hoy?" : "Sí, " + TS.lname + ", ya lo tengo. Sigamos.";
        vcSay(asked ? [["¡Mucho gusto, " + TS.lname + "! " + (fem6 ? "Encantada" : "Encantado") + " de conocerte.", true], ["¿De qué quieres hablar hoy?", true]] : [[VC.lastPro, true]], () => vcListen()); return; } }
    /* v357: «Mi nombre es Timar» after Profe said «Timer»: a correction — fix the name, say sorry, ask his last question again */
    if (!VC.askName && TS.lname && cmd !== "end" && (low.match(/\S+/g) || []).length && vcNameLast(low).split(/\s+/).length <= 6) { const nm5 = vcNameFrom(t); if (nm5 && vcNameFrom.ex && nm5.toLowerCase() !== String(TS.lname).toLowerCase()) {
      /* v421 (S24 22:51:16: «profe My name is tomore» → «¡Perdona, Tomore!»): a new name the phone isn't sure of, or one heard in an
         English sentence or looking like an English word, is checked first */
      let enT = false; try { enT = !!(window.__isEnTurn && window.__isEnTurn(t)); } catch (e) {}
      if (!vcNameFrom.sure || enT || vcNameEn(nm5)) { VC.askName = "confirm"; VC.nameGuess = nm5; try { window.__vlog("call", "a new name «" + nm5 + "» the phone may have misheard: Profe checks it"); } catch (e) {} vcSay([["Perdona. ¿Te llamas " + nm5 + "?", true]], () => vcListen()); return; }
      TS.lname = nm5; tsave(); try { window.__vlog("call", "name corrected to «" + nm5 + "»"); } catch (e) {}
      const lq = (String(VC.lastPro || "").match(/¿[^?]*\?/g) || []).pop();
      vcSay([["¡Perdona, " + nm5 + "! Ya lo tengo.", true]].concat(lq && !/llamas/i.test(lq) ? [[lq, true]] : []), () => vcListen()); return; } }
    // v252: no name yet and they say «me llamo Timar» later in the call → greet them by name (the AI answered it before)
    if (!VC.askName && !TS.lname && cmd !== "end" && nW <= 6) { const nm4 = vcNameFrom(t); if (nm4 && vcNameFrom.sure) { const fem4 = (() => { try { return pvGender() === "f"; } catch (e) { return false; } })(); TS.lname = nm4; tsave();
      vcSay([["¡Mucho gusto, " + nm4 + "! " + (fem4 ? "Encantada" : "Encantado") + " de conocerte.", true], ["¿De qué quieres hablar hoy?", true]], () => vcListen()); return; } /* v405 (S24 18:04: «Hola profe soy timer» after the first turn was lost went to the AI, then «My name is to Mark» → «Mark, it is nice to meet you»):
      an introduction with a name the phone wasn't sure of goes to the name check («¿Te llamas Timar?») instead of the AI */
      else if (nm4 && /(^|\s)(soy|me llamo|mi nombre|my name|i'?m|i am)(\s|$)/i.test(low)) { VC.askName = "confirm"; VC.nameGuess = nm4; try { window.__vlog("call", "an introduction with an unsure name «" + nm4 + "»: Profe checks it"); } catch (e) {} vcSay([["¿Te llamas " + nm4 + "?", true]], () => vcListen()); return; } }
    if (VC.askName && VC.askName !== "confirm" && cmd !== "end" && /(repet|repit|otra vez|no (te )?(entend|o[ií]))/i.test(low) && nW <= 5) { vcSay([["Soy " + pName() + ", tu profesor de español. ¿Cómo te llamas?", true]], () => vcListen()); return; } /* v384: «puedes repetir» after the greeting */
    if (VC.askName && cmd !== "end") {
      const nm2 = vcNameFrom(t), fem = (() => { try { return pvGender() === "f"; } catch (e) { return false; } })();
      if (nm2 && !vcNameFrom.sure) { VC.askName = "confirm"; VC.nameGuess = nm2; vcSay([["¿Te llamas " + nm2 + "?", true]], () => vcListen()); return; } // a guess: check before saving
      if (nm2) { VC.askName = 0; TS.lname = nm2; tsave();
        // a name guessed from a bare word may be a recognition slip («number Smart»): say how to fix it
        vcSay([["¡Mucho gusto, " + nm2 + "! " + (fem ? "Encantada" : "Encantado") + " de conocerte.", true]].concat(vcNameFrom.sure ? [] : [["Si no lo he oído bien, dime «me llamo…» y lo cambio.", true]]).concat([["¿De qué quieres hablar hoy? Puede ser de tu día, de tus planes o de lo que estás estudiando.", true]]), () => vcListen()); return; }
      if (nW <= 3 && /^(hola|hello|hi|hey|buenas|buenos|qu[eé] tal|ol[aá])\b/i.test(t.trim())) { vcSay([["¡Hola! ¿Y cómo te llamas?", true]], () => vcListen()); return; } // a greeting, not a name: ask kindly
      // v252 (5th S24 log): «me llamo» with the name cut off by the mic is not «carry on without a name»
      if (/^(me llamo|mi nombre es|my name is|soy|i'?m)[\s.!?]*$/i.test(t.trim())) { VC.askName = 2; vcSay([["¿Cómo? Dime solo tu nombre.", true]], () => vcListen()); return; }
      if (nW > 3) VC.askName = 0; // they went straight into a sentence: don't insist, answer it
      else if (VC.askName === 1) { VC.askName = 2; vcSay([["Perdona, no te he oído bien. ¿Cómo te llamas?", true], ["You can say: «Me llamo…»", false]], () => vcListen()); return; }
      VC.askName = 0; // asked twice: carry on without a name
    }
    // v254: a short, evidence-based recap before goodbye (what was practised, what went well, one thing to revisit, next step)
    if (cmd === "end") { let R = null; try { R = vcRecap(); } catch (e) {} /* v379 (FR-01): one recap for every way a call ends; said here, shown on the card */
      vcSay((R && R.say ? [[R.say, true]] : []).concat([["¡Hasta luego!", true], ["Great talking with you.", false]]), () => vcEnd({ R, spoken: 1 })); return; }
    if (cmd === "stop" && !(window.__drillOn && window.__drillOn())) { VC.patient = Date.now() + 30000; vcListen(); return; }
    if (cmd === "repeat" && !(window.__drillOn && window.__drillOn())) { if (VC.lastPro) { if (vcLadder(t, true, g)) return; vcSay(VC.lastPro, () => vcListen()); } else vcListen(); return; }
    /* v379 (FR-06–08): «no entiendo» climbs the support ladder (slower → simpler Spanish → the key word in English → English
       explanation → an easier question) instead of switching to English at once. Explicit «¿qué significa…?» / «en inglés» still
       get English at once. Any other answer ends the ladder for that point. */
    /* v433 AWARE: a protest is acknowledged first; with a request inside it, Profe says sorry and does what they asked */
    if (ACT && ACT.k === "protest") {
      VC.lastPro = "Vale, perdona. " + (VC.goal ? "¿Seguimos con lo que me pediste, o prefieres otra cosa?" : "¿Qué prefieres hacer ahora?"); try { window.__vlog("call", "aware · protest acknowledged"); } catch (e) {}
      vcSay([[VC.lastPro, true]], () => vcListen()); return; }
    /* v433 (15 Dec replay): inside a verb drill, «sigamos / quiero seguir / podemos seguir» goes on with the drill and «¿puedes repetir?»
       repeats its question — never graded as an answer, and «para, profe» isn't «stop» when it is followed by «quiero seguir» */
    if (ACT && (window.__drillOn && window.__drillOn())) { const Dd = window.__drill && window.__drill(), qd = (() => { try { return window.__drillAsk ? window.__drillAsk() : ""; } catch (e) { return ""; } })();
      if (Dd && !Dd.done && qd && ACT.k === "move") { try { window.__vlog("call", "aware · in the drill, «" + t.slice(0, 40) + "» → go on"); } catch (e) {} VC.lastPro = "Vale, seguimos. " + qd; vcSay(VC.lastPro, () => vcListen()); return; }
      if (Dd && !Dd.done && !Dd.chk && qd && ACT.k === "say" && nW <= 4 && !/sigue|seguimos|contin/i.test(low) /* «sí, sigue»: the drill asks for the form itself (v252) */ && /^\W*(?:s[ií]|vale|ok(?:ay)?|claro|bueno|perfecto|ya|entiendo|comprendo|entendido|de acuerdo)(?![a-záéíóúñ])/i.test(low) && !/(?:^|\s)(?:me|te|le|nos|os|les)\s+\S+/i.test(low) && !/(?:^|\s)(?:yo|t[uú]|[eé]l|ella|nosotros|ellos)\s+\S+(?:o|as|a|amos|an|es|e|emos|en|imos|í|aste|ó)(?![a-záéíóúñ])/i.test(low.replace(/(?:^|\s)yo\s+(?:comprendo|entiendo)/, ""))) { try { window.__vlog("call", "aware · in the drill, «" + t.slice(0, 40) + "» is an OK, not an answer: the question again"); } catch (e) {} VC.lastPro = "¡Bien! Entonces: " + qd; vcSay(VC.lastPro, () => vcListen()); return; }
      if (Dd && !Dd.done && ACT.k === "repair" && !/repet|rep[ií]t|otra vez|again|repeat/i.test(low)) { let rp = ""; try { const an = Dd.q && Dd.q.ans; if (an) { rp = "Mira, la respuesta es «" + an + "». Ahora dilo tú."; Dd.chk = 0; } } catch (e) {} if (rp) { try { window.__vlog("call", "aware · in the drill, «" + t.slice(0, 40) + "» → the answer to this question, with why"); } catch (e) {} VC.lastPro = rp; vcSay(rp, () => vcListen()); return; } }
      if (Dd && !Dd.done && ACT.k === "request" && !ACT.why.startsWith("verb drill")) { Dd.done = 1; if (/traduc|translat|ingl[eé]s\s+(?:a|al)\s+espa|english\s+(?:a|to)\s+(?:espa|spanish)/i.test(low)) VC.tOver = "quiero practicar traduciendo oraciones"; try { window.__vlog("call", "aware · a request in the middle of the drill: the drill ends" + (VC.tOver ? ", translation practice starts" : "")); } catch (e) {} }
      if (Dd && !Dd.done && qd && ACT.k === "repair" && /repet|rep[ií]t|otra vez|again|repeat/i.test(low)) { try { window.__vlog("call", "aware · in the drill, «" + t.slice(0, 40) + "» → the question again"); } catch (e) {} VC.lastPro = qd; vcSay(qd, () => vcListen()); return; } }
    if (ACT && ACT.k === "request" && ACT.prot) { await new Promise((r) => vcSay([["Perdona.", true]], r)); if (!VC.on || g !== VC.gen) return; }
    if (VC_NU.test(t.trim()) && nW <= 9 && !(window.__drillOn && window.__drillOn()) && VC.lastPro && vcP("lang", "bilingual") !== "english") { if (vcLadder(t, false, g)) return; }
    else if (VC.lad) { try { window.__vlog("call", "ladder: they answered, back to normal (step " + VC.lad.step + ")"); } catch (e) {} VC.lad = null; }
    if (cmd === "slower" || cmd === "faster") { const r0 = vcRate(), r1 = Math.max(0.7, Math.min(1.2, +(r0 + (cmd === "slower" ? -0.1 : 0.1)).toFixed(1))); TS.vc_rate = r1; tsave(); window.__vcRate = r1; vcPaintBar();
      vcSay(cmd === "slower" ? [["Vale, más despacio.", true], ["Okay, slower.", false]] : [["Vale, más rápido.", true], ["Okay, a bit faster.", false]], () => vcListen()); return; }
    // the learner's own instructions for the call ("you're the waiter", "speak slowly", "explain my mistakes in English")
    if (/\b(you(?:'re| are) (?:the|a|my)|act as|be (?:the|a)|let'?s practi[cs]e|eres (?:el|la|un|una|mi)|haz de|explain (?:my )?(?:mistakes|errors|things) in english|correct (?:me|my)|don'?t correct|no me corrijas|corr[ií]geme|only (?:in )?spanish|solo (?:en )?espa[nñ]ol|speak (?:to me )?in (?:english|spanish))\b/i.test(t)) {
      VC.instr.push(t.slice(0, 160)); VC.instr = VC.instr.slice(-6);
      if (/speak slow|habla despacio|more slowly/i.test(t) && vcRate() > 0.85) { TS.vc_rate = 0.85; tsave(); window.__vcRate = 0.85; vcPaintBar(); }
      if (/only (?:in )?spanish|solo (?:en )?espa/i.test(t)) { TS.vc_lang = "immersion"; tsave(); }
      if (/explain (?:my )?(?:mistakes|errors|things) in english|in english/i.test(t) && vcP("lang", "bilingual") === "immersion") { TS.vc_lang = "bilingual"; tsave(); }
    }
    // v240: English only when asked, or to coach a mistake the learner keeps making (counted across the call)
    VC.wantEn = VC.ladEn || /\b(in english|en ingl[eé]s|explain (it|that|this)?\s*(to me )?in english|what does .{1,40} mean|qu[eé] significa)\b/i.test(t) || (vcP("lang", "bilingual") === "english" && /\b(no entiendo|i don'?t understand)\b/i.test(t)); VC.ladEn = false;
    if (VC.wantEn) VC.enTo = (VC.turnN || 0) + 2;
    { let I = null; try { I = window.__aiIntent && window.__aiIntent(t); } catch (e) {} // v375: «can we speak English?» lasts until they ask for Spanish again
      if (I && ((I.k === "style" && I.key === "en") || I.k === "learnEn")) { VC.enStay = true; VC.wantEn = true; try { window.__vlog("call", "learner asked for English: English allowed until they ask for Spanish"); } catch (e) {} }
      else if (I && I.k === "style" && I.key === "es") VC.enStay = false; }
    try { if (VC.tm && (VC.wantEn || VC.enStay)) VC.tm.en++; } catch (e) {}
    /* v379 (FR-16): after four replies in English, one offer to go back to Spanish */
    if (VC.enOffer === 1 && VC.enStay) { VC.enOffer = 2; if (/^(s[ií]|yes|yeah|ok(?:ay)?|vale|claro|dale|sure|por qu[eé] no|bueno)(?![a-záéíóúñ])/i.test(low) && nW <= 5) { VC.enStay = false; try { window.__vlog("call", "back to Spanish (accepted the offer)"); } catch (e) {} vcSay([["¡Perfecto! Seguimos en español.", true]].concat(VC.lastQ ? [[VC.lastQ, true]] : []), () => vcListen()); return; } }
    /* v379 (FR-17): a hesitant or very short answer → the next question easier, with a choice */
    { const openQ = /¿[^?]*\?\s*$/.test(String(VC.lastPro || "")) && !/^¿\s*(?:te gusta|tienes|eres|est[aá]s|quieres|vives|puedes|sabes|hay)(?![a-záéíóúñ])/i.test((String(VC.lastPro || "").match(/¿[^?]*\?\s*$/) || [""])[0]);
      window.__vcHes = !resumed && !(window.__drillOn && window.__drillOn()) && (/^(?:e+h*|e+m+|m+|mmm+|este+|pues+|bueno+)\W+(?:e+h*\W+|e+m+\W+|pues\W+)*/i.test(low) && nW <= 5 || (openQ && nW <= 2 && !/^(s[ií]|no)\W*$/i.test(low))); }
    VC.coachNow = null; const offPol = !!(window.__safeIn && window.__safeIn(t, { peek: 1 }));
    if (!offPol && !resumed) { let up = null; try { up = vcHearLevel(t); } catch (e) {} if (up) { await new Promise((r) => vcSay([[up, true]], r)); if (!VC.on || g !== VC.gen) return; } } // v371: an off-policy line is never repeated back as «Se dice…»
    if (!offPol && !resumed) try { const thr = vcP("enhelp", "3"); if (thr !== "off" && typeof quickFixes === "function") { VC.errs = VC.errs || {};
      (window.__sttSure ? window.__sttSure(quickFixes(t), t) : quickFixes(t)).forEach((f) => { const k = String(f.why || f.from + "→" + f.to).slice(0, 80); VC.errs[k] = (VC.errs[k] || 0) + 1;
        if (!VC.coachNow && VC.errs[k] >= +thr) { VC.coachNow = { why: String(f.why || ("«" + f.from + "» → «" + f.to + "»")).slice(0, 160), to: f.to, n: VC.errs[k] }; VC.errs[k] = 0; VC.coached = (VC.coached || 0) + 1; } }); } } catch (e) {}
    // v249 «correct me more»: when the app's own checker finds a real mistake, Profe says the right sentence at once
    // («Se dice: …»), then the AI carries on (told not to repeat it). Not in a drill (it grades its own answers), not in
    // «review at the end» mode, not when English coaching takes this turn.
    /* v378: the learner's mistakes one at a time (tools/CORRECTION_SPEC.md) in «Correct every mistake» and «Immediate coaching»:
       the app's checker + (with Claude) a short AI check; «Dijiste… Se dice… why… Repite», then the answer goes to window.__cx.
       The conversation's reply to this sentence comes after the last correction (vcTurn(back) → resumed). */
    /* v402 (behavioural audit): how much to correct is the learner's call, said any way they like. «Puedes corregirme» turns corrections on;
       «no me corrijas» off; «you keep correcting… it's annoying», «solo quiero hablar» → conversation first (the rest kept for the summary).
       A sad or difficult moment (a death, an illness, a break-up, «estoy triste») gets care first: its mistakes wait for the summary. */
    window.__vcSad = false;
    if (!resumed && !offPol) { const lw = low;
      const off = /no me corrijas|deja de corregirme|sin correcciones|stop correcting|don'?t correct me|no corrections/.test(lw);
      const less = !off && /(you|t[uú]) (keep|always|siempre)\s*(correct|corrig)|too many corrections|demasiadas correcciones|(it'?s|that'?s|es|eso es) (so )?(annoying|molesto|frustrante|cansado)|i (just|only) want to (talk|chat|speak)|(solo|s[oó]lo|nada m[aá]s) quiero (hablar|charlar|conversar|platicar)|corr[ií]geme menos|correct me less|less correct/.test(lw);
      const on = !off && !less && /(puedes|podr[ií]as|quiero que me|por favor) corregir(me)?|corr[ií]geme|corr[ií]jame|correct (me|my)|fix my (grammar|mistakes|spanish)/.test(lw);
      if (off || less || on) { VC.cxOff = off; VC.cxFlow = less ? 1 : 0; if (on && (vcP("corr", "every") === "end" || vcP("corr", "every") === "flow")) VC.cxEvery = 1; else if (!on) VC.cxEvery = 0;
        try { window.__vlog("call", "corrections " + (off ? "off" : less ? "lighter (conversation first)" : "on, every mistake") + " — the learner asked"); window.__lrn && window.__lrn.prof("pref", off ? "off" : less ? "less" : "on"); } catch (e) {}
        const ln = off ? "De acuerdo, sin correcciones. Lo que vea lo repasamos al final." : less ? "Entiendo. Vamos a conversar con más libertad: solo te corregiré lo importante, y lo demás lo vemos al final." : "¡Claro! A partir de ahora te corrijo cada error, uno por uno.";
        VC.lastPro = ln; vcSay([[ln, true]], () => vcListen()); return; }
      if (/(se |ha |han )?(muri[oó]|murieron|falleci[oó]|fallecieron)|\bmuerte\b|funeral|velorio|entierro|estoy (muy |tan |un poco )?(triste|deprimid[oa]|mal de [aá]nimo)|me siento (muy |tan )?(triste|sol[oa]|deprimid[oa])|depresi[oó]n|c[aá]ncer|me divorci|nos divorci|me separ[eé]|me dej[oó]|perd[ií] (mi|el) (trabajo|empleo|beb[eé])|me despidieron|accidente|est[aá] (muy )?enferm[oa]|ansiedad|passed away|\bdied\b|i'?m (so |very )?(sad|depressed)/.test(lw)) {
        window.__vcSad = true; try { window.__lrn && window.__lrn.prof("mood", "hard"); } catch (e) {} } }
    VC.fixSaid = resumed ? VC.cxFixed || null : null; window.__vcRecast = null;
    /* v403: ONE decision per learner turn (cxDecide): correct now / recast / hold for the summary / care first / nothing — from the
       correction mode, the learner's requests, the moment, how often this mistake came back (this call and earlier calls) and how far
       the learner already is with that form (learning states, tools/learner.js). Every decision is kept with its reasons (VC.trace →
       Session vitals, the call summary, window.__cxTrace). */
    if (!resumed) try { const D = await cxDecide(t, { offPol, nW, g }); if (!VC.on || g !== VC.gen) return;
      if (D.act === "correct") { VC.coachNow = null; VC.cxFixed = window.__cx.apply(t, D.now);
        try { window.__ssFix && window.__ssFix(VC.cxFixed, String(D.now[0].why || D.now[0].en || "grammar").slice(0, 70)); } catch (e) {}
        const parts = window.__cx.start(t, D.now, "call", { bi: D.bi }); VC.lastPro = parts.map((x) => x[0]).join(" ");
        vcSay(parts, () => vcListen()); return; }
      if (D.act === "recast") { const f = D.recast[0]; window.__vcRecast = "(In your reply use «" + f.right + "» once, naturally, the way a friend repeats something back — they said «" + f.wrong + "». Don't say it was a mistake, don't say «Se dice».)"; VC.recastNow = { f, g }; } } catch (e) { try { window.__vlog("call", "decision failed: " + e.message); } catch (x) {} }
    if (!resumed) VC.cxFixed = null;
    vcSet("thinking"); VC.tTurn = Date.now(); VC.thinkT = performance.now(); VC.thinkSide = Math.random() < 0.5 ? -1 : 1; VC.handOn = !VC.handLast && Math.random() < 0.3; VC.handLast = VC.handOn; try { vcFillerArm(t, g); } catch (e) {} const h0 = location.hash; vcHold(t, g);
    if (window.__vcThinkDelay) await new Promise((r) => setTimeout(r, window.__vcThinkDelay)); // tests: a slow answer
    if (!VC.on || g !== VC.gen) return;
    let n0 = 0; try { n0 = tCur ? tCur.msgs.length : 0; } catch (e) {}
    // a continued turn replaces the half-sentence that was sent first (so the model sees the learner's words once, complete)
    if (VC.contDrop && t.indexOf(VC.contDrop) === 0) { try { const k = tCur.msgs.map((m) => m.r === "u" && m.c === VC.contDrop).lastIndexOf(true); if (k >= 0) tCur.msgs.splice(k, 1); } catch (e) {} } VC.contDrop = null;
    window.__vcRc = null; window.__vcRcUsed = false; let rcE = null; try { rcE = vcRcDue(); if (rcE) window.__vcRc = "(When you reply, react to what they said, then ask a question whose natural answer uses «" + rcE.to + "» (as in «" + rcE.r + "»). Do not mention any earlier mistake.)"; } catch (e) {}
    // v415: one notebook retest a call (a corrected form due on its 1–2–4–7–14–30-day schedule), when no in-call re-check is waiting
    try { const NBk = window.__nb; if (NBk) { NBk.scan(t); if (!rcE && !VC.nbRt && VC.turnN >= 3 && !window.__drillOn) { const it = NBk.retestDue(); if (it) { VC.nbRt = 1; window.__vcRc = "(When you reply, react to what they said, then ask a question whose natural answer uses «" + it.r + "». Do not mention any earlier mistake.)"; try { window.__vlog("learn", "notebook retest due: «" + it.r + "»"); } catch (e) {} } } } } catch (e) {}
    { const tx = VC.tOver || t; VC.tOver = null; try { await tSend(tx, true); } catch (e) {} } // v433: a request rewritten to the activity it asks for
    window.__vcHes = false;
    if (VC.enStay && VC.enOffer === 0 && ++VC.enN >= 4) { VC.enOffer = 1; VC.enOfferNow = true; }
    if (rcE) { if (window.__vcRcUsed) { rcE.rcAsk = 1; rcE.rcAskT = VC.turnN; VC.rcLast = VC.turnN; if (VC.tm) VC.tm.rcN++; try { window.__vlog("call", "re-check asked: a question that needs «" + rcE.to + "»"); } catch (e) {} } window.__vcRc = null; }
    VC.wantEn = false; VC.coachNow = null; VC.fixSaid = null; window.__vcLad = null; VC.ladGloss = false;
    if (!VC.on || g !== VC.gen) return;
    let m = null; try { m = tCur && tCur.msgs.length > n0 ? [...tCur.msgs].reverse().find((x) => x.r === "a") : null; if (m && m.c && !m.err) VC.lastPro = vcPlain(m.c); } catch (e) {}
    /* v403: did Profe's reply really model the form (a recast)? kept in the decision's trace and the log */
    if (VC.recastNow && VC.recastNow.g === g) { const rf = VC.recastNow.f; VC.recastNow = null; window.__vcRecast = null; let ok = false;
      try { const X = window.__cx, sd = X.snd(m && m.c || ""), to = X.snd(/leave it out|remove/i.test(rf.to || "") ? "" : (rf.to || rf.right)); ok = !!to.length && to.every((x) => sd.includes(x)); } catch (e) {}
      const Tl = (VC.trace || []).slice(-1)[0]; if (Tl && Tl.act === "recast") Tl.modeled = ok; try { window.__vlog("call", "recast " + (ok ? "modeled in the reply: «" + rf.right + "»" : "NOT in the reply (the AI didn't use «" + rf.right + "»)")); } catch (e) {} }
    // the chat wrote an answer but didn't say it (no AI engine, a typed-style reply): the call says it
    const spoke = (AV.lastBegin || 0) >= VC.tTurn - 50 || AV.speaking || AV.q > 0;
    if (!spoke && location.hash === h0) {
      if (m && m.c && !m.err) { vcSay(vcPlain(m.c), () => vcListen()); return; }
      if (m && m.err) { VC.lastPro = "To chat freely I need Profe's AI. Turn it on in Profe's settings. Meanwhile I can open your lesson, play audio or start a practice."; vcSay([["Para conversar necesito la inteligencia artificial de Profe.", true], ["To chat freely I need Profe's AI: turn it on in Profe's settings, under History and settings. Meanwhile I can open your lesson, play audio or start a practice.", false]], () => vcListen()); return; }
    }
    // an app command opened something (a lesson, a video, a song): the call steps aside, clearly, until the learner comes back
    const opened = location.hash !== h0 && !/^#?$/.test(location.hash);
    try { const q0 = (String(VC.lastPro || "").match(/¿[^?]*\?/g) || []).pop(); if (q0) VC.lastQ = q0; } catch (e) {}
    if (VC.enOfferNow && !opened) { VC.enOfferNow = false; try { window.__vlog("call", "offered to go back to Spanish"); } catch (e) {} vcQuietThen(() => { if (!VC.on || g !== VC.gen) return; vcSay([["¿Volvemos al español?", true], ["Shall we go back to Spanish? Just say «sí».", false, 1]], () => vcListen()); }); return; }
    vcQuietThen(() => { if (!VC.on || g !== VC.gen) return; if (opened) vcMinimize(); else vcListen(); });
  }

  /* ---------- open, pause, end ---------- */
  function vcPaintBar() { const b = document.querySelector('#vcall [data-act="vc-rate"] .vc-rt'); if (b) b.textContent = vcRate().toFixed(1) + "×"; }
  function vcTimer() { clearInterval(VC.tick); VC.tick = setInterval(() => { const e = document.getElementById("vc-time"); if (!e || !VC.on) return; const s = Math.floor((Date.now() - VC.t0) / 1000); e.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }, 1000); }
  function vcOpen() { try { setTimeout(() => window.__adPump && window.__adPump(), 1200); } catch (e) {} /* v464 */
    try { window.__natStopBg && window.__natStopBg(); } catch (e) {} /* v408 */
    if (!vcEnabled()) return; if (VC.on) { vcResume(); return; }
    VC.goal = null; VC.goalVerb = null; VC.frus = 0; window.__vcFrus = 0; VC.act = null; VC.presSaid = 0; clearTimeout(VC.muteT); /* v433 */
    VC.cfN = 0; VC.nameSeen = []; /* v357: names heard in this call */ VC.heard = null; /* v373: level heard in this call */ VC.langFails = 0; clearTimeout(VC.lnT); VC.enStay = false; VC.askedRep = false; clearTimeout(VC.nhT); VC.cxOff = false; VC.cxFlow = 0; VC.cxEvery = 0; VC.flowSeen = {}; VC.trace = []; VC.recastNow = null; window.__vcRecast = null; VC.cxBack = null; VC.cxFixed = null; try { window.__cx && window.__cx.stop(); } catch (e) {}
    try { if (typeof listening !== "undefined" && listening) stopListening(); } catch (e) {}
    try { if (typeof HF !== "undefined" && HF.eng === "on") { VC.wasWake = true; hfWakeStop(); } } catch (e) {}
    try { speechSynthesis.cancel(); } catch (e) {}
    Object.assign(VC, { on: true, muted: false, paused: false, t0: Date.now(), gen: VC.gen + 1, lastPro: "", turns: 0, instr: [], empties: 0, fails: 0, metrics: [], blocked: false });
    /* v379 (FR-21): teaching metrics for this call; held corrections («end of session» / «the rest at the end») */
    VC.tm = { lw: 0, pw: 0, enW: 0, corr: 0, ok: 0, rc: 0, rcN: 0, lad: 0, en: 0, lost: 0 }; VC.held = []; VC.lost0 = (window.__mgLost && window.__mgLost.lost) || 0; VC.recapDone = false; VC.lad = null; VC.ladGloss = false; VC.ladEn = false; window.__vcLad = null; VC.turnN = 0; VC.rcLast = 0; window.__vcRc = null; VC.enN = 0; VC.enOffer = 0; VC.typing = false; VC.hist = ""; VC.hc = null; VC.hcN = 0; VC.errs = {}; /* v379: a repeated mistake is counted within one call (it carried over to the next call) */ try { VC.hist = vcHistLine(); if (VC.hist) window.__vlog("call", "history for the brief: " + VC.hist); } catch (e) {} try { window.__cx && window.__cx.reset && window.__cx.reset(); } catch (e) {}
    try { window.__vlog("call", "call started · Profe " + pName() + " · build " + (window.__BUILD || "?")); } catch (e) {}
    /* v250 (S24 log: two restarts in the first 15 s of a call): loading the AI model (~2 GB) while the scene starts and the
       greeting plays ran the phone out of memory. The model now loads after the greeting, when the call is listening; after
       a restart during a call, calls run in SAFE MODE for a day (lighter scene without blur; the model loads with the
       learner's first sentence). */
    VC.safe = (() => { try { return Date.now() - (+localStorage.getItem("rd-vcsafe") || 0) < 24 * 3600000; } catch (e) { return false; } })();
    try { window.__sttOwnLog && window.__sttOwnLog(); } catch (e) {}
    VC.primed = false; VC.preloadAt = VC.safe ? 0 : 1; if (VC.safe) try { window.__vlog("call", "safe mode (the app restarted during an earlier call)"); } catch (e) {}
    hookSpeech(); window.__vcOn = true; window.__vcRate = vcRate(); VC.cc = vcP("cc", true) !== false;
    let root = document.getElementById("vcall"); if (!root) { root = document.createElement("div"); root.id = "vcall"; root.className = "vc"; root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "Video call with " + pName()); document.body.appendChild(root); }
    root.innerHTML = vcxHTML(); root.hidden = false; try { phOpen(root); } catch (e) { phOff("open: " + (e && e.message || e)); } /* v381 */ root.classList.toggle("vc-safe", !!VC.safe || !!window.AndroidTTS); /* v251: the lighter scene is the default in the Android app (the full one crashed the S24 with the AI model loaded; the light one ran 13 min) */ document.body.classList.add("vc-open"); root.classList.toggle("vc-noyou", vcTxt() === "pro"); vcSet("connecting"); vcTimer(); vcAnimate();
    { const cb = root.querySelector("#vc-cap"); if (cb) { const hold = () => { cb.__user = true; clearTimeout(cb.__ut); cb.__ut = setTimeout(() => { cb.__user = false; }, 6000); }; cb.addEventListener("touchmove", hold, { passive: true }); cb.addEventListener("wheel", hold, { passive: true }); } }
    const pill = document.getElementById("vc-pill"); if (pill) pill.remove();
    const nm = TS.lname ? ", " + TS.lname : "";
    const en = vcP("lang", "bilingual") === "english", fem = (() => { try { return pvGender() === "f"; } catch (e) { return false; } })();
    // v245: the first time ever (no name yet), Profe introduces himself and asks the learner's name; later calls greet by name
    VC.askName = !TS.lname ? 1 : 0;
    const back = ["¡Qué alegría verte otra vez!", "¡Qué bueno verte de nuevo!", "¡Me alegra mucho verte!"][Math.floor(Math.random() * 3)];
    const prof = (fem ? "profesora" : "profesor");
    /* v395 (learner: «give him a few ways to start the call instead of the same all the time… a mild sense of humour»): several
       openings, never the same one twice in a row, by time of day, with a light joke now and then; the playful ones only from A2 up */
    const hr = new Date().getHours(), sal = hr < 12 ? "¡Buenos días" : hr < 19 ? "¡Buenas tardes" : "¡Buenas noches", P = pName();
    let lvN = 2; try { lvN = Math.max(1, "a1a2b1b2c1c2".indexOf(String(vcLevel() || "a2").toLowerCase()) / 2 + 1); } catch (e) {}
    const pick = (arr, key) => { const ok = arr.filter((x) => (x.lv || 1) <= lvN); let i = Math.floor(Math.random() * ok.length); if (ok.length > 1 && TS[key] === ok[i].k) i = (i + 1) % ok.length; TS[key] = ok[i].k; return ok[i].g; };
    const G_NEW = [
      { k: 1, g: [["¡Hola! Soy " + P + ", tu " + prof + " de español. ¡Qué alegría conocerte!", true], ["¿Cómo te llamas?", true]] },
      { k: 2, g: [[sal + "! Soy " + P + ", tu " + prof + " de español. Encantad" + (fem ? "a" : "o") + ".", true], ["¿Y tú, cómo te llamas?", true]] },
      { k: 3, lv: 2, g: [["¡Hola, hola! Aquí " + P + ", tu " + prof + " de español… y de café, si hace falta.", true], ["¿Cómo te llamas?", true]] },
      { k: 4, lv: 2, g: [["¡Hola! Soy " + P + ", tu " + prof + " de español. Prometo no poner exámenes sorpresa… bueno, casi nunca.", true], ["¿Cómo te llamas?", true]] },
      { k: 5, lv: 3, g: [[sal + "! Soy " + P + ", tu " + prof + " de español. Ya tengo el café listo y las ganas de hablar, también.", true], ["Para empezar, ¿cómo te llamas?", true]] }];
    const G_BACK = [
      { k: 1, g: [["¡Hola" + nm + "! " + back, true], ["¿De qué quieres hablar hoy?", true]] },
      { k: 2, g: [[sal + nm + "! ¿Cómo estás?", true]] },
      { k: 3, lv: 2, g: [["¡Mira quién está aquí! Hola" + nm + ".", true], ["¿Qué me cuentas?", true]] },
      { k: 4, lv: 2, g: [["¡Hola" + nm + "! Justo a tiempo: el café todavía está caliente.", true], ["¿De qué hablamos hoy?", true]] },
      { k: 5, lv: 2, g: [["¡Volviste" + nm + "! Ya pensaba que practicabas con otro profe.", true], ["¿Qué tal tu día?", true]] },
      { k: 6, lv: 3, g: [["¡Hola" + nm + "! Te echaba de menos. Bueno… un poquito.", true], ["¿Cómo te ha ido?", true]] },
      { k: 7, lv: 3, g: [["¡Hola" + nm + "! Hoy estoy de muy buen humor, así que vamos a aprovecharlo.", true], ["¿De qué quieres hablar?", true]] }];
    if (hr >= 21 || hr < 5) G_BACK.push({ k: 8, lv: 2, g: [[sal + nm + "! ¿Todavía con energía para un poco de español a estas horas?", true]] });
    let greet = VC.askName ? (en ? [["Hi! I'm " + P + ", your Spanish tutor. I'm so happy to meet you!", false], ["¿Cómo te llamas?", true], ["What's your name?", false]] : pick(G_NEW, "vc_grN"))
      : TS.vc_intro ? (en ? [["Hi" + nm + "! Great to see you again.", false], ["¿De qué quieres hablar hoy?", true]] : pick(G_BACK, "vc_grB"))
      : (en ? [["Hi" + nm + "! I'm " + P + ", your Spanish tutor.", false], ["¿De qué quieres hablar hoy?", true]] : [["¡Hola" + nm + "! Soy " + P + ", tu " + prof + " de español. ¡Qué alegría conocerte!", true], ["¿De qué quieres hablar hoy?", true]]);
    try { tsave(); } catch (e) {}
    if (!TS.vc_intro) { TS.vc_intro = 1; tsave(); }
    // v256: a call opened soon after a reset carries on in the last chat; an unfinished exercise resumes with its item
    const rs = window.__resumeSession && window.__resumeSession(); if (rs && rs.ask) { greet = [["¡Hola" + nm + "! Seguimos donde lo dejamos.", true], [rs.ask, true]];
      /* v385 (Tab S9 FE log 22:24:49–25:10: the call resumed «Traduce el verbo: they used to go (ir)», the answer «iban» came back as
         «Iván» and Profe asked «¿Te llamas Iván?»): a call that resumes an exercise didn't ask the name, so an answer is never taken as
         one (a clear «me llamo X» still is) */
      VC.askName = 0; }
    VC.lastPro = vcPlain(greet.map((x) => x[0]).join(" ")); vcCap("", VC.lastPro);
    /* v253 (5th and 6th S24 logs): opening Profe starts loading the AI model; a call started while it was still loading
       restarted the app both times (22:04 «DURING A CALL, AI model loading»), and the call started after «loaded» ran 12 min.
       The greeting waits for the model to finish loading (at most 90 s). */
    const go = () => { const g0 = VC.gen, w0 = Date.now(); vcSet("calling"); vcRing(true); const wait = () => { if (!VC.on || g0 !== VC.gen) { vcRing(false); return; }
      if (window.__natState === "loading" && Date.now() - w0 < 90000) { if (!VC.waitLog) { VC.waitLog = 1; try { window.__vlog("call", "waiting for the AI model to finish loading before the greeting"); } catch (e) {} } if (VC.st !== "calling") vcSet("calling"); setTimeout(wait, 500); return; }
      if (Date.now() - w0 < 1600) { setTimeout(wait, 1600 - (Date.now() - w0)); return; } // one ring, like a real call
      vcRing(false); vcToast("Connected" + (window.__aiShort && window.__aiShort() ? " · " + window.__aiShort() : "")); vcSet("connecting");
      // v254 (7th S24 log): the app still restarted when the greeting began 1.4 s after «model loaded» (a call that began
      // 2 s later ran fine); the greeting starts at least 4 s after the model finished loading
      const since = Date.now() - (window.__natLoadedAt || 0), settle = since < 4000 ? 4000 - since : 0;
      if (settle) try { window.__vlog("call", "model just loaded: greeting in " + (settle / 1000).toFixed(1) + " s"); } catch (e) {}
      VC.waitLog = 0; setTimeout(async () => { try { if (window.__nv) await window.__nv.warm(); } catch (e) {} if (VC.on && g0 === VC.gen) { try { const w = window.__nvWhy && window.__nvWhy(); if (w) vcBanner(w); } catch (e) {} /* v453 */ vcSay(greet, () => vcListen());
        /* v451: offered once, only when it can work */
        if (TS.vc_live == null && window.__lv && window.__lv.can()) setTimeout(() => { if (VC.on && TS.vc_live == null) vcBanner("New: talk with Profe live. He hears your voice directly, answers like a person, and you can talk over him. It uses your free Gemini key; your voice goes to Google, which may use it to improve its products.", '<button class="vc-o" data-act="vc-livego">Try it</button><button class="vc-o" data-act="vc-liveno">Not now</button>', "vc-offer"); }, 1500); } }, settle + 350); }; wait(); }; // v259: +350 ms so the ring's audio is released before Profe speaks
    try { const vm = window.__pvVoiceMatch && window.__pvVoiceMatch(); if (vm && vm.esG && vm.esG !== vm.want && !(window.__nvOn && window.__nvOn())) setTimeout(() => vcToast("This phone has no " + (vm.want === "m" ? "man’s" : "woman’s") + " voice for your Spanish variety, so Profe appears as " + vcLook() + "."), 1500); } catch (e) {}
    if (typeof IS_IOS !== "undefined" && IS_IOS && typeof MIC_OK !== "undefined" && !MIC_OK && typeof micAsk === "function") micAsk().then(() => go()); else go();
  }
  function vcMinimize() {
    VC.paused = true; vcStopMic(); const root = document.getElementById("vcall"); if (root) root.hidden = true; document.body.classList.remove("vc-open");
    let p = document.getElementById("vc-pill"); if (!p) { p = document.createElement("button"); p.id = "vc-pill"; p.type = "button"; p.dataset.act = "vc-resume"; document.body.appendChild(p); }
    p.innerHTML = vcI("video") + "<span><b>Call paused</b><small>Tap to talk to " + esc(pName()) + "</small></span>"; p.setAttribute("aria-label", "Return to the video call with " + pName());
  }
  function vcResume() { const root = document.getElementById("vcall"); if (!root) return; root.hidden = false; document.body.classList.add("vc-open"); const p = document.getElementById("vc-pill"); if (p) p.remove(); VC.paused = false; VC.empties = 0; vcListen(); }
  function vcCamOff() { if (VC.cam) { try { VC.cam.getTracks().forEach((t) => t.stop()); } catch (e) {} VC.cam = null; } const v = document.getElementById("vc-self"); if (v) { v.srcObject = null; v.hidden = true; } }
  async function vcCam() {
    if (VC.cam) { vcCamOff(); vcRepaint(); return; }
    try { if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw { name: "NotSupportedError" };
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 480 }, height: { ideal: 640 } }, audio: false }); if (!VC.on) { s.getTracks().forEach((t) => t.stop()); return; }
      VC.cam = s; vcRepaint(); const v = document.getElementById("vc-self"); if (v) { v.srcObject = s; v.hidden = false; try { await v.play(); } catch (e) {} }
    } catch (e) { const n = e && e.name; vcToast(/NotAllowed|Security/.test(n) ? "Camera blocked. You can keep talking with just your microphone." : "No camera available here. You can keep talking with just your microphone."); }
  }
  function vcRepaint() { // the bar only, so the face and captions keep their state
    const root = document.getElementById("vcall"); if (!root) return; const tmp = document.createElement("div"); tmp.innerHTML = vcxHTML(); const nb = tmp.querySelector(".vc-bar"), ob = root.querySelector(".vc-bar"); if (nb && ob) ob.replaceWith(nb);
    const cap = root.querySelector("#vc-cap"); if (cap) cap.hidden = !VC.cc; root.classList.toggle("vc-noyou", vcTxt() === "pro");
    const cd = root.querySelector(".vc-card"); if (cd) { if (VC.cc) delete cd.dataset.off; else cd.dataset.off = "1"; const cb = cd.querySelector(".vc-ccchip b"); if (cb) cb.textContent = "Subtítulos " + (VC.cc ? "activados" : "desactivados"); } /* v383 */
  }
  const vcTxt = () => (!VC.cc ? "off" : TS.vc_you === false ? "pro" : "all");
  function vcToast(t) { const root = document.getElementById("vcall"); if (!root) return; let e = root.querySelector(".vc-toast"); if (!e) { e = document.createElement("p"); e.className = "vc-toast"; e.setAttribute("role", "status"); root.appendChild(e); } e.textContent = t; clearTimeout(VC.tt); VC.tt = setTimeout(() => e.remove(), 4500); }
  /* ---------- v379 (FR-01–05, FR-12, FR-21): the end-of-call record ---------- */
  /* ---------- v403 thinking out loud (learner, 10 Dec: «when Profe is thinking it should be obvious, and he should use a filler word or
     expression to let the user know he is about to think about something… a wide vocabulary for that») ----------
     When the answer needs thought — a question to Profe, a request to explain, a disagreement, a long turn — he says a short filler
     380 ms into thinking; when any answer is slow (nothing said 1.6 s in) he says one too. Phrases by situation, by level (short and
     common at A1–A2, richer from B1) and by the Spanish variety, never the same one twice in a row (the last 8 are remembered across
     calls). The filler is said with the thinking pose; the reply waits for it to end (window.__sayFiller / __fillerBusy). Never in an
     exercise, never in a sad moment, Call settings › «Thinking out loud» turns it off. */
  const FILL = {
    q: { b: ["Buena pregunta…", "Mmm, buena pregunta.", "A ver…", "Déjame pensar…", "Pues mira…", "Mmm, a ver…", "¡Uy, buena pregunta!"],
      r: ["Uf, buena pregunta. A ver…", "Interesante pregunta… déjame pensarlo.", "Mmm, a ver cómo te lo digo…", "Pues, a ver por dónde empiezo…", "Esa es una buena pregunta, ¿eh?", "Mmm, déjame que lo piense un momento…", "Vaya pregunta… a ver…"] },
    ex: { b: ["A ver…", "Vale, a ver…", "Mmm, a ver cómo te lo explico.", "Bueno, mira…", "A ver, despacio…"],
      r: ["A ver cómo te lo explico de forma sencilla…", "Vale, vamos por partes…", "Bueno, déjame que te lo explique…", "Mmm, a ver, pensemos un ejemplo…", "A ver, te lo explico con calma…"] },
    op: { b: ["Mmm, pues…", "Buena pregunta… pues…", "A ver, déjame pensar…", "Mmm, interesante…"],
      r: ["Uf, eso es difícil… a ver…", "Mmm, tengo que pensarlo un poco…", "Buena pregunta… déjame pensar qué opino.", "Pues, a ver, hay varias formas de verlo…"] },
    dis: { b: ["Mmm, puede ser…", "Vale, a ver…", "Ah, a ver…", "Mmm, déjame pensar…"],
      r: ["Mmm, a ver, déjame pensarlo bien…", "Vale, puede que tengas razón… a ver…", "Hmm, déjame revisarlo…", "Interesante, a ver si lo entiendo bien…"] },
    long: { b: ["¡Qué interesante! A ver…", "Mmm…", "Ajá…", "Vaya…", "Ah, ya veo…"],
      r: ["Hmm, interesante lo que dices…", "Qué curioso… déjame pensar.", "Ajá, ya veo…", "Mmm, cuántas cosas… a ver…", "Vaya, eso da para hablar…"] },
    slow: { b: ["Mmm…", "A ver…", "Déjame pensar…", "Un momento…", "Eh…", "Pues…", "A ver, a ver…"],
      r: ["Mmm, déjame pensarlo un segundo…", "Espera, que lo pienso…", "Dame un segundo…", "Vamos a ver…", "A ver, a ver…", "Un momentito…"] },
    // by variety (added to every situation's pool)
    es: ["Vamos a ver…", "Venga, a ver…", "A ver, pues…"], esr: ["Eso tiene su miga…", "Déjame darle una vuelta…"],
    mx: ["Órale, a ver…", "Este…", "A ver, a ver…"], mxr: ["Órale, déjame pensarlo…"],
    co: ["Bueno, pues…", "Este…", "A ver pues…"], cor: ["Déjame pensar, pues…"],
    lat: ["Este…", "Déjame ver…", "A ver, pues…"], latr: ["Déjame ver cómo te digo…"] };
  window.__FILL = FILL; window.__vcFillPick = (k) => vcFillerPick(k);
  function vcFillerKind(t) { const lw = String(t || "").toLowerCase().trim(), n = (lw.match(/\S+/g) || []).length;
    if (/no estoy de acuerdo|eso no es (verdad|as[ií]|cierto)|te equivocas|you'?re wrong|i don'?t agree|no es correcto/.test(lw)) return "dis";
    if (/expl[ií]ca|no entiendo|por qu[eé] se dice|cu[aá]l es la diferencia|diferencia entre|c[oó]mo se usa|explain|difference between|how do (you|i) use/.test(lw)) return "ex";
    if (/qu[eé] (piensas|opinas|te parece)|crees que|tu opini[oó]n|what do you think|your opinion/.test(lw)) return "op";
    if (/\?|^(y )?(qu[eé]|c[oó]mo|por qu[eé]|cu[aá]l(es)?|cu[aá]ndo|d[oó]nde|qui[eé]n(es)?|cu[aá]nto|puedes|sabes|conoces|tienes|what|how|why|which|when|where|who|do you|can you|is there)(?![a-záéíóúñ])/.test(lw)) return "q";
    if (n >= 14) return "long"; return ""; }
  function vcFillerPick(kind) { const lv = (() => { try { return String(vcLevel() || "a2").toLowerCase(); } catch (e) { return "a2"; } })(), rich = /^(b1|b2|c1|c2)$/.test(lv);
    const acc = (() => { try { return String(S.accent || ""); } catch (e) { return ""; } })(), reg = (() => { try { return S.region; } catch (e) { return "latam"; } })();
    const v = reg === "es" || acc === "es-ES" ? "es" : acc === "es-MX" ? "mx" : acc === "es-CO" ? "co" : "lat", F = FILL[kind] || FILL.slow;
    let pool = F.b.concat(rich ? F.r : []).concat(kind === "slow" || kind === "long" ? FILL[v] : []).concat(rich && (kind === "slow" || kind === "op") ? FILL[v + "r"] : []);
    const last = Array.isArray(TS.vc_fillL) ? TS.vc_fillL : [], avoid = last.slice(-Math.max(1, Math.min(last.length, pool.length - 2))); let opts = pool.filter((x) => !avoid.includes(x)); if (!opts.length) opts = pool.filter((x) => x !== last[last.length - 1]); if (!opts.length) opts = pool;
    const r = typeof window.__fillRand === "function" ? window.__fillRand() : Math.random(), ph = opts[Math.floor(r * opts.length) % opts.length];
    TS.vc_fillL = last.concat([ph]).slice(-8); try { tsave(); } catch (e) {} return ph; }
  function vcFillerArm(t, g) { clearTimeout(VC.fillT); VC.fillT = 0;
    if (vcP("fill", "on") === "off" || window.__vcSad || (window.__drillOn && window.__drillOn()) || !window.__sayFiller) return;
    const k = vcFillerKind(t), r = typeof window.__fillRand === "function" ? window.__fillRand() : Math.random(), recent = (VC.fillHist || []).slice(-2).filter(Boolean).length;
    const fire = (kind) => { VC.fillT = 0; if (!VC.on || g !== VC.gen || VC.st !== "thinking" || AV.speaking || AV.q > 0) return; const ph = vcFillerPick(kind);
      VC.fillHist = (VC.fillHist || []).concat([1]).slice(-4); try { window.__vlog("call", "thinking out loud (" + kind + "): «" + ph + "»"); } catch (e) {} window.__sayFiller(ph); };
    VC.fillHist = (VC.fillHist || []).concat([0]).slice(-4); // replaced by 1 when a filler is said
    /* v404 (live Claude test: with Claude every reply takes 2–3 s, so EVERY turn got a «slow» filler — «Un momento… / Este… / Déjame
       ver… / Pues…» seven turns running): a filler is a habit, not a tic — after one in either of the last two turns the chance drops to 30 %
       for a question and to none for a slow answer, and «slow» means 2.2 s with nothing said */
    if (k && r < (recent >= 1 ? 0.3 : 0.85)) { VC.fillT = setTimeout(() => { VC.fillHist.pop(); fire(k); }, window.__fillEager != null ? window.__fillEager : 380); return; }
    if (recent >= 1 && window.__fillSlow == null) return;
    VC.fillT = setTimeout(() => { VC.fillHist.pop(); fire("slow"); }, window.__fillSlow != null ? window.__fillSlow : 2200); }
  /* ---------- v403 the per-turn decision (behavioural audit of v401, P1): what to do with this sentence's mistakes ----------
     correct   — said now, one at a time («Dijiste… Se dice… Repite»), the CX engine
     recast    — Profe's reply uses the right form once, naturally (no «Se dice»); kept for the summary too
     hold      — kept for the end-of-call summary
     care      — a sad or difficult moment: nothing corrected, kept for the summary
     Rules (research: explicit correction works best for mistakes that come back and for forms not yet acquired; recasts suit
     conversation and slips of forms the learner already controls; corrections lose effect when every turn gets one — Lyster &
     Ranta 1997, Ellis 2009, Li 2010): the learner's own request wins; «Correct every mistake» corrects everything not yet acquired
     and recasts slips of forms they already use right on their own; «Conversation first» recasts a first mistake and corrects one
     that came back (this call, or 3+ times / after being learned in earlier calls); after three turns in a row with corrections, one
     at a time unless the learner asked for every mistake. */
  function vcTrace(T) { VC.trace = VC.trace || []; VC.trace.push(T); if (VC.trace.length > 40) VC.trace.shift();
    try { window.__vlog("call", "decision · " + T.act + (T.items.length ? " · " + T.items.map((x) => "«" + x.w + "» → «" + x.r + "»" + (x.st >= 0 ? " [" + ((window.__lrn && window.__lrn.ST[x.st]) || x.st) + "]" : "") + (x.call > 1 ? " ×" + x.call + " this call" : "") + (x.past ? " (" + x.past + "× before)" : "")).join("; ") : "") + " — " + T.why.join("; ")); } catch (e) {} }
  window.__cxTrace = () => (VC.trace || []).slice();
  window.__cxDecide = (t, o) => cxDecide(t, Object.assign({ nW: (String(t).match(/\S+/g) || []).length, g: VC.gen, offPol: false }, o || {})); // tests
  async function cxDecide(t, o) {
    const drill = !!(window.__drillOn && window.__drillOn());
    if (o.offPol || drill || o.nW < 2 || !window.__cx) return { act: "none" };
    /* v453 (Tab 28 Dec 17:42:40: «hola profe buenas tardes» waited 3.3 s for an AI check of its grammar) */
    if (/^(?:(?:hola|buen[oa]s?|d[ií]as?|tardes|noches|profe|profesora?|qu[eé] tal|(?:muchas )?gracias|c[oó]mo est[aá]s?|encantad[oa]|mucho gusto|igualmente)[\s,.!¡¿?]*)+$/i.test(String(t).trim().replace(/^[¡¿]/, "")) && !/buenas d[ií]as|buenos (?:tardes|noches)/i.test(t)) return { act: "none" };
    /* v404 (live Claude test: «can you explain the preterite in English please» got «Una corrección… Escribiste en inglés»): an English turn
       and a request (a meaning, «how do you say», a style or topic change, a repeat…) are never corrected */
    try { if (window.__isEnTurn && window.__isEnTurn(t)) return { act: "none" }; const I = window.__aiIntent && window.__aiIntent(t); if (I && /^(mean|say|that|style|stop|rep|review|expEn|learnEn)$/.test(I.k || "")) return { act: "none" }; } catch (e) {} /* a topic answer («yo soy cansado hoy» after «¿De qué quieres hablar?») is still corrected */
    const L = window.__lrn, tb = (() => { try { return window.__TB ? String(window.__TB() || "") : ""; } catch (e) { return ""; } })(), aiOn = /^(api|claude|native|local)$/.test(tb), claude = tb === "api" || tb === "claude";
    const mode = VC.cxEvery ? "every" : VC.cxFlow ? "flow" : vcP("corr", "every");
    if (vcAware() && VC.act && VC.act.k !== "say") { try { window.__vlog("call", "aware · no correction: the turn is a " + VC.act.k); } catch (e) {} return { act: "none" }; } // v433: only answers and statements are corrected
    let items = window.__cx.items(t, []);
    if ((mode === "every" || mode === "now") && !VC.cxOff && !window.__vcSad && claude) { vcSet("thinking"); const ai = await window.__cx.ai(t, 4500); if (!VC.on || o.g !== VC.gen) return { act: "none" }; if (ai && ai.length) items = window.__cx.items(t, ai); }
    items = vcCxFilter(t, items); // v433: never on misheard words, and AI items must be about form
    if (mode === "end" && claude && !window.__vcSad) window.__cx.ai(t, 9000).then((ai) => { if (ai && ai.length && VC.on) vcHold2(vcCxFilter(t, window.__cx.items(t, ai))); }).catch(() => 0);
    if (!items.length) return { act: "none" };
    VC.flowSeen = VC.flowSeen || {};
    const info = items.map((f) => { const k = L ? L.key(f) : String(f.from) + "→" + String(f.to), e = L ? L.get(f) : null, call = (VC.flowSeen[k] = (VC.flowSeen[k] || 0) + 1);
      return { f, k, st: e ? e.st : -1, past: e ? e.n : 0, rel: e ? e.rel : 0, call, recur: call >= 2 || !!(e && (e.n >= 3 || e.rel >= 1)) }; });
    const T = { n: VC.turnN || 0, at: Date.now(), mode, act: "", why: [], items: info.map((x) => ({ w: x.f.wrong, r: x.f.right, st: x.st, past: x.past, call: x.call })) };
    const ev = (arr, kind) => arr.forEach((x) => { try { L && L.event(x.f, kind); } catch (e) {} });
    const hold = (arr, kind) => { if (!arr.length) return; vcHold2(arr.map((x) => x.f)); ev(arr, kind || "held"); };
    const out = (act, extra) => { T.act = act; vcTrace(T); return Object.assign({ act }, extra || {}); };
    if (window.__vcSad) { hold(info); T.why.push("a sad or difficult moment: care first, kept for the summary"); return out("care"); }
    if (VC.cxOff) { hold(info); T.why.push("the learner asked for no corrections"); return out("hold"); }
    if (mode === "end") { hold(info); T.why.push("«End-of-session review»: everything waits for the summary"); return out("hold"); }
    if (mode === "flow") {
      const rec = info.find((x) => x.recur);
      if (rec) { hold(info.filter((x) => x !== rec)); ev([rec], "told"); T.why.push("conversation first, but this one came back" + (rec.call >= 2 ? " (" + rec.call + "× this call)" : " (" + rec.past + "× in earlier calls)") + ": corrected once"); if (info.length > 1) T.why.push("the rest kept for the summary"); return out("correct", { now: [rec.f], bi: false }); }
      if (aiOn) { const one = info[0]; hold(info.filter((x) => x !== one)); hold([one], "recast"); T.why.push("conversation first, first time: Profe uses the right form in his reply instead of correcting"); return out("recast", { recast: [one.f] }); }
      hold(info); T.why.push("conversation first and no AI to model the right form: kept for the summary"); return out("hold"); }
    // «Correct every mistake» / «Immediate coaching»
    const slips = info.filter((x) => x.st === 3 && x.call < 2), rest = info.filter((x) => !slips.includes(x));
    if (!rest.length && aiOn) { const one = slips[0]; hold(slips.filter((x) => x !== one)); hold([one], "recast"); T.why.push("they already use «" + one.f.right + "» right on their own: a slip, so a recast instead of a correction"); return out("recast", { recast: [one.f] }); }
    let now = rest.length ? rest : slips; if (rest.length && slips.length) { hold(slips); T.why.push("slips of forms they already use right on their own: kept for the summary"); }
    if (now.length > 1 && vcP("cxn", "all") === "one") { hold(now.slice(1)); now = now.slice(0, 1); T.why.push("one correction per sentence (setting): the rest kept for the summary"); }
    const last = (VC.trace || []).slice(-3);
    if (!VC.cxEvery && now.length > 1 && last.length === 3 && last.every((x) => x.act === "correct") && T.n - last[0].n <= 3) { hold(now.slice(1)); now = now.slice(0, 1); T.why.push("corrected in each of the last three turns: one now, the rest for the summary"); }
    if (vcAware() && now.length > 1) { hold(now.slice(1)); now = now.slice(0, 1); T.why.push("one correction per turn in a call: the rest kept for the summary"); } // v433
    ev(now, "told"); T.why.push(VC.cxEvery ? "the learner asked to be corrected" : mode === "now" ? "«Immediate coaching»" : "«Correct every mistake»"); if (now.some((x) => x.recur)) T.why.push("one of them came back");
    return out("correct", { now: now.map((x) => x.f), bi: !!VC.coachNow }); }
  function vcHold2(items) { (items || []).forEach((f) => { if (!f || !f.right) return; const k = String(f.right).toLowerCase(); const h = VC.held.find((x) => x.r.toLowerCase() === k);
    if (h) { h.n++; return; } VC.held.push({ w: f.wrong, r: f.right, es: f.es || "", en: f.en || "", res: "held", n: 1 }); try { window.__ssFix && window.__ssFix(f.right, String(f.why || f.en || "grammar").slice(0, 70)); } catch (e) {} });
    if (VC.held.length > 12) VC.held.splice(0, VC.held.length - 12); }
  // corrections of this call: given (with how the repeat went) + held back, most frequent first
  function vcFixes() { let L = []; try { L = (window.__cx && window.__cx.log && window.__cx.log()) || []; } catch (e) {}
    const out = []; L.concat(VC.held || []).forEach((f) => { const k = String(f.r || "").toLowerCase(); if (!k) return; const o = out.find((x) => x.r.toLowerCase() === k); if (o) { o.n += f.n || 1; if (f.res === "ok") o.res = "ok"; return; } out.push(Object.assign({ n: 1 }, f)); });
    return out.sort((a, b) => (b.n || 1) - (a.n || 1)); }
  function vcRecap(keep) {
    const secs = Math.round((Date.now() - (VC.t0 || Date.now())) / 1000), fx = vcFixes(), held = fx.filter((f) => f.res === "held");
    let base = ""; try { base = window.__ssRecap ? window.__ssRecap() : ""; } catch (e) {}
    // held corrections are the review itself: say the three most frequent
    const say = [base].concat(held.length ? ["Tus correcciones: " + held.slice(0, 3).map((f) => "dijiste «" + f.w + "», se dice «" + f.r + "»").join("; ") + "."] : []).filter(Boolean).join(" ");
    const R = { t: Date.now(), secs, say, fixes: fx.slice(0, 10).map((f) => ({ w: f.w, r: f.r, es: f.es, res: f.res, n: f.n })), m: Object.assign({}, VC.tm || {}), mode: vcP("corr", "every") };
    /* v403: the decisions of this call (what Profe did with each mistake, and why) and what moved forward */
    R.trace = (VC.trace || []).slice(-20).map((x) => ({ n: x.n, act: x.act, why: x.why.join("; "), items: x.items, modeled: x.modeled }));
    try { const lg = window.__lrn ? window.__lrn.log(VC.t0 || 0) : [], seen = {}; R.learned = lg.filter((x) => /^(ok|recalled|used)$/.test(x.kind)).reverse().filter((x) => !seen[x.k] && (seen[x.k] = 1)).map((x) => ({ w: x.w, r: x.r, kind: x.kind })).slice(0, 6); } catch (e) { R.learned = []; }
    try { R.tricks = window.__mr ? window.__mr.top(3, VC.t0 || 1).map((x) => ({ n: x.n, t: x.t })) : []; } catch (e) { R.tricks = []; } /* v448 */
    return R; }
  /* v379 (FR-13/14): a corrected form comes back 3–6 turns later (the AI is asked for a question that needs it); using it right
     later — asked or not — is a passed re-check; using the old form again after the question counts as a recurring mistake */
  function vcRcScan(t) { const X = window.__cx; if (!X || !X.log) return; const L = X.log(), said = X.snd(t);
    L.forEach((e) => { if (e.rcAt == null && e.res) e.rcAt = VC.turnN - 1; });
    L.forEach((e) => { if (e.rcDone || e.rcAt == null || VC.turnN <= e.rcAt + 1 || !e.to || /leave it out|remove/i.test(e.to)) return;
      const toS = X.snd(e.to), frS = X.snd(e.from).filter((x) => !toS.includes(x)); if (!toS.length) return;
      if (toS.every((x) => said.includes(x)) && !frS.some((x) => said.includes(x))) { e.rcDone = 1; try { window.__lrn && window.__lrn.event(e, e.rcAsk ? "recalled" : "used"); } catch (x) {} if (VC.tm) { VC.tm.rc++; if (!e.rcAsk) VC.tm.rcN++; } try { window.__vlog("call", "re-check passed: used «" + e.to + "»" + (e.rcAsk ? "" : " (on their own)")); } catch (x) {} }
      else if (e.rcAsk && VC.turnN === e.rcAskT + 1 && frS.length && frS.some((x) => said.includes(x))) { e.rcDone = 1; try { window.__ssFix && window.__ssFix(e.r, "used again after a correction"); window.__vlog("call", "re-check missed: «" + e.from + "» again"); } catch (x) {} } }); }
  function vcRcDue() { const X = window.__cx; if (!X || !X.log || (window.__drillOn && window.__drillOn()) || (VC.rcLast && VC.turnN - VC.rcLast < 3)) return null;
    return X.log().find((e) => !e.rcDone && !e.rcAsk && e.rcAt != null && e.to && !/leave it out|remove/i.test(e.to) && VC.turnN - e.rcAt >= 3 && VC.turnN - e.rcAt <= 6) || null; }
  const VC_KB = false;
  function vcTypeShow(focus) { if (!VC_KB) return; /* v389: calls are spoken; no keyboard */ const f = document.getElementById("vc-type"); if (!f) return; f.hidden = false; const b = document.querySelector('#vcall [data-act="vc-kb"]'); if (b) b.setAttribute("aria-pressed", "true");
    if (focus) { VC.typing = true; vcStopMic(); vcSet("listening", "Type your answer, or tap ⌨ again to talk"); try { document.getElementById("vc-tin").focus(); } catch (e) {} } }
  function vcTypeHide() { const f = document.getElementById("vc-type"); if (f) f.hidden = true; const b = document.querySelector('#vcall [data-act="vc-kb"]'); if (b) b.setAttribute("aria-pressed", "false"); if (VC.typing) { VC.typing = false; if (!AV.speaking) vcListen(); } }
  function vcTypeSend() { const i = document.getElementById("vc-tin"); const t = i ? i.value.trim() : ""; if (!t || !VC.on) return; i.value = ""; VC.typing = true; vcStopMic();
    try { window.__sttLast = { heard: t, typed: 1, conf: 1, alts: [], unsure: [], low: false, t: Date.now() }; window.__vlog("call", "typed: «" + t.slice(0, 80) + "»"); } catch (e) {}
    VC.empties = 0; VC.fails = 0; VC.typedTurn = true; vcTurn(t); }
  window.__cxPromptOn = () => !!(VC.on && vcP("cxp", "on") !== "off");
  const vcHash = (x) => { let h = 5381; for (const c of String(x)) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return Math.abs(h) % 100000; };
  function vcSaveRecap(R) {
    if (!R || VC.recapDone) return; VC.recapDone = true;
    try { const L = window.__lrn; if (L) { if (VC.heard && VC.heard.lvl) L.prof("level", VC.heard.lvl); L.prof("call", VC.tm || {}); } } catch (e) {} /* v403: the learner profile */
    try { if (window.__nb) window.__nb.afterCall(R, VC.t0); } catch (e) {} /* v415: Profe's notebook (four bars, takeaways, a dated entry) */
    try { TS.vcRecaps = [R].concat(TS.vcRecaps || []).slice(0, 10); tsave(); } catch (e) {}
    try { if (tCur) { const fl = R.fixes.length ? "\n\n" + R.fixes.map((f) => "- ~~" + f.w + "~~ → **" + f.r + "**" + (f.res === "ok" ? " ✓" : "")).join("\n") : ""; tCur.msgs.push({ r: "a", c: "📋 **Call summary** (" + Math.floor(R.secs / 60) + ":" + String(R.secs % 60).padStart(2, "0") + ")\n\n" + (R.say || "") + fl + ((R.tricks || []).length ? "\n\n**To remember**\n" + R.tricks.map((x) => "- " + x.t).join("\n") : ""), t: Date.now(), local: 1, recap: 1 }); tCur.updated = Date.now(); if (typeof tPush === "function") tPush(tCur); } } catch (e) {}
    // corrections the learner didn't get right yet go to My mistakes, as «correct what you said»
    try { R.fixes.filter((f) => f.res !== "ok" && f.w && f.r && f.w.toLowerCase() !== f.r.toLowerCase()).slice(0, 6).forEach((f) => window.__mistakeAdd && window.__mistakeAdd({ t: "fix", k: vcHash(f.r), q: f.w, a: [f.r], ins: "Correct what you said in the call", why: f.es }, "profe-call")); } catch (e) {}
    try { const m = R.m || {}; window.__vlog("call", "call metrics · you " + (m.lw || 0) + " words, Profe " + (m.pw || 0) + " (your share " + Math.round(100 * (m.lw || 0) / Math.max(1, (m.lw || 0) + (m.pw || 0))) + " %)" + " (English " + (m.enW || 0) + ") · corrections " + (m.corr || 0) + ", repeated right " + (m.ok || 0) + " · re-checks " + (m.rc || 0) + "/" + (m.rcN || 0) + " · ladder steps " + (m.lad || 0) + " · English turns " + (m.en || 0) + " · lost speech " + (m.lost || 0) + " · heard but no words " + (m.nm || 0) + (window.__ownMic && window.__ownMic.tries ? " · lost speech sent again " + window.__ownMic.tries + ", recovered " + window.__ownMic.ok : "") + (window.__whStat && window.__whStat.n ? " · Whisper heard " + window.__whStat.ok + " of " + window.__whStat.n + " answers (" + window.__whStat.fail + " failed), changed " + ((VC.tm && VC.tm.wh) || 0) : "")); } catch (e) {}
  }
  function vcRecapCard(R) {
    if (!R || document.hidden) return; let c = document.getElementById("vc-recap"); if (c) c.remove();
    const m = R.m || {}, E = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
    c = document.createElement("div"); c.id = "vc-recap"; c.className = "vcr"; c.setAttribute("role", "dialog"); c.setAttribute("aria-modal", "true"); c.setAttribute("aria-labelledby", "vcr-h");
    c.innerHTML = '<div class="vcr-card"><h2 id="vcr-h">Your call with ' + E(pName()) + "</h2>" +
      '<p class="vcr-meta">' + Math.floor(R.secs / 60) + ":" + String(R.secs % 60).padStart(2, "0") + " · you said " + (m.lw || 0) + " words · " + E(pName()) + " " + (m.pw || 0) + "</p>" +
      '<p class="vcr-es" lang="es">' + E(R.say || "¡Buen trabajo!") + "</p>" +
      (R.fixes.length ? '<h3>Corrections</h3><ul class="vcr-fx">' + R.fixes.map((f) => '<li><s lang="es">' + E(f.w) + '</s> → <b lang="es">' + E(f.r) + "</b>" + (f.res === "ok" ? ' <span class="vcr-ok">✓ said right</span>' : f.res === "held" ? "" : ' <span class="vcr-mx">in My mistakes</span>') + "</li>").join("") + "</ul>" : "") +
      (R.tricks && R.tricks.length ? '<h3>To remember</h3><ul class="vcr-up vcr-tr">' + R.tricks.map((x) => "<li>" + E(x.t) + "</li>").join("") + "</ul>" : "") +
      (R.learned && R.learned.length ? '<h3>Moving forward</h3><ul class="vcr-up">' + R.learned.map((f) => '<li><b lang="es">' + E(f.r) + "</b> · " + (f.kind === "used" ? "you used it right on your own" : f.kind === "recalled" ? "you remembered it when Profe asked" : "you said it back right") + "</li>").join("") + "</ul>" : "") +
      (R.trace && R.trace.length ? '<details class="vcr-why"><summary>Why Profe corrected what he did</summary><ul>' + R.trace.map((x) => "<li><b>" + E({ correct: "Corrected", recast: "Said it the right way back", hold: "Kept for this summary", care: "Not corrected (a hard moment)" }[x.act] || x.act) + "</b> " + x.items.map((i) => '<span lang="es">«' + E(i.w) + "» → «" + E(i.r) + "»</span>").join(", ") + ' <span class="small muted">' + E(x.why) + "</span></li>").join("") + "</ul></details>" : "") +
      '<p class="vcr-note">Saved in Profe › History. Say «review my call» to hear it again.</p>' +
      '<div class="vcr-btns"><button type="button" data-act="vc-rhear">🔊 Hear it</button><button type="button" class="primary" data-act="vc-rclose">Close</button></div></div>';
    document.body.appendChild(c); try { c.querySelector('[data-act="vc-rclose"]').focus(); } catch (e) {} }
  window.__vcRecapText = () => { try { if (VC.on) return vcRecap().say; const R = (TS.vcRecaps || [])[0]; return R ? R.say : ""; } catch (e) { return ""; } };
  window.__vcRecapLast = () => (TS.vcRecaps || [])[0] || null;
  window.__vcGloss = () => !!(VC.on && VC.ladGloss);
  window.__vcm = (k, n) => { if (!VC.on || !VC.tm) return; if (k === "lostSet") VC.tm.lost = Math.max(0, n - (VC.lost0 || 0)); else VC.tm[k] = (VC.tm[k] || 0) + (n == null ? 1 : n); };
  function vcEnd(o) {
    o = o || {}; try { if (window.__nv && window.__nv.st.st.n) window.__vlog("voice", "natural voice so far: " + window.__nv.line()); window.__lv && window.__lv.stop(); } catch (e) {} /* v451 */ clearTimeout(VC.lnT); try { phOff(); } catch (e) {} /* v381: free the graphics context */
    let R0 = null; if (VC.on) { try { R0 = o.R || vcRecap(); vcSaveRecap(R0); } catch (e) {} }
    try { if (window.__nameReset) window.__nameReset(); } catch (e) {} // a guest's name lasts for their call only
    if (VC.on) { try { window.__freshAfterCall && window.__freshAfterCall(); } catch (e) {} } /* v389: the next call starts fresh */
    window.__vcEndAt = Date.now(); /* v406: background AI jobs wait 20 s after a call */
    try { window.__vlog("call", "call ended after " + Math.round((Date.now() - (VC.t0 || Date.now())) / 1000) + " s"); } catch (e) {}
    if (!VC.on) return; const secs = Math.round((Date.now() - VC.t0) / 1000), turns = VC.metrics.length;
    VC.on = false; window.__vcOn = false; VC.gen++; clearInterval(VC.qi); clearInterval(VC.tick); cancelAnimationFrame(VC_RAF); vcStopMic(); vcCamOff();
    try { if (typeof SPK_GEN !== "undefined") SPK_GEN++; } catch (e) {} try { if (typeof tBusy !== "undefined" && tBusy && tCtl) tCtl.abort(); } catch (e) {}
    try { speechSynthesis.cancel(); } catch (e) {} avStopAll();
    const root = document.getElementById("vcall"); if (root) root.remove(); const p = document.getElementById("vc-pill"); if (p) p.remove(); document.body.classList.remove("vc-open");
    try { if (VC.wasWake && typeof hfWakeStart === "function") hfWakeStart(); } catch (e) {} VC.wasWake = false;
    if (R0 && secs > 20 && (turns || (R0.m && R0.m.lw))) { try { vcRecapCard(R0); } catch (e) {} }
    else try { if (typeof coachToast === "function" && secs > 5) coachToast("Call ended · " + Math.floor(secs / 60) + ":" + String(secs % 60).padStart(2, "0") + " · " + turns + " answers from " + pName()); } catch (e) {}
    try { if (typeof tRender === "function" && document.body.classList.contains("tutor-open")) tRender(); } catch (e) {}
  }
  /* v451: what the live conversation (tools/livevoice.js) needs from the call */
  function avGrow(u) { const c = AV.cur; if (!c || c.u !== u) return; if (c.capPre == null) { c.capPre = CAP.gen === VC.gen ? CAP.text : ""; c.capOff = CAP.gen === VC.gen ? CAP.n : 0; CAP.gen = VC.gen; } const t = vcPlain(u.text); c.text = String(u.text || ""); c.words = avWords(c.text); CAP.text = c.capPre ? c.capPre + " " + t : t; CAP.n = avWords(CAP.text).length; capPaint(); }
  window.__vcInt = { VC, AV, set: vcSet, listen: () => vcListen(), say: (t, f) => vcSay([[t, true]], f), turn: (t) => vcTurn2(t, false), leave: (t) => { const l = vcLeave(t); if (l) VC.leaveNow = 0; return l; }, hear: vcHearLevel, filter: vcCxFilter, hold: vcHold2, toast: vcToast, diag: avDiagNew, word: avWord, grow: avGrow,
    you: (fin, im) => { if (fin) { CAP.gen = -1; } vcCapYou(fin || "", im || ""); }, begin: (u) => { if (CAP.gen !== VC.gen) { CAP.gen = VC.gen; CAP.text = ""; CAP.n = 0; const p = document.getElementById("vc-pro"); if (p) p.innerHTML = ""; } avBegin(u); }, done: avDone };
  window.__vc = { open: vcOpen, end: vcEnd, state: () => VC.st, st: VC, av: AV, turn: (t) => vcTurn(t), interrupt: vcInterrupt, eot: vcEot, enOK: () => vcEnOK(), pose: (st, side) => { VC.posed = st || null; VC.handOn = true; VC.thinkSide = side || 1; VC.thinkT = performance.now() - 2000; }, minimize: vcMinimize, resume: vcResume, vis: visOf, note: () => window.__vcNote(), spk: () => vcSpk() };

  document.addEventListener("submit", (ev) => { if (ev.target && ev.target.id === "vc-type") { ev.preventDefault(); vcTypeSend(); } }, true);
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest && ev.target.closest("[data-act^='vc-']");
    if (!b) { if (VC.on && ev.target.closest && ev.target.closest("#vcall") && ev.target.closest("#vc-cap, #vc-you, .vc-cap, .vc-bottom") && !ev.target.closest("#vc-type") && (VC.st === "speaking" || AV.speaking || VC.st === "thinking")) { try { window.__vlog("call", "interrupted by a tap on the captions"); } catch (x) {} vcInterrupt(); } return; } /* v380: anywhere you'd tap to stop him */
    const a = b.dataset.act;
    if (a === "vc-open") { ev.preventDefault(); vcOpen(); return; }
    if (a === "vc-resume") { vcResume(); return; }
    if (a === "vc-rclose") { const c = document.getElementById("vc-recap"); if (c) c.remove(); try { speechSynthesis.cancel(); } catch (x) {} return; }
    if (a === "vc-rhear") { const R = (TS.vcRecaps || [])[0]; if (R && R.say) { window.__pvSayOK = 1; try { speakMixed([[R.say, true]], () => { window.__pvSayOK = 0; }); } catch (x) { window.__pvSayOK = 0; } } return; }
    if (!VC.on) return;
    if (a === "vc-end") { vcEnd(); return; }
    if (a === "vc-tap") { if (VC.st === "speaking" || AV.speaking || VC.st === "thinking") { try { window.__vlog("call", "interrupted by a tap (" + VC.st + ")"); } catch (x) {} VC.frus = (VC.frus || 0) + 1; window.__vcFrus = VC.frus; vcInterrupt(); } else if (VC.blocked) { VC.blocked = false; vcListen(); } else if (/paused|disconnected|reconnecting|muted/.test(VC.st)) { if (VC.muted) { VC.muted = false; vcRepaint(); } VC.empties = 0; VC.fails = 0; vcListen(); } return; }
    if (a === "vc-mute" && !VC.muted && (VC.st === "speaking" || AV.speaking || VC.st === "thinking")) { try { window.__vlog("call", "interrupted with the mic button"); } catch (x) {} vcInterrupt(); return; } // v380 (S24 13:25:29: the mic tap muted the learner and Profe talked on)
    if (a === "vc-mute") { VC.muted = !VC.muted; vcRepaint(); clearTimeout(VC.muteT); VC.frus = (VC.frus || 0) + (VC.muted ? 1 : 0); window.__vcFrus = VC.frus;
      if (VC.muted) { vcStopMic(); vcSet("muted", "You’re muted. Tap the mic to talk.");
        /* v433 (15 Dec: muted for 11 minutes, no word from Profe): after a minute on mute, one gentle question */
        if (vcAware()) VC.muteT = setTimeout(() => { if (!VC.on || !VC.muted) return; try { window.__vlog("call", "aware · a minute on mute: Profe checks in"); } catch (e) {} vcSay([["¿Seguimos? Toca el micrófono cuando quieras.", true]], () => { if (VC.muted) vcSet("muted", "You’re muted. Tap the mic to talk."); else vcListen(); }); }, window.__vcMuteMs || 60000); }
      else if (!AV.speaking) vcListen(); return; }
    if (a === "vc-en") { if (window.__psToggle) window.__psToggle(); return; } /* v455 */
    if (a === "vc-cc") { VC.cc = !VC.cc; TS.vc_cc = VC.cc; tsave(); vcRepaint(); vcToast(VC.cc ? "Captions on" : "Captions off"); return; }
    if (a === "vc-rate") { const R = [0.8, 0.9, 1, 1.1], k = R.indexOf(vcRate()); TS.vc_rate = R[(k + 1) % R.length]; tsave(); window.__vcRate = TS.vc_rate; vcPaintBar(); return; }
    if (a === "vc-cam") { vcCam(); return; }
    if (a === "vc-kb") { const f = document.getElementById("vc-type"); if (f && !f.hidden && VC.typing) vcTypeHide(); else vcTypeShow(true); return; }
    if (a === "vc-tsend") { ev.preventDefault(); vcTypeSend(); return; }
    if (a === "vc-report") { const txt = (window.__pvDiagText ? window.__pvDiagText() : (window.__vcLipDiag ? window.__vcLipDiag() : "")); const done = () => vcToast("Call report copied. Paste it into the chat with Claude.");
      try { navigator.clipboard.writeText(txt).then(done, () => { prompt("Copy this report:", txt); }); } catch (x) { try { prompt("Copy this report:", txt); } catch (y) {} } return; }
    if (a === "vc-credit") { try { window.open(window.__aiBillUrl ? window.__aiBillUrl() : "https://console.anthropic.com/settings/billing", "_blank", "noopener"); } catch (x) {} return; }
    if (a === "vc-free") { TS.engine = "auto"; tsave(); const b = document.querySelector("#vcall .vc-banner"); if (b) b.hidden = true; vcToast("Using Gemma, the free AI on your phone"); vcSet(VC.st); return; }
    if (a === "vc-livego" || a === "vc-liveno") { TS.vc_live = a === "vc-livego" ? "on" : "off"; tsave(); const q = document.querySelector("#vcall .vc-banner"); if (q) q.hidden = true; if (a === "vc-livego" && window.__lv) { window.__lv.reset(); if (VC.st === "listening") vcListen(); } return; } /* v451 */
    if (a === "vc-bclose") { const b = document.querySelector("#vcall .vc-banner"); if (b) b.hidden = true; return; }
    if (a === "vc-set") { const s = document.getElementById("vc-sheet"); if (!s) return; s.hidden = !s.hidden; if (!s.hidden) s.innerHTML = vcSheet(); const r = document.getElementById("vcall"); if (r) r.classList.toggle("vc-sheet-on", !s.hidden);
      if (!s.hidden && !s.__sw) { s.__sw = 1; let y0 = null; s.addEventListener("touchstart", (e) => { y0 = (s.querySelector(".vc-sh-in") || s).scrollTop > 0 ? null : e.touches[0].clientY; }, { passive: true });
        s.addEventListener("touchend", (e) => { if (y0 != null && e.changedTouches[0].clientY - y0 > 70) { s.hidden = true; if (r) r.classList.remove("vc-sheet-on"); } y0 = null; }, { passive: true }); }
      return; }
    if (a === "vc-opt" && b.dataset.k === "txt") { const v = b.dataset.v; VC.cc = v !== "off"; TS.vc_cc = VC.cc; if (v !== "off") TS.vc_you = v === "all"; tsave(); vcRepaint(); const s = document.getElementById("vc-sheet"); if (s) s.innerHTML = vcSheet(); vcToast(v === "off" ? "Captions off" : v === "pro" ? "Captions: only Profe" : "Captions: Profe and you"); return; }
    if (a === "vc-opt" && b.dataset.k === "clvl") { TS.clvl = b.dataset.v; tsave(); VC.heard = { turns: (VC.heard && VC.heard.turns) || [], lvl: "", down: 0, easy: 0, told: true }; vcSet(VC.st); const s = document.getElementById("vc-sheet"); if (s) s.innerHTML = vcSheet(); vcToast("Level: " + vcLvlLabel()); try { window.__vlog("call", "call level set: " + (b.dataset.v || "auto")); } catch (e) {} return; }
    if (a === "vc-opt" && b.dataset.k === "look") { TS.vc_look = b.dataset.v; tsave(); const root = document.getElementById("vcall"); if (b.dataset.v === "drawn") phOff(); else if (!phOpen(root)) vcToast("This phone can’t show the photo face; the drawn one stays."); const s = document.getElementById("vc-sheet"); if (s) s.innerHTML = vcSheet(); return; }
    if (a === "vc-opt") { TS["vc_" + b.dataset.k] = b.dataset.v; tsave(); if (b.dataset.k === "live" && window.__lv) { window.__lv.reset(); if (VC.st === "listening") { if (b.dataset.v === "off") vcStopMic(); vcListen(); } } /* v451 */ const s = document.getElementById("vc-sheet"); if (s) s.innerHTML = vcSheet(); return; }
  });
  // the self-view can be dragged out of the way
  (function () { let d = null; document.addEventListener("pointerdown", (e) => { const v = e.target.closest && e.target.closest("#vc-self"); if (!v) return; const r = v.getBoundingClientRect(); d = { v, dx: e.clientX - r.left, dy: e.clientY - r.top }; try { v.setPointerCapture(e.pointerId); } catch (x) {} });
    document.addEventListener("pointermove", (e) => { if (!d) return; const W = innerWidth, H = innerHeight, r = d.v.getBoundingClientRect(); d.v.style.left = Math.max(8, Math.min(W - r.width - 8, e.clientX - d.dx)) + "px"; d.v.style.top = Math.max(8, Math.min(H - r.height - 8, e.clientY - d.dy)) + "px"; d.v.style.right = "auto"; });
    document.addEventListener("pointerup", () => { d = null; }); })();
  // app in the background / screen locked: stop listening; back in front: carry on
  // v254 (7th S24 log): switching away cut Profe off mid-question; coming back, he says the question again
  /* v390 (S24 9 Dec: a call left in the background for 91 minutes was still «on», and the next call picked up its exercise): a call
     hidden for 5 minutes is ended */
  const VC_BGMAX = 5 * 60 * 1000;
  document.addEventListener("visibilitychange", () => { if (!VC.on) return; if (document.hidden) { VC.hidAt = Date.now(); clearTimeout(VC.bgT); VC.bgT = setTimeout(() => { if (VC.on && document.hidden) { try { window.__vlog("call", "ended: in the background for 5 minutes"); } catch (e) {} vcEnd(); } }, window.__vcBgMax || VC_BGMAX); }
    else { clearTimeout(VC.bgT); const away = VC.hidAt ? Date.now() - VC.hidAt : 0; VC.hidAt = 0; if (away >= (window.__vcBgMax || VC_BGMAX)) { try { window.__vlog("call", "ended: came back after " + Math.round(away / 1000) + " s in the background"); } catch (e) {} vcEnd(); return; } } }, true);
  document.addEventListener("visibilitychange", () => { if (!VC.on || VC.paused) return; if (document.hidden) { VC.cutSpeech = !!(AV.speaking || AV.q > 0); vcStopMic(); try { speechSynthesis.cancel(); } catch (e) {} avStopAll(); vcSet("paused", "Tap to talk"); }
    else { VC.empties = 0; const held = VC.heldSay; VC.heldSay = null; if (held) { VC.cutSpeech = false; try { window.__vlog("call", "back in front: saying what was held"); } catch (e) {} setTimeout(() => { if (VC.on) vcSay(held.parts, held.then || (() => vcListen())); }, 400); return; }
      const cut = VC.cutSpeech; VC.cutSpeech = false; if (cut) { const dq = window.__drillAsk && window.__drillAsk(); const lastQ = (String(VC.lastPro || "").match(/[^.!?¿¡]*[¿¡][^?!]*[?!]|[^.!?]+[.!?]?\s*$/g) || []).pop(); const again = dq || (lastQ && lastQ.trim());
      if (again) { try { window.__vlog("call", "back in front: saying the cut-off question again"); } catch (e) {} vcSay(again, () => vcListen()); return; } } vcListen(); } });
  /* ==================== /Profe video call ==================== */
