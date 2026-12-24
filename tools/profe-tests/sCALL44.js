// v414 — Tab S9 FE call log 12 Dec 10:49–11:06 (build v413, Gemma; translation practice, then a verb drill):
//  1. «tenería / tenerías» (for tendrás) and «lloviaba» are named as regular forms of an irregular verb, not «doesn't fit here»
//  2. with two or more things to fix, small right words alone («con, más») get a short «good start», not a list
//  3. «estaba lloviendo» is accepted for «it was raining» (llovía), and the whole sentence said during piece-by-piece ends it
//  4. «yo quiero más rondas» after a finished round starts another round
//  5. drill: «sí, más como decir», «quiero practicar más como decir», «quiero cambiar a practicar verbos similar a decir» → a drill
//     of verbs like decir (never «No te he oído bien» or «Casi. quiero es para yo»); «quiero cambiar de ejercicio» → the choices
//  6. «quiero practicar los verbos e r i r» → -er and -ir verbs
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 600))); };
  const H = await open(); const p = H.p; await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => { window.__explEs = 0; window.__store().region = "latam"; });
  const brk = (said, it, lv) => p.evaluate(([s, it, lv]) => { const D = { it: Object.assign({ dir: "en-es" }, it), n: 1, tries: 0 }; const c = window.__ad.checkEs(s, D.it); return window.__trdT.brk(s, D, c, lv || 1).text; }, [said, it, lv]);
  const CU = { src: "With this course you'll have more opportunities.", ans: ["Con este curso tendrás más oportunidades."] };
  let t = await brk("con esta curso tenerías más oportunidades", CU, 2);
  rec("«tenerías» is named: not a Spanish form, «tener» is irregular here → «tendrás»", /tenerías» isn't a Spanish form/.test(t) && /tendrás/.test(t), t);
  rec("…and with three things to fix the praise is short, not a list of «con, más»", !/You got these words right: «con»/.test(t), t);
  const RA = { src: "It was ten o'clock and it was raining.", ans: ["Eran las diez y llovía."] };
  t = await brk("eran las diez y lloviaba", RA, 2);
  rec("«lloviaba» is named as a made-up form of «llover»", /lloviaba» isn't a Spanish form/.test(t) && /llovía|its ending is «-ía»/.test(t), t);
  const ok1 = await p.evaluate((it) => window.__ad.checkEs("eran las diez y estaba lloviendo", Object.assign({ dir: "en-es" }, it)).ok, RA);
  rec("«Eran las diez y estaba lloviendo» is right for «…and it was raining»", ok1, ok1);
  // in a call: translation round, then the drill requests
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 25000 }); await H.wait(1700);
  await H.say("quiero practicar el verbo hablar"); await H.wait(6000);
  const drill = (txt) => p.evaluate((txt) => { const D0 = window.__drill(); const r = window.__drillAnswer(txt) || ""; const D = window.__drill(); return { r, v: D && D.v, multi: D && D.multi, done: !!(D && D.done), same: D0 === D }; }, txt);
  const fresh = () => p.evaluate(() => { const D = window.__drill(); if (D) D.done = 1; window.__drillAnswer("quiero practicar el verbo trabajar"); return window.__drill().v; });
  for (const s of ["sí más más como decir por favor", "okay yo quiero practicar más como decir", "okay yo quiero para esta ejercicio quiero cambiar a practicar verbos similar a decir"]) {
    await fresh(); if (s.startsWith("sí")) await p.evaluate(() => { window.__drill().chk = 1; });
    const r = await drill(s);
    rec("«" + s + "» → a drill of verbs like «decir»", r.multi && r.multi.includes("predecir") && /como «decir»/.test(r.r) && !/No te he oído|Casi/.test(r.r), JSON.stringify(r));
  }
  await fresh(); let r = await drill("quiero cambiar de ejercicio");
  rec("«quiero cambiar de ejercicio» ends the drill and offers the choices", r.done && /traducir|charlar/.test(r.r), JSON.stringify(r));
  r = await p.evaluate(() => { const D = window.__drill(); if (D) D.done = 1; const out = window.__drillAnswer("yo quiero practicar los verbos e r i r") || ""; const D2 = window.__drill(); return { out, multi: D2 && D2.multi }; });
  rec("«practicar los verbos e r i r» → -er and -ir verbs", r.multi && r.multi.length && r.multi.every((v) => /(er|ir)$/.test(v)) && /-er y -ir|-ir y -er/.test(r.out), JSON.stringify(r));
  // «yo quiero más rondas» after a finished translation round
  r = await p.evaluate(() => { const D = window.__drill(); if (D) D.done = 1; const T = window.__tc(); T.trd = { n: 6, ok: 2, total: 6, seen: [], tries: 0, done: 1 }; const out = window.__trdAnswer ? window.__trdAnswer("yo quiero más rondas") : null; return { out: String(out || ""), on: !!(T.trd && !T.trd.done && T.trd.it) }; });
  rec("«yo quiero más rondas» after a finished round starts another round", r.on, JSON.stringify(r));
  // the whole sentence during piece-by-piece ends it
  r = await p.evaluate((it) => { const T = window.__tc(); T.trd = { n: 1, ok: 0, total: 6, seen: [], tries: 2, it: Object.assign({ id: "x", dir: "en-es", len: 5 }, it) }; T.trd.chunk = { p: ["Eran las diez", "y llovía"], k: 0, miss: 0 }; const out = String(window.__trdAnswer("eran las diez y estaba lloviendo") || ""); return { out, chunk: !!T.trd.chunk }; }, RA);
  rec("In piece-by-piece mode the whole right sentence («…y estaba lloviendo») ends it", !r.chunk && !/Almost|Listen/.test(r.out), JSON.stringify(r));
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
