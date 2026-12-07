// v357 — from a Galaxy Tab S9 FE call log (6 Dec 21:23): «me llamo estimar» became «¿Te llamas Estimar?»; «Sí me llamo chimar»
// after «¿Te llamas Timar?» was not taken as a yes (JS \b after «í»), so Profe asked the name again; «me llamo timer» later won
// over the «timar» already heard; and «Mi nombre es timar» after Profe said «Timer» went to the AI («Mucho gusto, Timer»).
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 500))); };
  const H = await open(); const p = H.p;
  await p.evaluate(() => { window.__setName(""); localStorage.removeItem("ruta-dele-tutor-v1"); window.__loadVerbs && window.__loadVerbs(); });
  await H.wait(800);
  const u = await p.evaluate(() => { window.__sttLast = null; const a = window.__vcNameFrom("me llamo estimar"), b = window.__vcNameFrom("mi nombre es estimar"), c = window.__vcNameFrom("me llamo esteban"), d = window.__vcNameFrom("me llamo estela");
    window.__vcNameFrom("soy timar"); const e = window.__vcNameFrom("me llamo timer"); return { a, b, c, d, e, near: [window.__vcNameNear("timar", "chimar"), window.__vcNameNear("timar", "timer"), window.__vcNameNear("timar", "carlos")] }; });
  rec("«me llamo estimar» = «me llamo es Timar» → Timar; real names starting «Es-» stay (Esteban, Estela)", u.a === "Timar" && u.b === "Timar" && u.c === "Esteban" && u.d === "Estela", JSON.stringify(u));
  rec("«timer» after «timar» was heard in the call → Timar; timar ≈ chimar ≈ timer, ≠ carlos", u.e === "Timar" && u.near[0] && u.near[1] && !u.near[2], JSON.stringify(u));
  const said = async (text, ms) => { const n0 = (await H.tts()).length; await H.say(text); await H.wait(ms || 6000); return (await H.tts()).slice(n0).map((e) => e.text).join(" "); };
  await p.evaluate(() => { window.__wl = { req: 0, rel: 0 }; Object.defineProperty(navigator, "wakeLock", { configurable: true, value: { request: async () => { window.__wl.req++; const l = new EventTarget(); l.release = async () => { window.__wl.rel++; }; return l; } } }); });
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click());
  await H.wait(2500); const wl1 = await p.evaluate(() => Object.assign({}, window.__wl));
  rec("A video call keeps the screen on (screen wake lock held while the call is open)", wl1.req >= 1 && wl1.rel === 0, JSON.stringify(wl1));
  for (let i = 0; i < 60 && (await p.evaluate(() => (document.getElementById("vcall") || {}).dataset?.state)) !== "listening"; i++) await H.wait(250);
  const g1 = await said("Timar", 5000);
  rec("A bare «Timar»: «¿Te llamas Timar?»", /¿Te llamas Timar\?/.test(g1), g1);
  const g2 = await said("Sí me llamo chimar", 7000);
  rec("«Sí me llamo chimar» is a yes (accent-safe) and «chimar» is the same name → «¡Mucho gusto, Timar!»", /Mucho gusto, Timar/.test(g2) && !/Cómo te llamas/.test(g2), g2);
  const g3 = await said("mi nombre es Tomás", 7000);
  rec("Later «Mi nombre es Tomás»: a correction — «¡Perdona, Tomás! Ya lo tengo.», not sent to the AI", /Perdona, Tomás/.test(g3) && !/Mucho gusto/.test(g3), g3);
  rec("…and the session name is Tomás", (await p.evaluate(() => window.__pvTSname ? window.__pvTSname() : "")) === "Tomás");
  await p.evaluate(() => document.querySelector('[data-act="vc-end"]').click()); await H.wait(1500);
  const wl2 = await p.evaluate(() => Object.assign({}, window.__wl));
  rec("…and lets it go when the call ends", wl2.rel >= 1, JSON.stringify(wl2));
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
