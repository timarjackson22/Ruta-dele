// v444 — S24 19 Dec 21:42: the app went to the background 2 s before the greeting; the greeting played to nobody and on return
// Profe only listened. Nothing is said while the app is hidden: it waits and is said when the learner comes back.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 500))); };
  const H = await open(); const p = H.p; await H.wait(6000);
  const hide = (on) => p.evaluate((on) => { Object.defineProperty(document, "hidden", { configurable: true, get: () => on }); document.dispatchEvent(new Event("visibilitychange")); }, on);
  // 1. hidden before the greeting
  await p.evaluate(() => { window.__T.log.length = 0; document.querySelector('[data-act="vc-open"]').click(); });
  await H.wait(300); await hide(true); await H.wait(6000);
  const a = await p.evaluate(() => ({ said: window.__T.log.filter((e) => e.t0).map((e) => e.text), st: window.__vc.state() }));
  rec("nothing is said while the app is hidden", a.said.length === 0, JSON.stringify(a));
  await hide(false); await H.wait(9000);
  const b = await p.evaluate(() => ({ said: window.__T.log.filter((e) => e.t0).map((e) => e.text).join(" | "), st: window.__vc.state() }));
  rec("on return Profe says the greeting, then listens", /Profe|Hola|hola|Buen/.test(b.said) && b.st === "listening", JSON.stringify(b));
  // 2. a reply that starts while hidden is stopped and said again on return
  await hide(true); await H.wait(300);
  await p.evaluate(() => { window.__T.log.length = 0; const u = new SpeechSynthesisUtterance("¿Y qué haces los fines de semana?"); u.lang = "es-US"; speechSynthesis.speak(u); });
  await H.wait(2500);
  const c = await p.evaluate(() => window.__T.log.filter((e) => e.t1 && !e.stopped).map((e) => e.text));
  await hide(false); await H.wait(7000);
  const d = await p.evaluate(() => ({ said: window.__T.log.filter((e) => e.t0).map((e) => e.text).join(" | "), st: window.__vc.state() }));
  rec("a sentence begun in the background is not played to the end there", c.length === 0, JSON.stringify(c));
  rec("…and is said again on return", /fines de semana/.test(d.said), JSON.stringify(d));
  const n = R.filter(Boolean).length; console.log((n === R.length ? "ALL " : "") + n + "/" + R.length + " PASS"); await H.close(); process.exit(n === R.length ? 0 : 1);
})();
