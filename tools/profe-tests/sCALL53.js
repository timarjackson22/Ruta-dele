// v437 — S24 call log 16 Dec 06:22–06:38 (build v436, Gemma): gustar in the past, sentences, tense names, a name, a false breakdown line
//  1. «árboles» for «árbol» is a number slip, never «is for a man»
//  2. «imperfecto» is never read as «perfecto» by the coach
//  3. sentences + a verb / tense → translation practice focused on that verb (the drill's verb when none is named)
//  4. during a drill: the same request again → «Sí, ya estamos…» + the question; tense names only → not graded
//  5. names: «me amo timer» is «me llamo»; «me llamo timer» is never turned into Profe's word
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 600))); };
  const H = await open(); const p = H.p; await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => { window.__explEs = 0; window.__store().region = "latam"; });
  // 1
  const it = { src: "At break time we used to eat mangoes from the school's tree.", ans: ["En el recreo comíamos mangos del árbol del colegio."] };
  let t = await p.evaluate(([s, it]) => { window.__sttLast = null; const D = { it: Object.assign({ dir: "en-es" }, it), n: 1, tries: 1 }; const c = window.__coach.best(s, D.it); return c.ok ? "OK" : window.__trdT.brk(c.heardAs || s, D, c, 2).text; }, ["en el recreo comíamos mangos del árboles del colegio", it]);
  rec("«árboles» → plural, not «for a man»", /plural/.test(t) && !/for a (man|woman)/.test(t), t);
  // 2
  let w = await p.evaluate(() => [window.__coach.want("en el imperfecto practicar en el imperfecto"), window.__coach.want("quiero practicar el pretérito perfecto"), window.__coach.want("quiero practicar gustar in the past con frases")].map((x) => x && x.topic));
  rec("coach topics: imperfecto → impf, pretérito perfecto → perf, in the past → pret", w[0] === "impf" && w[1] === "perf" && w[2] === "pret", JSON.stringify(w));
  // 3 (in a call, like sCALL52)
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 25000 }); await H.wait(1700);
  await p.evaluate(() => { window.__AH = (t) => { window.__tPush("u", t); return window.__aiHandle(t); }; });
  const req = (t) => p.evaluate((t) => { const r = window.__drReq(t); return r ? { v: r.I.v, ts: r.ts, trd: !!r.trd } : null; }, t);
  let r = await req("ok somos YouTube mi mi practicar gustar en La Paz bot Witcher transmises pero practicar gusta en el past pero con oraciones");
  rec("«practicar gustar … en el past pero con oraciones» → sentences with gustar, preterite", r && r.trd && r.v === "gustar" && r.ts.includes("pret"), JSON.stringify(r));
  r = await req("quiero practicar traduciendo oraciones"); rec("plain «practicar traduciendo oraciones» stays general translation", r === null, JSON.stringify(r));
  r = await req("quiero practicar los verbos y conjugaciones de gustar en el pretérito"); rec("a conjugation request is still a drill", r && !r.trd && r.v === "gustar", JSON.stringify(r));
  r = await p.evaluate(() => { window.__AH("quiero practicar gustar en el imperfecto"); const D = window.__drill(); const r1 = window.__drReq("yo quiero practicar traduciendo oraciones pero puedes incluir en de paz in the past"); return { d: D && D.v, ts: D && D.ts, r1: r1 && { v: r1.I.v, ts: r1.ts, trd: !!r1.trd } }; });
  rec("during the gustar drill, «traduciendo oraciones … in the past» → sentences with gustar", r.d === "gustar" && r.r1 && r.r1.trd && r.r1.v === "gustar" && r.r1.ts.includes("pret"), JSON.stringify(r));
  // 4
  r = await p.evaluate(() => { const D0 = window.__drill(), n0 = D0.n; const h = window.__AH("quiero practicar gustar en el imperfecto"); const D = window.__drill(); return { rep: h && h.reply, same: D === D0, n: D.n, n0 }; });
  rec("same drill requested again → «Sí, ya estamos…» + the question, no restart", r.same && /ya estamos practicando «gustar» en el imperfecto/.test(r.rep || "") && r.n === r.n0, JSON.stringify(r));
  r = await p.evaluate(() => { const D0 = window.__drill(); const a = window.__drillAnswer("past imperfecto"), b = window.__drillAnswer("i want the past in perfect of gustar past imperfect"); return { a, b, same: window.__drill() === D0, miss: D0.miss.length }; });
  rec("tense names in the drill → not graded («Casi»), the question again", r.same && !r.miss && /ya estamos/.test(r.a || "") && /ya estamos/.test(r.b || "") && !/Casi/.test((r.a || "") + (r.b || "")), JSON.stringify(r));
  r = await p.evaluate(() => { const h = window.__AH("en el imperfecto practicar en el imperfecto"); const T = window.__tc(); return { rep: h && h.reply, trd: !!(T.trd && !T.trd.done), d: window.__drill() && !window.__drill().done }; });
  rec("«en el imperfecto practicar en el imperfecto» keeps the drill (no «we have bought»)", r.d && !r.trd && !/bought|perfecto traduciendo/.test(r.rep || ""), JSON.stringify(r));
  r = await p.evaluate(() => { const h = window.__AH("pero practicar gustar en el past pero con oraciones"); const T = window.__tc(); return { rep: h && h.reply, trd: !!(T.trd && !T.trd.done), focus: T.trd && T.trd.focus, v: T.trd && T.trd.fverb, drill: !!(window.__drill() && !window.__drill().done) }; });
  rec("«… gustar en el past pero con oraciones» → focused sentences with gustar in the preterite", r.trd && r.focus === "pret" && r.v === "gustar" && !r.drill && /gustar/.test(r.rep || ""), JSON.stringify(r));
  // 5
  r = await p.evaluate(() => [window.__vcNameFrom ? window.__vcNameFrom("la profe buenas tardes me amo timer") : "(no hook)", window.__vcCtxFix ? "" : "(no ctx hook)"]);
  rec("«me amo timer» gives a name", /^tim/i.test(String(r[0] || "")), JSON.stringify(r));
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
