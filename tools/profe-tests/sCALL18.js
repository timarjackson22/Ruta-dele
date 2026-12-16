// v378 — Profe's corrections, one mistake at a time (tools/CORRECTION_SPEC.md):
// «Dijiste… Se dice… why in simple Spanish… Repite», the learner's answer (right / again / «repite» / «no entiendo»),
// the Spanish + English voices tag team after a second «repite» or «no entiendo», then the conversation carries on.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open(); const p = H.p;
  await H.wait(7500); // the verb list loads 7 s after start
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const vit = () => p.evaluate(() => [].concat(window.__vitals()).join("\n"));
  const said = async (fn, ms) => { await listening(); const n = (await H.tts()).length; await fn(); await H.wait(ms || 6000); return (await H.tts()).slice(n); };
  const txt = (a) => a.map((e) => e.text).join(" | ");

  // unit: items, chunk, simple Spanish, tag-team split
  const U = await p.evaluate(() => { const c = window.__cx; const it = c.items("yo tener veinte años y vivo en Kingston");
    return { n: it.length, wrong: it[0] && it[0].wrong, right: it[0] && it[0].right, es: it[0] && it[0].es, en: it[0] && it[0].en, sp: c.split("After «yo» the verb is conjugated: «yo tengo»."),
      eng: c.items("I think that is good"), ok: c.items("Tengo veinte años y vivo en Kingston"), m1: c.match("yo tengo veinte años", it[0]).ok, m2: c.match("yo tener veinte años", it[0]).ok, m3: c.match("yo tengo veinte anos", it[0]).ok }; });
  rec("A mistake is found with the words around it, the right words, a simple Spanish reason and an English one", U.n === 1 && /tener veinte/.test(U.wrong) && /tengo veinte/.test(U.right) && /Con «yo», el verbo cambia/.test(U.es) && /After «yo»/.test(U.en), JSON.stringify(U));
  rec("No corrections for English or for correct Spanish", U.eng.length === 0 && U.ok.length === 0, JSON.stringify([U.eng, U.ok]));
  rec("The learner's attempt is judged by sound (accents aren't heard); the wrong word still there is not right", U.m1 && !U.m2 && U.m3, JSON.stringify(U));
  rec("Tag team: English lines in the English voice, the quoted Spanish in the Spanish voice", JSON.stringify(U.sp) === JSON.stringify([["After", false, 1], ["yo", true], ["the verb is conjugated", false, 1], ["yo tengo", true]]), JSON.stringify(U.sp));
  const W = await p.evaluate(() => ["Several things are liked, so «gustan».", "Age uses tener in Spanish: «tengo 20 años».", "Feelings and temporary states use estar: «estoy cansado».", "«casa» is feminine, so «la casa».", "something odd"].map((w, i) => window.__cx.whyEs({ why: w, from: ["gusta", "soy", "soy", "el", "foo"][i], to: ["gustan", "tengo", "estoy", "la", "bar"][i] })));
  rec("The checker's reasons become one sentence of simple Spanish", /varias cosas/.test(W[0]) && /edad usamos «tener»/.test(W[1]) && /cómo estás, usamos «estar»/.test(W[2]) && /femenina/.test(W[3]) && /Decimos «bar», no «foo»/.test(W[4]), JSON.stringify(W));

  // from the S24 call of 8 Dec 06:44–07:08 (build 202612080312)
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  const Q = await p.evaluate(() => { const ap = (t) => window.__cx.apply(t, window.__cx.items(t)); return {
    a: ap("yo quiero que cambiar la tema"), b: ap("me gusta mucho limpiando mi cocina"), c: ap("pollo vegetales ajo y otra cosas"), d: ap("la otra tema"),
    ok: ["tengo que cambiar el tema de la presentación", "quiero que me ayudes", "me gusta mucho cocinar", "las otras cosas", "estoy limpiando mi cocina"].map((t) => window.__cx.items(t).length),
    rep: [window.__aiIntent("pero es repetir"), window.__aiIntent("puedes repetir")].map((x) => x && x.k) }; });
  rec("Checker (call log): «quiero que cambiar la tema» → «quiero cambiar de tema», «limpiando» → «limpiar», «otra cosas» → «otras cosas», «la otra tema» → «el otro tema»",
    /^yo quiero cambiar de tema$/i.test(Q.a) && /me gusta mucho limpiar mi cocina/.test(Q.b) && /otras cosas/.test(Q.c) && /^el otro tema$/i.test(Q.d) && Q.ok.every((n) => n === 0), JSON.stringify(Q));
  rec("«pero es repetir» is a request to repeat", Q.rep[0] === "rep" && Q.rep[1] === "rep", JSON.stringify(Q.rep));
  const FD = await p.evaluate(() => { window.__tPush("a", "¡Qué bien que quieras practicar tu español conmigo! ¿Qué te gustaría hacer hoy?"); return window.__dropRepeat("Me encanta tu entusiasmo. ¿Qué platos cocinas con tus padres?", true); });
  rec("Filler praise («Me encanta tu entusiasmo») is dropped once one has been said", FD.trim() === "¿Qué platos cocinas con tus padres?", FD);
  const SE = await p.evaluate(() => { const AV = window.__vc.av, now = Date.now(); AV.recent = [{ t: now - 21000, w: ["se", "dice", "a", "mi", "me", "gusta", "la", "comida", "de", "panama"] }, { t: now - 3000, w: ["la", "comida", "de", "panama", "es", "deliciosa", "te", "gusta", "mucho", "cocinar"] }];
    return window.__vcStripEcho("la comida de Panamá es deliciosa te gusta mucho cocinar a mí me gusta cocinar también"); });
  rec("Profe's echo is cut off without the learner's own «a mí me gusta…»", SE === "a mí me gusta cocinar también", SE);

  // the call
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  const n0 = (await H.reqs()).length;
  const a1 = await said(() => H.say("yo tener veinte años y vivo en Kingston"), 7000);
  const t1 = txt(a1);
  rec("Profe explains the mistake step by step: «Dijiste» → «Se dice» → why → «Repite», before any AI reply", /Una corrección/.test(t1) && /Dijiste: «?yo tener veinte años/i.test(t1) && /Se dice: «?yo tengo veinte años/i.test(t1) && /Con «?yo»?, el verbo cambia/.test(t1) && /Rep[ií]te/.test(t1) && (await H.reqs()).length === n0, t1);
  rec("Every line of it is in the Spanish voice", a1.filter((e) => e.t0).every((e) => /^es/.test(e.vl)), JSON.stringify(a1.map((e) => [e.text.slice(0, 30), e.vl])));
  await p.evaluate(() => { window.__L.replies.push({ text: "¡Qué bien! Kingston es una ciudad bonita. ¿Qué haces allí?" }); });
  const a2 = await said(() => H.say("yo tengo veinte años y vivo en Kingston"), 9000);
  const t2 = txt(a2);
  rec("Said right → praise, «sigamos», then Profe answers the original sentence (one AI request)", /¡(Muy bien|Perfecto|Eso es|Exacto)/.test(t2) && /sigamos/i.test(t2) && (await H.reqs()).length === n0 + 1 && /Kingston es una ciudad bonita/.test(t2), t2);
  const v1 = await vit();
  rec("The AI is told the sentence was already corrected (no second correction)", /correction 1\/1/.test(v1) && /correction 1: right/.test(v1), v1.split("\n").filter((l) => /correction/.test(l)).join(" / "));

  // repeat, repeat again → tag team; then «no entiendo» → shortest form, next
  await listening();
  const b1 = await said(() => H.say("ayer yo tener mucho trabajo"), 7000);
  const b2 = await said(() => H.say("repite"), 7000);
  rec("First «repite» → the same Spanish explanation again", /Dijiste/.test(txt(b2)) && /Rep[ií]te/.test(txt(b2)) && b2.filter((e) => e.t0).every((e) => /^es/.test(e.vl)), txt(b1) + " || " + txt(b2));
  const b3 = await said(() => H.say("repite por favor"), 16000);
  const en3 = b3.filter((e) => e.t0 && /^en/.test(e.vl)).map((e) => e.text).join(" | "), es3 = b3.filter((e) => e.t0 && /^es/.test(e.vl)).map((e) => e.text).join(" | ");
  rec("Second «repite» → the Spanish and English voices tag team (English explains, Spanish says the Spanish)", /Let me explain in English/.test(en3) && /In Spanish we say/.test(en3) && /Now you say it/.test(en3) && /tengo|tuve/.test(es3) && !/[«»]/.test(en3), "EN: " + en3 + " || ES: " + es3);
  const b4 = await said(() => H.say("no entiendo"), 9000);
  rec("Still not clear → the shortest form («Just remember: say … not …»), then the conversation goes on", /Just remember/.test(txt(b4)) && /Sigamos/.test(txt(b4)), txt(b4));
  await H.wait(4000);

  // «no entiendo» first → tag team at once; a wrong try → «Casi»; wrong twice → later
  await listening();
  await p.evaluate(() => { window.__L.replies.push({ text: "Muy bien. ¿Y tu hermana qué estudia?" }); });
  await said(() => H.say("mi hermana es muy cansada hoy"), 7000);
  const c2 = await said(() => H.say("I don't understand"), 10000);
  rec("«I don't understand» → the tag team at once", c2.some((e) => e.t0 && /^en/.test(e.vl) && /Let me explain/.test(e.text)), txt(c2));
  const c3 = await said(() => H.say("mi hermana es muy cansada"), 6000);
  rec("A wrong try → «Casi… Todavía dices… Escucha… Otra vez»", /Casi/.test(txt(c3)) && /Escucha/.test(txt(c3)), txt(c3));
  const c4 = await said(() => H.say("mi hermana es cansada"), 9000);
  rec("Wrong twice → «Lo repasamos más tarde» and the conversation carries on", /más tarde/.test(txt(c4)) && /Sigamos/.test(txt(c4)), txt(c4));
  await H.wait(4000);

  // a new sentence instead of an attempt → the corrections stop and the new sentence is answered
  await listening();
  await said(() => H.say("yo tener un perro grande"), 7000);
  await p.evaluate(() => { window.__L.replies.push({ text: "¡Qué interesante! ¿Y qué más te gusta?" }); });
  const nr = (await H.reqs()).length;
  const d2 = await said(() => H.say("me gusta mucho caminar por la playa con mis amigos"), 9000);
  rec("Moving on with a new sentence ends the corrections and gets an answer", (await H.reqs()).length === nr + 1 && /Qué interesante/.test(txt(d2)) && /moved on/.test(await vit()), txt(d2));
  await H.wait(3000);

  // «no me corrijas» → no more corrections in this call
  await listening();
  await said(() => H.say("yo tener un gato"), 7000);
  await p.evaluate(() => { window.__L.replies.push({ text: "Vale. ¿Cómo se llama tu gato?" }); });
  await said(() => H.say("no me corrijas"), 8000);
  await listening(); await p.evaluate(() => { window.__L.replies.push({ text: "Entiendo. ¿Y qué más?" }); });
  const e2 = await said(() => H.say("yo tener dos hermanos"), 8000);
  rec("«No me corrijas» → no more corrections in this call", !/Dijiste/.test(txt(e2)) && /Entiendo/.test(txt(e2)), txt(e2));

  // drill (call log 07:02–07:08): «practicar los verbos salir»; «ir Heroes» with «eres» among the phone's alternatives; garbled tries
  await listening(); const sd = await said(() => H.say("yo quiero practicar los verbos salir"), 9000);
  const dv = await p.evaluate(() => window.__drill() && window.__drill().v);
  rec("«Yo quiero practicar los verbos salir» drills «salir»", dv === "salir", dv + " · " + txt(sd));
  await listening(); await p.evaluate(() => { const D = window.__drill(); D.v = "ser"; D.code = ""; D.q = { k: "pres", p: ["you", 1, "tú"], ans: "eres", tries: 0 }; window.__astt.ev("evidence", JSON.stringify({ alts: ["ir Heroes", "ir eres"], conf: [0.6, 0.3] }), window.__R.sid); });
  const f1 = await said(() => H.say("ir Heroes"), 7000);
  rec("«ir Heroes» with «eres» among the alternatives counts as right, and the drill goes on", /(Muy bien|Perfecto|Excelente|Eso es|Genial|Bien|Correcto|Exacto|Fantástico|Bravo)/i.test(txt(f1)) && await p.evaluate(() => window.__drillOn()), txt(f1));
  await listening(); await p.evaluate(() => { const D = window.__drill(); D.v = "decir"; D.code = ""; D.q = { k: "fut", p: ["he", 2, "él/ella/usted"], ans: "dirá", tries: 0 }; });
  const nq = (await H.reqs()).length; const f2 = await said(() => H.say("señoría decidía desearía desidia de Siria"), 7000);
  rec("A garbled try during a drill → «No te he oído bien» + the question; no AI, drill still on", /No te he oído bien/.test(txt(f2)) && (await H.reqs()).length === nq && await p.evaluate(() => window.__drillOn()), txt(f2));
  await said(() => H.say("terminamos"), 6000);

  // the chat card: one mistake at a time, with Next and «Explain in English»
  await p.evaluate(() => window.__vc.end()); await H.wait(1500);
  const CH = await p.evaluate(async () => { const m = { r: "u", c: "yo tener veinte años y mi casa es en Kingston", fx: { items: window.__cx.items("yo tener veinte años y mi casa es en Kingston"), state: "done" } };
    const d = document.createElement("div"); d.id = "cxtest"; document.body.appendChild(d); const paint = () => { d.innerHTML = window.__fixCard(m); };
    paint(); const h1 = d.textContent; d.querySelector('[data-act="cx-next"]').click(); await new Promise((r) => setTimeout(r, 100)); paint(); const h2 = d.textContent;
    const n = window.__T.log.length; d.querySelector('[data-act="cx-bi"]').click(); await new Promise((r) => setTimeout(r, 2500)); const sp = window.__T.log.slice(n).map((e) => e.vl);
    return { n: m.fx.items.length, h1, h2, sp }; });
  rec("The chat card shows one correction at a time (You said / Say / simple Spanish why / English), with Next", CH.n === 2 && /Correction 1 of 2/.test(CH.h1) && /You said/.test(CH.h1) && /Explain in English/.test(CH.h1) && /Correction 2 of 2/.test(CH.h2) && /estar/.test(CH.h2), JSON.stringify(CH));
  rec("«Explain in English» on the card uses both voices", CH.sp.some((v) => /^en/.test(v)) && CH.sp.some((v) => /^es/.test(v)), JSON.stringify(CH.sp));
  const ok = R.filter(Boolean).length; console.log(ok === R.length ? "ALL " + R.length + " PASS" : (R.length - ok) + " FAILED of " + R.length);
  process.exit(0);
})();
