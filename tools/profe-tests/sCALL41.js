// v410 — Tab S9 FE call log 11 Dec 20:06–20:10 (build 202612111533): «slow and buggy… too many stops and starts… delayed speech».
// Checks, on the real page + the real bridge.js with the phone simulated as it behaves (QUEUE_FLUSH, onStop never reported):
//  1. a filler cut by Profe's reply no longer leaves the call «speaking» for ever (30 s silence until a tap)
//  2. numbers the phone writes as digits are never «misheard» (Profe asked «¿Quieres decir las nueve de la mañana?» twice)
//  3. a finished sentence / short complete answer ends the turn after 2 s, not 3–5.5 s; unfinished turns and exercises keep waiting
//  4. Profe starts saying a long first sentence at its first clause, before the AI has written the full stop
//  5. the phone's AI reads Profe's brief while the learner answers his name (not on the first real turn), and the next session is
//     prepared before the current one is full
//  6. during a call nothing waits for the verb index (a 1.25 s freeze on the first answer)
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 500))); };
  const H = await open({ init: () => { window.__primeTest = 1; } });
  const p = H.p;
  await p.evaluate(() => { window.__setName("Timar", true); });
  const st = () => p.evaluate(() => (document.getElementById("vcall") || {}).dataset?.state);
  const waitSt = async (s, ms) => { for (let i = 0; i < (ms || 20000) / 200; i++) { if ((await st()) === s) return true; await H.wait(200); } return false; };
  const openCall = async () => { await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); return waitSt("listening", 20000); };

  // 2. digits
  const g = await p.evaluate(() => [window.__garbled("más o menos a las 9"), window.__garbled("a las 5:30 de la tarde"), window.__garbled("cuesta 20€ o 15%"), window.__garbled("vivo en el 3º piso")]);
  rec("Numbers, times, prices and ordinals are never «misheard»", g.every((x) => !x), JSON.stringify(g));

  // 6. verb index during a call
  await openCall();
  const vf = await p.evaluate(() => { const t0 = performance.now(); const V = window.__verbForms(); return { ms: performance.now() - t0, has: V && V.has("hablo"), not: V && V.has("xqzt") }; });
  rec("In a call the verb index never blocks (answers at once)", vf.ms < 60 && vf.has && !vf.not, JSON.stringify(vf));

  // 5a. priming at the start of the call
  await H.wait(1500);
  const pr = await p.evaluate(() => ({ reqs: window.__L.reqs.map((r) => r.user.slice(0, 80)), keys: window.__L.keys || [] }));
  rec("The phone's AI is prepared at the start of the call (reads the brief now)", pr.reqs.some((u) => /videollamada acaba de empezar/.test(u)), JSON.stringify(pr.reqs));
  await waitSt("listening", 8000);
  await p.evaluate(() => { window.__L.replies.push({ text: "¡Qué bien! ¿Y qué haces normalmente por la mañana?", delay: 150, wordMs: 40 }); });
  await H.say("hoy quiero hablar de mi día"); await H.wait(4500);
  const k = await p.evaluate(() => ({ keys: window.__L.keys || [], reqs: window.__L.reqs.map((r) => r.user.slice(0, 60)) }));
  rec("The first real turn uses the prepared session (same key, no second read of the brief)", k.keys.length >= 2 && k.keys[k.keys.length - 1] === k.keys[0], JSON.stringify(k));
  await waitSt("listening", 12000);

  // 1. filler cut by the reply
  await p.evaluate(() => { window.__fillSlow = 1; window.__L.replies.push({ text: "Ah, muy bien. ¿Y a qué hora empiezas a trabajar?", delay: 2600, wordMs: 40 }); });
  const t0 = Date.now(); await H.say("me levanto temprano y desayuno café con pan"); await H.wait(1500);
  const back = await waitSt("listening", 16000), dt = Date.now() - t0;
  const fl = await p.evaluate(() => ({ filler: window.__T.log.filter((e) => /a ver|momento|este|bueno|déjame|veamos|pues/i.test(e.text)).map((e) => e.text), speaking: window.speechSynthesis.speaking, led: window.__ttsLedger ? window.__ttsLedger() : -1 }));
  rec("A thinking filler cut by the reply: Profe is listening again right after the reply (no 30 s silence)", back && dt < 14000 && !fl.speaking, dt + " ms · " + JSON.stringify(fl));
  await p.evaluate(() => { window.__fillSlow = 0; });

  // 4. early first clause
  await p.evaluate(() => { window.__tsSet("vc_fill", "off"); window.__T.log = []; window.__L.replies.push({ text: "Qué bien que quieras hablar de tu día con tanto detalle, Timar. ¿Qué haces después?", delay: 150, wordMs: 140 }); });
  await H.say("a las nueve llego a la oficina y trabajo mucho"); await H.wait(9000);
  const ec = await p.evaluate(() => window.__T.log.map((e) => e.text).filter((x) => !/^(D[eé]jame ver|Un momento|A ver|Mmm|Bueno|Pues|Este|Veamos|Vale, a ver|Órale)/i.test(x)));
  rec("A long first sentence is started at its first clause (said before the AI finishes it), and nothing is said twice", ec.length >= 2 && /^Qué bien que quieras hablar de tu día con tanto detalle,?$/.test(ec[0].trim()) && /^Timar/.test(ec[1]) && ec.join(" ").split("Qué bien").length === 2, JSON.stringify(ec));
  await waitSt("listening", 12000);

  // 3. end of turn
  const eot = await p.evaluate(() => { window.__eotFast = 0; const r = { done: window.__vcEot("una hora", true), sent: window.__vcEot("me levanto a las siete y desayuno", true), open: window.__vcEot("me levanto a las siete y", true), filler: window.__vcEot("pues", true), prov: window.__vcEot("una hora", false) }; window.__eotFast = 1; return r; });
  rec("Finished sentence or short answer: 2 s; unfinished or provisional: longer", eot.done <= 2000 && eot.sent <= 2000 && eot.open >= 3000 && eot.filler >= 3000 && eot.prov > eot.done, JSON.stringify(eot));
  const eotX = await p.evaluate(() => { window.__eotFast = 0; const T = window.__tc(); const old = T.trd; T.trd = { done: false, it: { ans: ["Me levanto a las siete"] } }; const r = window.__vcEot("me levanto a las siete", true); T.trd = old; window.__eotFast = 1; return r; });
  rec("In an exercise the quick end does not apply (thinking time kept)", eotX > 2000, eotX);

  // 5b. a fresh session is prepared ahead of time
  await p.evaluate(() => { try { const T = window.__tc(); const b = window.__natPrime("budget"); T.natChars = Math.round(b * 0.75) - 60; } catch (e) {} });
  await p.evaluate(() => { window.__L.replies.push({ text: "Claro. ¿Y por la tarde?", delay: 150, wordMs: 40 }, { text: "Vale.", delay: 100, wordMs: 20 }, { text: "Muy bien. ¿Te gusta tu trabajo?", delay: 150, wordMs: 40 }); });
  await H.say("después como con mis compañeros"); await H.wait(5000); await waitSt("listening", 10000); await H.wait(1500);
  const rr = await p.evaluate(() => ({ reqs: window.__L.reqs.slice(-3).map((r) => r.user.slice(0, 900)), keys: (window.__L.keys || []).slice(-3) }));
  rec("Before the session is full, the next one is prepared with a recap", rr.reqs.some((u) => /conversation so far/.test(u) && /Seguimos la misma videollamada/.test(u)), JSON.stringify(rr));
  await H.say("sí, me gusta bastante"); await H.wait(4000);
  const rr2 = await p.evaluate(() => ({ keys: (window.__L.keys || []).slice(-2) }));
  rec("The next turn uses the prepared session", rr2.keys.length === 2 && rr2.keys[0] === rr2.keys[1], JSON.stringify(rr2));

  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
