// v389 — S24 call log 9 Dec 05:25–05:29 (build 202612091022): «Qué te dijo Ana» (right) and «qué te dice Ana» were taken as «¿qué?»
// and «Traduce al español: What did Ana tell you?» was said again seven times, in the SPANISH voice, with no feedback; a lone «no»
// left of an 8-word answer was graded.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open(); const p = H.p;
  await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const vit = () => p.evaluate(() => [].concat(window.__vitals()).join("\n"));
  const turn = async (t, ms) => { await listening(); const n = (await H.tts()).length; await H.say(t); await H.wait(ms || 8000); await listening(); return (await H.tts()).slice(n); };
  const txt = (a) => a.map((e) => e.text).join(" | ");
  const ITEM = { src: "What did Ana tell you?", ans: ["¿Qué te dijo Ana?"], tags: ["v:pret"] };

  const BK = await p.evaluate(() => { const bad = [], all = []; ["a1", "a2", "b1", "b2", "c1", "c2"].forEach((lv) => window.__ad.bank(lv).forEach((it) => { all.push(it); const t = it.src + " " + (it.ans || []).join(" "); if (/—/.test(t)) bad.push(it.id + ": " + t.slice(0, 120)); }));
    const ana = all.find((it) => /What did Ana tell you/.test(it.src)); return { bad, n: all.length, ana: ana ? [ana.src, ana.ans[0]] : null }; });
  rec("Translation bank: no item holds a two-speaker exchange (dashes); «What did Ana tell you?» → «¿Qué te dijo Ana?» alone", BK.bad.length === 0 && BK.ana && BK.ana[0] === "What did Ana tell you?" && BK.ana[1] === "¿Qué te dijo Ana?", JSON.stringify({ bad: BK.bad.slice(0, 4), ana: BK.ana, n: BK.n }));
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  await turn("quiero practicar traduciendo oraciones", 9000);

  await p.evaluate((it) => window.__coach.set(it), ITEM);
  let a = await turn("qué te dice Ana");
  rec("«qué te dice Ana» is graded (a hint about the verb), not taken as «¿qué?»", /Casi|dice|dijo|verbo/i.test(txt(a)) && !/^Traduce al español: What did Ana tell you\?$/.test(txt(a).trim()), txt(a));
  await p.evaluate((it) => window.__coach.set(it), ITEM);
  a = await turn("Qué te dijo Ana");
  rec("«Qué te dijo Ana» is accepted", /(muy bien|bien|correcto|perfecto|eso es|exacto|excelente|genial)/i.test(txt(a)) && !/What did Ana tell you/.test(txt(a)), txt(a));

  await p.evaluate((it) => window.__coach.set(it), ITEM);
  a = await turn("¿qué?");
  const enV = a.filter((e) => /^en/.test(e.vl || "")).map((e) => e.text).join(" | ");
  rec("A lone «¿qué?» repeats the sentence, and the English sentence is said by the English voice", /What did Ana tell you/.test(txt(a)) && /What did Ana tell you/.test(enV), "all: " + txt(a) + " · EN: " + enV);

  // a lone «no» left after the phone lost most of an 8-word answer
  await p.evaluate(() => window.__coach.set({ src: "The new version will be presented next week.", ans: ["La nueva versión será presentada la próxima semana."], tags: ["v:fut"] }));
  await listening(); const n0 = (await H.tts()).length;
  await p.evaluate(() => { window.__vc.st.cut = 1; });
  await p.evaluate(() => { const r = window.__vc.st.rec; r.__cut = 1; });
  await H.say("no"); await H.wait(8000);
  const t1 = txt((await H.tts()).slice(n0));
  rec("«no» left of an 8-word answer (part lost) → «Dime la frase entera otra vez», not a grade", /frase entera/i.test(t1) && !/Pista/i.test(t1), t1);

  // e360 log (05:36–05:59)
  const CL = await p.evaluate(() => ({ a: window.__vcClauses([["In Spanish, we say: Es posible que el vuelo salga con retraso.", true]]), b: window.__vcClauses([["For example, Es posible que llueva mañana.", true]]),
    ex: (window.__aiIntent("Can you been another time Can you explain Again") || {}).k }));
  rec("Mixed sentences: «In Spanish, we say:» / «For example,» go to the English voice, the Spanish rest to the Spanish voice", CL.a.length === 2 && CL.a[0][1] === false && /In Spanish, we say/.test(CL.a[0][0]) && CL.a[1][1] === true && CL.b.length === 2 && CL.b[0][1] === false && CL.b[1][1] === true, JSON.stringify(CL));
  rec("«Can you … explain again» is a request for the English explanation (not a new lesson)", CL.ex === "expEn", CL.ex);
  await p.evaluate(() => window.__coach.set({ src: "Maybe they're at home.", ans: ["Quizá estén en casa.", "Quizá están en casa."], tags: ["v:subj"] }));
  a = await turn("quizá están en casa");
  rec("«quizá están en casa» is an answer, not «quiz» (no page quiz)", !/questions/i.test(txt(a)) && /(bien|perfecto|eso es|excelente|correcto|genial|también se puede)/i.test(txt(a)), txt(a));
  await p.evaluate(() => window.__coach.set({ src: "you go (ir)", ans: ["vas", "tú vas"], form: 1, verb: "ir", ask: "Traduce el verbo: you go (ir).", tags: ["v:pres"] }));
  a = await turn("vas");
  rec("«vas» (a 3-letter answer) is graded, not ignored as a scrap", a.length > 0 && !/ignored a scrap «vas»/.test(await vit()), txt(a));
  await p.evaluate(() => window.__coach.set({ src: "The flight might leave late.", ans: ["Es posible que el vuelo salga con retraso."], tags: ["v:subj"] }));
  a = await turn("es posible que el vuelo salga tarde");
  rec("«…salga tarde» = «…salga con retraso»", /(bien|perfecto|eso es|excelente|correcto|genial|también se puede)/i.test(txt(a)) && !/Se dice/.test(txt(a)), txt(a));
  await p.evaluate(() => window.__coach.set({ src: "The flight might leave late.", ans: ["Es posible que el vuelo salga con retraso."], tags: ["v:subj"] }));
  a = await turn("es posible que salga tarde");
  a = a.concat(await turn("es posible que salga tarde"));
  rec("A right «salga» is never blamed on the subjunctive («te está costando»)", !/subjuntivo te est/i.test(txt(a)), txt(a));
  const DA = await p.evaluate(() => { window.__coach.set({ trans: 1, ask: "Cambia esta frase en español al presente: «Él dijo la verdad.»", src: "Él dijo la verdad.", ans: ["Él dice la verdad."], t: "pres", verb: "decir", tags: ["v:pres"] }); return window.__drillAsk(); });
  rec("Coming back to the app restates the item's own question («Cambia… al presente»), never «Traduce al español: Él dijo…»", /^Cambia esta frase/.test(DA), DA);
  await p.evaluate(() => { window.__coach.set({ src: "The flight might leave late.", ans: ["Es posible que el vuelo salga con retraso."], tags: ["v:subj"] }); window.__coach.trd().offer = "subj"; });
  a = await turn("ejemplos", 12000);
  rec("«ejemplos» to «¿Quieres que lo repasemos?» is a yes (the review starts)", /Vamos a repasar/i.test(txt(a)), txt(a));
  // v389: ending the call and calling again starts fresh (no «Seguimos donde lo dejamos»), and there is no keyboard
  await p.evaluate(() => window.__coach.set({ src: "What did Ana tell you?", ans: ["¿Qué te dijo Ana?"], tags: ["v:pret"] }));
  rec("No ⌨ button in the call", await p.evaluate(() => !document.querySelector('[data-act="vc-kb"]')));
  await p.evaluate(() => document.querySelector('[data-act="vc-end"]') ? document.querySelector('[data-act="vc-end"]').click() : window.__vc.end && window.__vc.end()); await H.wait(2500);
  const n9 = (await H.tts()).length;
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(8000);
  const g9 = txt((await H.tts()).slice(n9));
  rec("After ending a call, the next call starts fresh (no «Seguimos donde lo dejamos», no old exercise)", g9.length > 5 && !/Seguimos donde lo dejamos/i.test(g9) && !/What did Ana/.test(g9) && /call ended: the next call starts fresh/.test(await vit()), g9);
  await H.close(); const bad = R.filter((x) => !x).length; console.log(bad ? bad + " FAILED of " + R.length : "ALL " + R.length + " PASS"); process.exit(bad ? 1 : 0);
})();
