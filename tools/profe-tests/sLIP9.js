// v395 — the sound's real onset per sentence (new app: a meter on the output sends «onset» ms after «start»), eye contact.
// The simulated phone plays each sentence with a DIFFERENT delay after «start» (30 / 320 ms alternately) and reports it as onset.
const { open } = require("./h.js");
const INIT = () => {
  const A = window.AndroidTTS, sp = A.speak.bind(A), T = window.__T; A.envelope = () => true; window.__truth = {}; let k = 0;
  A.speak = (id, text, lang, rate, pitch, voice) => { sp(id, text, lang, rate, pitch, voice);
    const words = String(text).split(/\s+/).filter(Boolean).length, dur = Math.max(250, (words / T.wps) * 1000 / (rate || 1)), LAT = (k++ % 2) ? 320 : 30, n = Math.floor((dur - LAT - 60) / 20), v = [];
    for (let i = 0; i < n; i++) v.push(Math.floor(i * 20 / 200) % 2 === 0 ? 82 : 14);
    window.__truth[id] = { v, LAT }; const nid = String(id).replace(/\D/g, "");
    setTimeout(() => window.__atts && __atts.env && __atts.env(nid, v.join(","), 1), 5);
    const iv = setInterval(() => { const e = T.log.find((x) => x.id === id); if (e && e.t0) { clearInterval(iv); if (!window.__noOnset) setTimeout(() => window.__atts && __atts.onset && __atts.onset(nid, LAT), LAT + 10); } }, 5); };
};
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 600))); };
  const H = await open({ init: INIT }); const p = H.p; await H.wait(6000);
  await p.evaluate(() => { if (window.__atts && !window.__atts.onset) window.__atts.onset = function (id, ms) { /* the page's own bridge.js has it from v395 */ }; });
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(8000);
  const run = () => p.evaluate(async () => {
    const S = [], T = window.__T, n0 = T.log.length; const say = (t) => new Promise((r) => window.__speakMixed([[t, true]], r));
    let on = true, G = []; (async () => { while (on) { S.push([performance.now(), window.__vcMouthH()]); G.push([window.__vc.av.cur ? 1 : 0, window.__vc.st.st]); await new Promise((r) => setTimeout(r, 15)); } })();
    for (const t of ["Hoy vamos a practicar muchas frases nuevas juntos, poco a poco y con calma.", "Primero escuchas la frase en inglés y después la dices tú en español.", "Si no sabes una palabra, pregúntame y te la explico con un ejemplo claro.", "Muy bien, empezamos ahora mismo con la primera frase de hoy."]) await say(t);
    on = false; const L = T.log.slice(n0).filter((e) => e.t0 && window.__truth[e.id]);
    const out = L.map((e, k) => { const tr = window.__truth[e.id], loud = (t) => { const i = Math.floor((t - e.t0 - tr.LAT) / 20); return i >= 0 && i < tr.v.length ? (tr.v[i] > 50 ? 1 : 0) : 0; };
      const W = S.filter(([t]) => t > e.t0 + tr.LAT + 100 && t < e.t1 - 100); let best = null; const mh = W.map(([, h]) => h), mean = mh.reduce((x, y) => x + y, 0) / Math.max(1, mh.length);
      for (let d = -300; d <= 300; d += 10) { let a = 0; W.forEach(([t, h]) => { a += (h - mean) * (loud(t + d) - 0.5); }); if (!best || a > best.a) best = { d, a }; }
      return { k, lat: tr.LAT, lead: best.d }; });
    return out; });
  const A = await run();
  rec("With the measured onset, the mouth leads each sentence's sound by 0–140 ms whatever its delay (30 / 320 ms alternately)", A.slice(1).every((x) => x.lead >= -20 && x.lead <= 140), JSON.stringify(A));
  await p.evaluate(() => { window.__noOnset = 1; });
  const B = await run();
  rec("…without it (older app), the delays alternate and the average is off for some sentences (the reason for the meter)", B.slice(1).some((x) => x.lead < -20 || x.lead > 140), JSON.stringify(B));
  // eye contact

  const E = await p.evaluate(async () => { const out = { up: 0, centre: 0, n: 0 }; const t0 = performance.now(); const say = (t) => new Promise((r) => window.__speakMixed([[t, true]], r)); let on = true;
    const s = (async () => { while (on) { const gz = window.__vcGaze ? window.__vcGaze() : null; if (gz && window.__vc.av.cur) { out.n++; if (gz.y < -0.3) out.up++; if (Math.abs(gz.x) < 0.8 && Math.abs(gz.y) < 0.8) out.centre++; } await new Promise((r) => setTimeout(r, 40)); } })();
    for (let i = 0; i < 3; i++) await say("Esta es otra frase larga para ver a dónde mira el profe mientras te habla con calma."); on = false;
    window.__vc.st.st = "thinking"; window.__vc.st.thinkT = performance.now(); await new Promise((r) => setTimeout(r, 2600)); const th = window.__vcGaze(); window.__vc.st.st = "listening"; return { ...out, th }; });
  rec("Eye contact: while speaking he looks at you most of the time (≥ 55 %) and never up", E.n > 20 && E.centre / E.n >= 0.55 && E.up === 0, JSON.stringify(E));
  rec("…and after a moment of thinking he looks back at you (not up)", Math.abs(E.th.x) < 1 && E.th.y > -0.5, JSON.stringify(E.th));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
