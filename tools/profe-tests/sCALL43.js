// v412 — S24 call log 12 Dec 08:08–08:21 (build v411, Gemma, gustar drill).
//  1. «¿Está claro?» after a revealed answer: «sí está bien», «está claro», «Sí esta es Clara» are yes (it repeated the answer 6 times)
//  2. a longer drill turn with two tries («a ti te gusta a ti te gustaras») is graded, not sent to the AI
//  3. «qué bien» right after the question is a reaction: the question again, no try counted
//  4. heard in context: another hearing of a piece («dulce», Profe's word) wins; «salada» is never turned into Profe's «salado»
//  5. one unknown word heard clearly among real words («manuelitos de queso y guayaba», 0.93) is not checked back
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 400))); };
  const H = await open(); const p = H.p;
  await p.evaluate(() => window.__setName("Timar", true));
  const st = () => p.evaluate(() => (document.getElementById("vcall") || {}).dataset?.state);
  const waitSt = async (s, ms) => { for (let i = 0; i < (ms || 20000) / 200; i++) { if ((await st()) === s) return true; await H.wait(200); } return false; };
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await waitSt("listening", 20000); await H.wait(1200);
  await H.say("quiero practicar el verbo gustar"); await H.wait(800); await waitSt("listening", 20000); await H.wait(600);
  const start = () => p.evaluate(() => { window.__drillAnswer("quiero practicar el verbo gustar"); return !!(window.__drill() && !window.__drill().done); });
  // 1
  const yes = [];
  for (const t of ["sí está bien", "está claro", "Sí esta es Clara", "entendido", "sí"]) { await start(); yes.push(await p.evaluate((t) => { const D = window.__drill(); D.chk = 1; const r = window.__drillAnswer(t) || ""; return [t, !/Est[aá] claro\?/.test(r) && !window.__drill().chk, r.slice(0, 80)]; }, t)); }
  rec("«¿Está claro?»: «sí está bien», «está claro», «Sí esta es Clara», «entendido», «sí» move on", yes.every((x) => x[1]), JSON.stringify(yes));
  const no = await p.evaluate(() => { const D = window.__drill(); D.chk = 1; const r = window.__drillAnswer("no, no entiendo") || ""; return r; });
  rec("«no, no entiendo» still gets the whole tense", /paso a paso/.test(no), no);
  // 2
  await start();
  const two = await p.evaluate(() => { const D = window.__drill(); const ans = D.q.ans; const r = window.__drillAnswer("a ti te " + ans.split(" ").slice(-1)[0] + " a ti te " + ans.split(" ").slice(-1)[0]); return { r, done: !!D.done, ans }; });
  rec("A longer drill turn with two tries is graded, the drill goes on", two.r && !two.done, JSON.stringify(two));
  // 3
  await start();
  const rx = await p.evaluate(() => { const D = window.__drill(); const n = D.n, t = D.q.tries || 0; const r = window.__drillAnswer("qué bien") || ""; return { r, same: D.n === n && (D.q.tries || 0) === t }; });
  rec("«qué bien» is a reaction: the question again, no try counted", /¡Vamos!/.test(rx.r) && rx.same, JSON.stringify(rx));
  await p.evaluate(() => { const D = window.__drill(); if (D) D.done = 1; });
  // 4
  const cf = await p.evaluate(() => { window.__tPush("a", "¿Te gusta más lo dulce o lo salado, Timar?");
    window.__sttLast = { heard: "dusa dulsa", at: Date.now(), segs: [["dusa dulsa", "dulce", "dulsa"]] }; const a = window.__vcCtxFix("dusa dulsa");
    window.__sttLast = { heard: "me gusta la comida salada", at: Date.now() }; const b = window.__vcCtxFix("me gusta la comida salada"); return [a, b]; });
  rec("Heard in context: «dusa dulsa» → «dulce» from that piece's other hearing; «salada» stays", /dulce/.test(cf[0]) && /salada/.test(cf[1]), JSON.stringify(cf));
  // 5
  const un = await p.evaluate(() => { window.__sttLast = { heard: "manuelitos de queso y guayaba", conf: 0.93, at: Date.now() }; return window.__vcUnclear("manuelitos de queso y guayaba"); });
  rec("«manuelitos de queso y guayaba» at 0.93 is not checked back", un === "", un);
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
