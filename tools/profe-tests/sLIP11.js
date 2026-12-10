// v397 — the jaw follows the vowel actually heard. Data: four Spanish sentences synthesized with espeak-ng and analysed by the app's
// own Java (SpecFrame.java via /tmp/jv Dump, tools/profe-tests/data/spec_es.json: loudness + F1/F2/hiss per 20 ms). The simulated phone
// plays each with the measured length and sends the frames like the new app. Truth for each frame = its F1 against the voice's range.
const { open } = require("./h.js"); const fs = require("fs");
const DATA = JSON.parse(fs.readFileSync(__dirname + "/data/spec_es.json", "utf8"));
const INIT = (D) => {
  const A = window.AndroidTTS, sp = A.speak.bind(A), T = window.__T; A.envelope = () => true; A.spectrum = () => true; window.__truth = {}; window.__D = D;
  A.speak = (id, text, lang, rate, pitch, voice) => { const d = D.find((x) => x.text === text); if (d) { const n = d.env.split(",").length, words = String(text).split(/\s+/).filter(Boolean).length; T.wps0 = T.wps0 || T.wps; T.wps = words * 1000 / ((n * 20 + 60) * (rate || 1)); setTimeout(() => { T.wps = T.wps0; }, T.lat + 30); }
    sp(id, text, lang, rate, pitch, voice); if (!d) return; const nid = String(id).replace(/\D/g, ""); window.__truth[id] = d;
    setTimeout(() => window.__atts && __atts.env && __atts.env(nid, d.env, 1, window.__noSpec ? undefined : d.spec), 5);
    const iv = setInterval(() => { const e = T.log.find((x) => x.id === id); if (e && e.t0) { clearInterval(iv); setTimeout(() => window.__atts && __atts.onset && __atts.onset(nid, 30), 40); } }, 5); };
};
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open({ init: { content: "(" + INIT.toString() + ")(" + JSON.stringify(DATA) + ")" } }); const p = H.p; await H.wait(6000);
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(8000);
  const run = () => p.evaluate(async () => {
    const T = window.__T, n0 = T.log.length, S = []; const say = (t) => new Promise((r) => window.__speakMixed([[t, true]], r)); let on = true;
    (async () => { while (on) { S.push([performance.now(), window.__vcMouthH()]); await new Promise((r) => setTimeout(r, 15)); } })();
    for (let rep = 0; rep < 2; rep++) for (const d of window.__D) await say(d.text); on = false;
    const L = T.log.slice(n0).filter((e) => e.t0 && window.__truth[e.id]).slice(4); // the 2nd pass: the voice's range is learned
    const mean = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length), med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] || 0;
    const at = (lead) => { const xs = [], ys = [], hiss = [], vow = [];
      L.forEach((e) => { const d = window.__truth[e.id], E = d.env.split(",").map(Number), P = d.spec.split(",").map((s) => s.split(".").map(Number));
        const f1 = P.filter((f) => f[0] > 0).map((f) => f[0]).sort((a, b) => a - b), lo = f1[Math.floor(f1.length * 0.1)], hi = f1[Math.floor(f1.length * 0.9)];
        S.filter(([t]) => t > e.t0 + 60 && t < e.t1 - 80).forEach(([t, h]) => { const i = Math.floor((t + lead - e.t0 - 30) / 20); const f = P[i]; if (!f || E[i] < 45) return;
          if (f[0] > 0) { xs.push(Math.max(0, Math.min(1, (f[0] - lo) / Math.max(80, hi - lo)))); ys.push(h); vow.push(h); } else if (f[2] >= 30 && P[i - 1] && !P[i - 1][0] && P[i + 1] && !P[i + 1][0]) hiss.push(h); }); });
      const mx = mean(xs), my = mean(ys); let sxy = 0, sxx = 0, syy = 0; xs.forEach((x, k) => { sxy += (x - mx) * (ys[k] - my); sxx += (x - mx) ** 2; syy += (ys[k] - my) ** 2; });
      return { lead, r: +(sxy / Math.sqrt(sxx * syy || 1)).toFixed(2), n: xs.length, hiss: +med(hiss).toFixed(2), vow: +med(vow).toFixed(2), nh: hiss.length }; };
    let best = null; for (let ld = -100; ld <= 200; ld += 20) { const r = at(ld); if (!best || r.r > best.r) best = r; } return best;
  });
  const W = await run();
  await p.evaluate(() => { window.__noSpec = 1; window.__vc.av.spS = {}; });
  const O = await run();
  console.log("measured " + JSON.stringify({ with: W, without: O }));
  rec("With the vowels heard, the jaw's height follows the open/close vowel actually sounding (correlation with F1 ≥ 0.4, the mouth 0–140 ms ahead of the sound)", W.r >= 0.4 && W.n > 40 && W.lead >= 0 && W.lead <= 140, JSON.stringify(W));
  rec("…clearly better than the letters alone (v396) on the same audio", W.r >= O.r + 0.12, JSON.stringify({ with: W, without: O }));
  rec("A hiss («s», «f», «j») keeps the teeth almost together: the mouth ≤ 0.75× its usual vowel opening, and far less open than with the letters alone", W.nh > 3 && W.hiss <= W.vow * 0.75 && W.hiss / W.vow <= 0.85 * (O.hiss / O.vow), JSON.stringify({ with: W, without: O }));
  const vit = await p.evaluate(() => (window.__vlogText ? window.__vlogText() : JSON.stringify(localStorage.getItem("ruta-vitals") || "")).slice(-4000));
  rec("Session vitals report «vowels heard n%» for each sentence", /vowels heard \d+%/.test(vit), vit.slice(-300));
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
