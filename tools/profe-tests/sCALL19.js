// v379 — Profe Video teaching plan, phase 0 + 1 (report «Profe Video — teaching research, current-state audit and improvement plan»):
// AT-01 recap on the End button (card, History, My mistakes), AT-02 «End-of-session review» holds corrections + «review my call»,
// AT-15 teaching metrics in the vitals. Later phases add their scenarios here.
const { open } = require("./h.js");
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open(); const p = H.p;
  await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const vit = () => p.evaluate(() => [].concat(window.__vitals()).join("\n"));
  const said = async (fn, ms) => { await listening(); const n = (await H.tts()).length; await fn(); await H.wait(ms || 6000); return (await H.tts()).slice(n); };
  const txt = (a) => a.map((e) => e.text).join(" | ");
  const run = (k) => !ONLY.length || ONLY.includes(k);
  await p.evaluate(() => window.__setName("Timar", true));
  const call = async () => { await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening(); };

  if (run("rec")) {
    // AT-01: two corrections, one said right, one wrong twice → End button: card, History entry, one item in My mistakes
    await p.evaluate(() => window.__setMist([]));
    await call();
    await p.evaluate(() => { window.__L.replies.push({ text: "¡Qué bien! ¿Y qué haces en Kingston?" }); });
    await said(() => H.say("yo tener veinte años y vivo en Kingston"), 7000);
    await said(() => H.say("yo tengo veinte años y vivo en Kingston"), 9000);
    await p.evaluate(() => { window.__L.replies.push({ text: "Muy bien. ¿Y tu hermana qué estudia?" }); });
    await said(() => H.say("mi hermana es muy cansada hoy"), 7000);
    await said(() => H.say("mi hermana es muy cansada"), 6000);
    await said(() => H.say("mi hermana es cansada"), 9000);
    await H.wait(3000);
    await p.evaluate(() => document.querySelector('[data-act="vc-end"]').click()); await H.wait(800);
    const C = await p.evaluate(() => { const c = document.getElementById("vc-recap"); const S = window.__store(); const m = (window.__getMist() || []).filter((x) => x.key === "profe-call");
      let last = null; try { last = window.__vcRecapLast(); } catch (e) {}
      return { card: c ? c.innerText : "", fx: c ? c.querySelectorAll(".vcr-fx li").length : 0, mist: m.map((x) => x.it.q + " → " + x.it.a[0]), last }; });
    rec("AT-01 The End button shows the call's record: what was practised, the corrections, how each went", /Your call with/.test(C.card) && C.fx === 2 && /said right/.test(C.card) && /My mistakes/.test(C.card) && /Próximo paso/.test(C.card), C.card);
    rec("AT-01 The corrected sentence not said right is in My mistakes («Correct what you said in the call»); the one said right is not", C.mist.length === 1 && /cansada/.test(C.mist[0]), JSON.stringify(C.mist));
    rec("AT-01 The record is saved (last recap) with the metrics", C.last && C.last.fixes.length === 2 && C.last.m && C.last.m.corr === 2 && C.last.m.ok === 1 && C.last.m.lw > 10 && C.last.m.pw > 10, JSON.stringify(C.last).slice(0, 400));
    const HI = await p.evaluate(() => { const s = (window.__TS ? window.__TS() : null); return document.querySelector("#tutor") ? 1 : 0; });
    const V = await vit();
    rec("AT-15 The vitals carry the call's teaching metrics", /call metrics · you \d+ words, Profe \d+ .*corrections 2, repeated right 1/.test(V), V.split("\n").filter((l) => /metrics/.test(l)).join(" / "));
    const hear = await (async () => { const n = (await H.tts()).length; await p.evaluate(() => document.querySelector('[data-act="vc-rhear"]').click()); await H.wait(4000); return txt((await H.tts()).slice(n)); })();
    rec("AT-01 «Hear it» says the summary", /Próximo paso|practicamos/.test(hear), hear);
    await p.evaluate(() => document.querySelector('[data-act="vc-rclose"]').click()); await H.wait(300);
    rec("AT-01 Close removes the card", await p.evaluate(() => !document.getElementById("vc-recap")));
    const rv = await p.evaluate(() => { const I = window.__aiIntent("review my call"), J = window.__aiIntent("¿Me das el resumen de la llamada?"), K = window.__aiIntent("¿Cómo lo hice?"); const h = window.__aiHandle("review my call"); return { I: I && I.k, J: J && J.k, K: K && K.k, h: h && h.reply }; });
    rec("AT-02 «review my call» (also in Spanish) gives the last call's summary with its corrections", rv.I === "review" && rv.J === "review" && rv.K === "review" && /Your last call/.test(rv.h) && /tengo veinte/.test(rv.h), JSON.stringify(rv));
  }

  if (run("end")) {
    // AT-02: «End-of-session review»: nothing corrected during the call, all of it in the recap
    await p.evaluate(() => { window.__tsSet("vc_corr", "end"); });
    await call();
    await p.evaluate(() => { window.__L.replies.push({ text: "¡Qué interesante! ¿Qué estudias?" }, { text: "¿Y qué te gusta de la universidad?" }); });
    const a1 = await said(() => H.say("yo tener veinte años y estudio en la universidad"), 8000);
    const a2 = await said(() => H.say("mi hermana es muy cansada hoy"), 8000);
    rec("AT-02 In «End-of-session review» no correction is said during the call", !/Dijiste|Se dice|Una corrección/.test(txt(a1) + txt(a2)), txt(a1) + " || " + txt(a2));
    const rq = await said(() => H.say("review my call"), 7000);
    rec("AT-02 «review my call» during the call gives the corrections held so far", /Tus correcciones/.test(txt(rq)) && /tengo veinte/.test(txt(rq)) && /cansada/.test(txt(rq)), txt(rq));
    const e1 = await said(() => H.say("termina la llamada"), 12000);
    rec("AT-02 Ending by voice says the recap with the held corrections; the card is shown, not said twice", /Tus correcciones/.test(txt(e1)) && /Hasta luego/.test(txt(e1)), txt(e1));
    await p.waitForFunction(() => !!document.getElementById("vc-recap"), null, { timeout: 20000 }).catch(() => {});
    const c2 = await p.evaluate(() => { const c = document.getElementById("vc-recap"); return c ? c.innerText : ""; });
    rec("AT-02 The card lists the held corrections", /tener veinte/.test(c2) && /cansada/.test(c2), c2);
    await p.evaluate(() => { const c = document.querySelector('[data-act="vc-rclose"]'); if (c) c.click(); window.__tsSet("vc_corr", "every"); });
  }

  if (run("lad")) {
    // AT-03 / AT-04: the support ladder before English; explicit English requests at once
    await call();
    await p.evaluate(() => { window.__L.replies.push({ text: "¡Qué bien! ¿Escuchas música cuando madrugas?" }); });
    await said(() => H.say("me gusta mucho la música"), 7000);
    const r0 = await p.evaluate(() => window.__vcRate || 1);
    const s1 = await said(() => H.say("repite"), 6000);
    const v1 = await vit();
    rec("AT-03 Step 1: «repite» → the same line again, slower, then the normal speed comes back", /madrugas/.test(txt(s1)) && /ladder step 1/.test(v1) && (await p.evaluate(() => window.__vcRate || 1)) === r0, txt(s1));
    const n1 = (await H.reqs()).length;
    await p.evaluate(() => { window.__L.replies.push({ text: "¿Escuchas música por la mañana? ¿Sí o no?" }); });
    const s2 = await said(() => H.say("no entiendo"), 7000);
    const q2 = (await H.reqs()).slice(n1).map((r) => r.user).join(" ");
    rec("AT-03 Step 2: «no entiendo» → the AI is asked for very simple Spanish, no English (not English at once)", /VERY simple Spanish/.test(q2) && /por la mañana/.test(txt(s2)) && !s2.some((e) => e.t0 && /^en/.test(e.vl)), q2.slice(0, 200) + " || " + txt(s2));
    await p.evaluate(() => { window.__L.replies.push({ text: "«Madrugar» es «to get up early». ¿Escuchas música cuando te levantas temprano?" }); });
    const n2 = (await H.reqs()).length;
    const s3 = await said(() => H.say("no entiendo nada"), 8000);
    const q3 = (await H.reqs()).slice(n2).map((r) => r.user).join(" ");
    rec("AT-03 Step 3: the key word's English inside a Spanish sentence; only that word in the English voice", /ONE key word/.test(q3) && s3.some((e) => e.t0 && /^en/.test(e.vl) && /get up early/.test(e.text)) && s3.some((e) => e.t0 && /^es/.test(e.vl) && /levantas temprano/.test(e.text)), q3.slice(0, 160) + " || " + JSON.stringify(s3.map((e) => [e.text, e.vl])));
    await p.evaluate(() => { window.__L.replies.push({ text: "I asked if you listen to music when you get up early. ¿Escuchas música por la mañana?" }); });
    const n3 = (await H.reqs()).length;
    const s4 = await said(() => H.say("sigo sin entender"), 8000);
    const q4 = (await H.reqs()).slice(n3).map((r) => r.user).join(" ");
    rec("AT-03 Step 4: a short English explanation, then the question again in Spanish", /ENGLISH sentences/.test(q4) && s4.some((e) => e.t0 && /^en/.test(e.vl) && /I asked/.test(e.text)), q4.slice(0, 160) + " || " + txt(s4));
    await p.evaluate(() => { window.__L.replies.push({ text: "No pasa nada. ¿Te gusta más el café o el té?" }); });
    const n4 = (await H.reqs()).length;
    const s5 = await said(() => H.say("I don't understand"), 8000);
    const q5 = (await H.reqs()).slice(n4).map((r) => r.user).join(" ");
    rec("AT-03 Step 5: «No pasa nada» and an easier question; the ladder starts again after it", /No pasa nada/.test(q5) && /No pasa nada/.test(txt(s5)) && (await p.evaluate(() => !window.__vc.st.lad)), q5.slice(0, 160) + " || " + txt(s5));
    await p.evaluate(() => { window.__L.replies.push({ text: "¡Genial! ¿Con leche?" }); });
    await said(() => H.say("me gusta más el café"), 7000);
    const n5 = (await H.reqs()).length;
    const s6 = await said(() => H.say("¿qué significa madrugar?"), 7000);
    rec("AT-04 «¿Qué significa madrugar?» → its English at once, no ladder", /inglés|get up early/i.test(txt(s6)) && !/VERY simple/.test((await H.reqs()).slice(n5).map((r) => r.user).join(" ")), txt(s6));
    const v6 = await vit();
    rec("AT-03 The ladder steps are counted in the call's metrics", (await p.evaluate(() => window.__vc.st.tm.lad)) >= 5 && /ladder step 5/.test(v6), await p.evaluate(() => JSON.stringify(window.__vc.st.tm)));
    await p.evaluate(() => document.querySelector('[data-act="vc-end"]').click()); await H.wait(600); await p.evaluate(() => { const c = document.querySelector('[data-act="vc-rclose"]'); if (c) c.click(); });
  }

  if (run("cx")) {
    // AT-05: prompt first for what the learner has studied; AT-06: one correction now, the rest at the end; AT-07: the re-check
    await p.evaluate(() => { const S = window.__store(); S.tm = S.tm || {}; S.tm["guia-ser-estar"] = { n: 6, ok: 4, e: 0.6, last: Date.now(), s: {}, w: [] }; delete S.tm["guia-conjugacion"]; delete S.tm["a1-u2"]; delete S.tm["a1-u3"]; window.__tsSet("vc_cxn", "one"); });
    await call();
    const a1 = await said(() => H.say("mi hermana es muy cansada. Yo tener veinte años"), 7000);
    rec("AT-06 «One now, the rest at the end»: one correction in the moment", /Una corrección/.test(txt(a1)) && (txt(a1).match(/Dijiste/g) || []).length === 1, txt(a1));
    rec("AT-05 Something studied (ser/estar) is prompted first: «Casi. ¿Es ser o estar aquí? Dilo otra vez», no answer given", /Casi\. ¿Es «?ser»? o «?estar»? aquí\?/.test(txt(a1)) && !/Se dice/.test(txt(a1)), txt(a1));
    await p.evaluate(() => { window.__L.replies.push({ text: "¿Y cuántos años tiene tu hermana?" }); });
    const a2 = await said(() => H.say("mi hermana está muy cansada"), 9000);
    const v2 = await vit();
    rec("AT-05 Fixed it themselves → praise, and it's logged as a self-repair", /¡(Muy bien|Perfecto|Eso es|Exacto)/.test(txt(a2)) && /fixed it themselves/.test(v2), txt(a2));
    const a3 = await said(() => H.say("ella es muy cansada hoy"), 7000);
    const a4 = await said(() => H.say("ella es cansada"), 7000);
    rec("AT-05 A prompt not fixed → «Vale, escucha» and the usual «Se dice…»", /Casi/.test(txt(a3)) && /Vale, escucha/.test(txt(a4)) && /Se dice/.test(txt(a4)) && !/Dijiste/.test(txt(a4)), txt(a3) + " || " + txt(a4));
    await said(() => H.say("ella está cansada hoy"), 9000);
    // AT-07: «tener» → «tengo» was corrected... held in «one» mode; use a fresh correction: «yo tener» (conjugation not studied → plain routine)
    await p.evaluate(() => window.__tsSet("vc_cxn", "all"));
    await said(() => H.say("yo tener un perro grande"), 7000);
    await said(() => H.say("yo tengo un perro grande"), 9000);
    const n0 = (await H.reqs()).length;
    for (const x of ["me gusta caminar con él", "vivimos cerca del parque", "los sábados vamos a la playa"]) await said(() => H.say(x), 6500);
    const rq = (await H.reqs()).slice(n0).map((r) => r.user).join(" ");
    rec("AT-07 Three turns later the AI is asked for a question that needs a corrected form («está» or «tengo»)", /natural answer uses «(tengo|está)»/.test(rq), rq.slice(-400));
    await said(() => H.say("tengo dos perros y un gato"), 7000);
    const v7 = await vit(), tm = await p.evaluate(() => window.__vc.st.tm);
    rec("AT-07 Using it right afterwards is a passed re-check (counted in the metrics)", /re-check passed: used «tengo»/.test(v7) && tm.rc >= 1 && tm.rcN >= 1, JSON.stringify(tm));
    await p.evaluate(() => document.querySelector('[data-act="vc-end"]').click()); await H.wait(700);
    const C = await p.evaluate(() => { const c = document.getElementById("vc-recap"); return c ? c.innerText : ""; });
    rec("AT-06 The correction held back is on the end-of-call card", /tengo veinte/.test(C), C);
    await p.evaluate(() => { const c = document.querySelector('[data-act="vc-rclose"]'); if (c) c.click(); window.__tsSet("vc_cxn", "all"); });
  }

  if (run("p2")) {
    // AT-11: a line from the learner's history in the brief
    await p.evaluate(() => { const S = window.__store(); S.tm = S.tm || {}; S.tm["guia-pasados"] = { n: 8, ok: 2, e: 0.2, last: Date.now(), s: {}, w: [] };
      window.__tsSet("vcRecaps", [{ t: Date.now() - 86400000, secs: 300, say: "x", fixes: [{ w: "yo tener veinte años", r: "yo tengo veinte años", res: "again" }], m: {} }]); window.__tsSet("vc_cxn", "all"); });
    await call();
    const v0 = await vit(), note = await p.evaluate(() => window.__vc.note());
    rec("AT-11 The call starts with one line from the learner's history (weak topic + a mistake from last time) in the brief", /history for the brief: topic to work on/.test(v0) && /yo tener veinte años/.test(note), note.slice(-300));
    // AT-10: hesitation → note to the AI
    await p.evaluate(() => { window.__L.replies.push({ text: "¿Qué deporte te gusta ver en la tele?" }, { text: "¿El fútbol o el béisbol?" }); });
    await said(() => H.say("me gusta mucho el deporte"), 7000);
    const n1 = (await H.reqs()).length;
    await said(() => H.say("eh pues el fútbol"), 7000);
    const q1 = (await H.reqs()).slice(n1).map((r) => r.user).join(" ");
    rec("AT-10 A hesitant, very short answer → the AI is told to make the next question easier, with a choice", /hesitated or answered very briefly/.test(q1), q1.slice(-300));
    // AT-08: three turns of trouble → one level easier (never below the lesson level)
    await p.evaluate(() => { window.__vc.st.heard = { turns: [], lvl: "b2", down: 0, easy: 0, told: true }; });
    const l0 = await p.evaluate(() => window.__vcLvl().lvl);
    for (const [r, x] of [["¿Qué opinas del teletrabajo?", "x"], ["¿Por qué crees que la gente prefiere la ciudad?", "la ciudad"], ["¿Cuál es tu opinión sobre el transporte?", "más tranquila"]]) {
      await p.evaluate((r) => { window.__L.replies.push({ text: r }); }, r); await said(() => H.say(x === "x" ? "me gusta la ciudad grande" : x), 6500); }
    await said(() => H.say("caro"), 6500);
    const l1 = await p.evaluate(() => window.__vcLvl().lvl), v8 = await vit(); if (process.env.DBG) console.log(v8.split("\n").filter((l) => /\[you\]|level|heard/.test(l)).slice(-12).join("\n"), JSON.stringify(await p.evaluate(() => window.__vc.st.heard)));
    rec("AT-08 Auto level goes one step down after three turns of trouble, and says why in the vitals", l0 === "b2" && l1 === "b1" && /three turns of trouble/.test(v8), l0 + " → " + l1);
    // AT-13: typing instead of speaking
    await listening();
    await p.evaluate(() => document.querySelector('[data-act="vc-kb"]').click()); await H.wait(600);
    const ty = await p.evaluate(() => ({ shown: !document.getElementById("vc-type").hidden, mic: window.__R.on }));
    await p.evaluate(() => { window.__L.replies.push({ text: "¡Pobre! ¿Dormiste poco?" }); });
    const n2 = (await H.reqs()).length;
    await p.evaluate(() => { const i = document.getElementById("vc-tin"); i.value = "estoy muy cansado hoy"; document.querySelector('[data-act="vc-tsend"]').click(); }); await H.wait(6000);
    const q2 = (await H.reqs()).slice(n2).map((r) => r.user).join(" "), t2 = txt((await H.tts()).slice(-3)), mic2 = await p.evaluate(() => window.__R.on);
    rec("AT-13 ⌨ opens a text box and closes the mic; a typed answer goes through the same turn and Profe answers it", ty.shown && !ty.mic && /estoy muy cansado hoy/.test(q2) && /Dormiste poco/.test(t2) && !mic2, JSON.stringify(ty) + " || " + q2.slice(-120) + " || " + t2);
    await p.evaluate(() => document.querySelector('[data-act="vc-kb"]').click()); await H.wait(1500);
    rec("AT-13 Tapping ⌨ again hides the box and the mic listens again", await p.evaluate(() => document.getElementById("vc-type").hidden && window.__vc.state() === "listening"));
    // AT-09: four replies in English → one offer to go back to Spanish
    await listening();
    await p.evaluate(() => { window.__L.replies.push({ text: "Sure, we can speak English. Try: «estoy cansado»." }, { text: "Good. Try: «dormí poco»." }, { text: "Nice. Try: «tengo sueño»." }, { text: "Great. Try: «me voy a dormir»." }); });
    await said(() => H.say("can we speak English please"), 7000);
    await said(() => H.say("I slept very little"), 7000);
    await said(() => H.say("I am sleepy now"), 7000);
    const o4 = await said(() => H.say("I will go to bed early"), 9000);
    rec("AT-09 After four replies in English Profe offers once: «¿Volvemos al español?»", /Volvemos al español/.test(txt(o4)), txt(o4));
    if (process.env.DBG) console.log(JSON.stringify(await p.evaluate(() => ({ o: window.__vc.st.enOffer, s: window.__vc.st.enStay, n: window.__vc.st.enN }))));
    const o5 = await said(() => H.say("sí claro"), 6000);
    rec("AT-09 «Sí» → back to Spanish", /Seguimos en español/.test(txt(o5)) && (await p.evaluate(() => !window.__vc.st.enStay)), txt(o5) + " || " + (await vit()).split("\n").slice(-14).join(" / "));
    await p.evaluate(() => document.querySelector('[data-act="vc-end"]').click()); await H.wait(600); await p.evaluate(() => { const c = document.querySelector('[data-act="vc-rclose"]'); if (c) c.click(); });
  }

  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
