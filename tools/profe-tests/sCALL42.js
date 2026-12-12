// v411 — Tab S9 FE call log 12 Dec 05:38–05:57 (build v410, Gemma, translation practice).
//  1. building a sentence piece by piece: a piece said whole ends the turn in ~2 s, not 7 s (the whole sentence was the yardstick)
//  2. «Why is it femenino?» about «la oscuridad» is answered by the app (gender + the reason its ending gives), not by the AI
//  3. a tap while the phone's AI is writing prepares a fresh AI session at once (the next reply came back empty, then 5.6 s)
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 400))); };
  const H = await open({ init: () => { window.__primeTest = 1; } }); const p = H.p;
  await p.evaluate(() => window.__setName("Timar", true));
  const st = () => p.evaluate(() => (document.getElementById("vcall") || {}).dataset?.state);
  const waitSt = async (s, ms) => { for (let i = 0; i < (ms || 20000) / 200; i++) { if ((await st()) === s) return true; await H.wait(200); } return false; };
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await waitSt("listening", 20000); await H.wait(1500);
  // 1
  const ew = await p.evaluate(() => { window.__eotFast = 0; const T = window.__tc(); const it = { ans: ["En el recreo comíamos mangos del árbol del colegio."], en: "At break time we used to eat mangoes from the school's tree." };
    T.trd = { it, n: 1, ok: 0, chunk: { p: ["En el recreo comíamos mangos", "del árbol del colegio"], k: 1, miss: 0 } };
    const a = window.__endWait("del árbol del colegio"); T.trd.chunk = null; const b = window.__endWait("del árbol del colegio"); T.trd = null; window.__eotFast = 1; return { piece: a, whole: b }; });
  rec("Piece by piece: the piece said whole ends the turn in about 2 s (the whole sentence still waits)", ew.piece <= 2300 && ew.whole >= 5000, JSON.stringify(ew));
  // 2
  const g = await p.evaluate(() => { const T = window.__tc(); T.trd = { it: { ans: ["¿Tenías miedo de la oscuridad?"], en: "Were you afraid of the dark?" }, n: 3, ok: 1 };
    const r = [window.__trdGender("why is it femenino"), window.__trdGender("por qué es femenino oscuridad"), window.__trdGender("tienes miedo de la oscuridad")]; T.trd = null; return r; });
  rec("«Why is it femenino?» → the app explains «la oscuridad» (-dad is feminine) and asks again", g[0] && /oscuridad/.test(g[0]) && /dad/.test(g[0]) && g[1] && /femenin|feminine/.test(g[1]) && g[2] == null, JSON.stringify(g));
  // 3
  await waitSt("listening", 8000);
  const n0 = await p.evaluate(() => window.__L.reqs.length);
  await p.evaluate(() => { window.__L.replies.push({ text: "Pues mira, eso depende de muchas cosas que te voy a contar ahora mismo con calma.", delay: 3500, wordMs: 60 }, { text: "Vale.", delay: 100, wordMs: 20 }); });
  await H.say("háblame de tu ciudad favorita"); await waitSt("thinking", 6000); await H.wait(800);
  await p.evaluate(() => { const b = document.querySelector('[data-act="vc-tap"]'); if (b) b.click(); });
  await H.wait(2500);
  const fr = await p.evaluate((n0) => ({ reqs: window.__L.reqs.slice(n0).map((r) => r.user.slice(0, 400)), keys: (window.__L.keys || []).slice(-3) }), n0);
  rec("A tap while the AI writes → a fresh AI session is prepared at once", fr.reqs.some((u) => /Seguimos la misma videollamada/.test(u) && !/stopped/.test(u)) && fr.keys.length >= 2 && fr.keys[fr.keys.length - 1] !== fr.keys[0], JSON.stringify(fr));
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
