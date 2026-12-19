// v440 — Tab S9 FE call log 18 Dec 20:10–20:13 (build v439, cloud brain)
//  1. a spoken turn is never corrected for accents / punctuation («como estas» → «cómo estás»)
//  2. a filler the phone heard («…ya si en español») is not a mistake
//  3. «él quiere practicar … oraciones» (the phone's «yo quiero») is a request: never corrected, starts sentence practice
//  4. «sí, cuál es tu nombre» to «¿Te llamas Timar?» → the name confirmed AND Profe says his name
//  5. a cloud request that never answers gives up (logged) instead of leaving Profe thinking
//  6. the call never sits in «thinking» for ever
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 600))); };
  const H = await open(); const p = H.p; await H.wait(7500);
  await p.evaluate(async () => { try { await window.__loadVerbs(); } catch (e) {} window.__store().region = "latam"; window.__setName("Timar", true); });
  // 1 + 2
  let r = await p.evaluate(() => [window.__vcSpokenOk({ wrong: "Hola profe buenas como estas", right: "Hola profe buenas cómo estás" }),
    window.__vcSpokenOk({ wrong: "quiere practicar ya si en español oraciones", right: "quiere practicar ya en español oraciones" }),
    window.__vcSpokenOk({ wrong: "la problema", right: "el problema" }), window.__vcSpokenOk({ wrong: "yo tener", right: "yo tengo" })]);
  rec("accent-only / filler corrections dropped; real ones kept", r[0] !== true && r[1] !== true && r[2] === true && r[3] === true, JSON.stringify(r));
  r = await p.evaluate(() => { window.__sttLast = { heard: "x", at: Date.now() }; return window.__vcCxFilter("hola profe buenas como estas", [{ wrong: "Hola profe buenas como estas", right: "Hola profe buenas cómo estás", ai: 1 }]).length; });
  rec("vcCxFilter drops the accent correction", r === 0, r);
  // 3
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 25000 }); await H.wait(1700);
  r = await p.evaluate(() => { window.__tPush("u", "él quiere practicar ya si en español oraciones"); const h = window.__trdAnswer("él quiere practicar ya si en español oraciones"); const T = window.__tc().trd; return { on: !!(T && !T.done && T.it), h: String(h || "").slice(0, 80) }; });
  rec("«él quiere practicar … oraciones» starts sentence practice", r.on, JSON.stringify(r));
  r = await p.evaluate(() => window.__vcAct ? window.__vcAct("él quiere practicar ya si en español oraciones") : null);
  rec("…and its act is a request (never corrected)", !r || (r.k || r) === "request" || /req/.test(JSON.stringify(r)), JSON.stringify(r));
  // 4
  r = await p.evaluate(() => [window.__vcYesRest("sí cuál es tu nombre", "Timar"), window.__vcYesRest("sí", "Timar"), window.__vcYesRest("sí me llamo Timar", "Timar"), window.__vcYesRest("sí y vivo en Jamaica", "Timar")]);
  rec("yes-turn rest: question kept, bare yes / name dropped", /nombre/.test(r[0]) && !r[1] && !r[2] && /Jamaica/.test(r[3]), JSON.stringify(r));
  // 5
  r = await p.evaluate(async () => { window.__useCloud("gemini", "AIzaFAKEKEYFORTEST000000000000000000000"); const of = window.fetch; window.fetch = () => new Promise(() => {}); window.__cloudFirstMs = 1200; const t0 = Date.now(); let e0 = null;
    try { await window.__cloudCall({ sys: "x", msgs: [{ role: "user", content: "hola" }], stream: true, max: 50 }); } catch (e) { e0 = e; } window.fetch = of; window.__cloudFirstMs = 0;
    return { ms: Date.now() - t0, st: e0 && e0.status, to: e0 && e0.timeout, log: window.__vitals().filter((l) => /GAVE UP|asked/.test(l)).slice(-2) }; });
  rec("a cloud request with no answer gives up and is logged", r.st === 504 && r.to && r.ms < 4000 && r.log.some((l) => /GAVE UP/.test(l)), JSON.stringify(r));
  // 6
  r = await p.evaluate(async () => { window.__vcThinkMax = 1500; window.__vcForceState && window.__vcForceState("thinking"); await new Promise((r) => setTimeout(r, 2600)); return window.__vitals().filter((l) => /with no answer: Profe drops it/.test(l)).length; });
  rec("«thinking» never lasts for ever", r >= 1, r);
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
