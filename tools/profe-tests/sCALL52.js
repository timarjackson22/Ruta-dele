// v430 — Tab S9 FE call log 15 Dec 16:57–17:08 (Gemma): requests to practise / learn gustar in the past tenses were ignored
//  1. the log's requests are understood: verb gustar + the tenses named (misheard «pastens», «pasta», «prettrit» count)
//  2. ordinary sentences are not requests («me gusta aprender idiomas y cocinar», «quiero aprender a nadar», «practicar traduciendo oraciones»)
//  3. during translation practice in a call the request ends it and starts the drill (never graded as a try)
//  4. «teach me … gustar … en pasta» gives the forms of the past first, then the drill
//  5. the present perfect is drilled and graded («me ha gustado»)
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 600))); };
  const H = await open(); const p = H.p; await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  const req = (t) => p.evaluate((t) => { const r = window.__drReq(t); return r ? { v: r.I.v, ts: r.ts, teach: r.teach } : null; }, t);
  const want = [
    ["quisiera practicar traduciendo a conjugar conjugaciones de gustar en el pretérito y perfect y imperfecto", ["pret", "perf", "impf"]],
    ["no profe hay actual teach me el country off gustar ah y en pasta", ["pret"]],
    ["no profe i want to practicar gustar on the practicar gustar", []],
    ["y esbot i want to practicar gustar y en la pasta el pastel gustar", ["pret"]],
    ["al Tinker fue ocasionando Rand i want to practicar bueno aguanta learning about gustar en el pretérito tens", ["pret"]],
    ["que que a mi práctica podemos practicar usando gustar en el perrito y hacer en el pretérito tiempo", ["pret"]],
    ["quiero practicar el pretérito perfecto de comer", ["perf"]]];
  for (const [t, ts] of want) { const r = await req(t); rec("request: «" + t.slice(0, 60) + "…» → " + (ts.join("+") || "default tenses"), r && (r.v === "gustar" || r.v === "comer") && JSON.stringify(r.ts.slice().sort()) === JSON.stringify(ts.slice().sort()), JSON.stringify(r)); }
  for (const t of ["me gusta aprender idiomas y cocinar", "quiero aprender a nadar", "quiero practicar traduciendo oraciones", "ayer comí pasta con mi familia", "quiero comer en el pasado", "practico fútbol los sábados"]) { const r = await req(t); rec("not a request: «" + t + "»", !r, JSON.stringify(r)); }
  // in a call, during translation practice
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 25000 }); await H.wait(1700);
  await H.say("quiero practicar traduciendo oraciones"); await H.wait(7000);
  const on = await p.evaluate(() => { const T = window.__tc(); return !!(T && T.trd && !T.trd.done); });
  rec("translation practice is on", on, on);
  let r = await p.evaluate(() => { const h = window.__aiHandle("y esbot i want to practicar gustar y en la pasta el pastel gustar"); const T = window.__tc(); const D = window.__drill(); return { r: h && h.reply, trdDone: !!(T.trd && T.trd.done), v: D && D.v, ts: D && D.ts, gust: D && D.gust }; });
  rec("the request ends translation practice and starts a gustar drill in the preterite", r.trdDone && r.v === "gustar" && JSON.stringify(r.ts) === '["pret"]' && /gust/.test(r.r) && !/Traduce|bought|compr/.test(r.r), JSON.stringify(r));
  r = await p.evaluate(() => { const h = window.__aiHandle("no profe hay actual teach me el country off gustar ah y en pasta"); return h && h.reply; });
  rec("«teach me … gustar … en pasta» gives the past forms first, then the drill", /Pretérito: a mí me gustó/.test(r) && /a ti te gustó/.test(r) && /practicar «gustar»|Ahora tú\. Pretérito de «gustar»/.test(r) /* v433: after the forms, only the question */ && !/comprar/.test(r), r);
  r = await p.evaluate(() => { window.__aiHandle("quisiera practicar conjugaciones de gustar en el pretérito perfecto"); const D = window.__drill(); return { ts: D.ts, ans: D.q.ans, k: D.q.k, g: window.__drillAnswer(D.q.ans) }; });
  rec("the present perfect is drilled («" + r.ans + "») and the right answer counts", JSON.stringify(r.ts) === '["perf"]' && /^(me|te|le|nos|os|les) ha gustado$/.test(r.ans) && /eso es|bien|genial|perfecto|exacto|muy bien/i.test(r.g || ""), JSON.stringify(r));
  r = await p.evaluate(() => { window.__aiHandle("quiero practicar el pretérito perfecto de comer"); const D = window.__drill(); const g = window.__drillAnswer(window.__drPron ? "" : "") ; return { ans: D.q.ans, wrong: window.__drillAnswer("comí") }; });
  rec("a preterite form in a perfect drill is named («es pretérito; aquí necesito el pretérito perfecto»)", /pretérito perfecto/.test(r.wrong || "") && /Casi/.test(r.wrong || ""), JSON.stringify(r));
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
