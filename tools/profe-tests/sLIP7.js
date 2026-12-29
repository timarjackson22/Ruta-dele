// v392 — lips from the voice's own loudness (new Android app: TtsBridge sends the audio's loudness every 20 ms), smooth beats and
// pause-contingent listening nods. The simulated phone plays each sentence 150 ms after «start», loud/quiet syllables of 200 ms.
const { open } = require("./h.js");
const INIT = () => {
  const A = window.AndroidTTS, sp = A.speak.bind(A), T = window.__T; A.envelope = () => true; window.__truth = {};
  A.speak = (id, text, lang, rate, pitch, voice) => { sp(id, text, lang, rate, pitch, voice);
    const words = String(text).split(/\s+/).filter(Boolean).length, dur = Math.max(250, (words / T.wps) * 1000 / (rate || 1)), LAT = 150, n = Math.floor((dur - LAT) / 20), v = [];
    for (let i = 0; i < n; i++) v.push(Math.floor(i * 20 / 200) % 2 === 0 ? 82 : 14);
    window.__truth[id] = { v, LAT }; setTimeout(() => window.__atts && __atts.env && __atts.env(String(id).replace(/\D/g, ""), v.join(","), 1), 5); };
};
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 600))); };
  const H = await open({ init: INIT }); const p = H.p; await H.wait(6000);
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(8000);
  const res = await p.evaluate(async () => {
    const S = [], T = window.__T, n0 = T.log.length, t0 = performance.now();
    const say = (t) => new Promise((r) => window.__speakMixed([[t, true]], r));
    let on = true; (async () => { while (on) { S.push([performance.now(), window.__vcMouthH()]); await new Promise((r) => setTimeout(r, 15)); } })();
    for (const t of ["Hoy vamos a practicar muchas frases nuevas juntos, poco a poco y con calma.", "Primero escuchas la frase en inglés y después la dices tú en español.", "Si no sabes una palabra, pregúntame y te la explico con un ejemplo claro.", "Muy bien, empezamos ahora mismo con la primera frase del día."]) await say(t);
    on = false;
    const L = T.log.slice(n0).filter((e) => e.t0 && window.__truth[e.id]);
    const out = []; L.forEach((e, k) => { const tr = window.__truth[e.id], loud = (t) => { const i = Math.floor((t - e.t0 - tr.LAT) / 20); return i >= 0 && i < tr.v.length ? (tr.v[i] > 50 ? 1 : 0) : 0; };
      const W = S.filter(([t]) => t > e.t0 + tr.LAT + 100 && t < e.t1 - 100);
      let best = null; for (let d = -200; d <= 200; d += 10) { let a = 0, n = 0; const mh = W.map(([, h]) => h), mean = mh.reduce((x, y) => x + y, 0) / Math.max(1, mh.length);
        W.forEach(([t, h]) => { a += (h - mean) * (loud(t + d) - 0.5); n++; }); const sc = a / Math.max(1, n); if (!best || sc > best.sc) best = { d, sc }; }
      const loudH = W.filter(([t]) => loud(t + (best ? best.d : 0))).map(([, h]) => h), quietH = W.filter(([t]) => !loud(t + (best ? best.d : 0))).map(([, h]) => h), av = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
      out.push({ k, lead: best && best.d, loud: +av(loudH).toFixed(2), quiet: +av(quietH).toFixed(2) }); });
    const vit = [].concat(window.__vitals()).filter((l) => /loudness/.test(l)).slice(-2).map((l) => l.slice(0, 220));
    return { out, vit, took: Math.round(performance.now() - t0) };
  });
  const later = res.out.slice(1);
  rec("Lips follow the voice's loudness: open on loud syllables, nearly shut on quiet ones (sentences 2–4)", later.length >= 3 && later.every((x) => x.loud > 2.2 && x.quiet < x.loud * 0.45), JSON.stringify(res.out));
  rec("…and in time: the mouth never trails the sound, and leads it by at most 140 ms (ITU-R BT.1359: sound ahead of the picture is noticed at ~45 ms, behind it at ~125 ms)", later.every((x) => x.lead >= -30 && x.lead <= 140), JSON.stringify(res.out));
  rec("Session vitals say each sentence was mouthed by the voice's loudness", res.vit.length >= 1, JSON.stringify(res.vit));
  // listening nods: in the pauses, not on every few words
  const N = await p.evaluate(async () => { const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const V = window.__vc.st; V.st = "listening"; window.__vc.st.nodAt = 0;
    const nods = []; let last = 0; const watch = setInterval(() => { const s = window.__avNod.st(); if (s.at && s.at !== last) { last = s.at; nods.push([Math.round(s.at), s.k]); } }, 20);
    const feed = async (ws, gap) => { for (let i = 1; i <= ws.length; i++) { V.lwN = i - 1; const nw = i; if (nw > (V.lwN || 0)) { V.lwAt = performance.now(); V.nodW = (V.nodW || 0) + 1; V.segW = (V.segW || 0) + 1; } V.lwN = nw; await sleep(gap); } };
    const t0 = performance.now(); V.lwN = 0; V.nodW = 0; V.segW = 0;
    await feed("ayer fui al mercado con mi madre".split(" "), 160); const pause1 = performance.now() - 160; await sleep(1300);
    V.lwN = 0; await feed("y compramos frutas verduras pescado pan queso y flores para la casa de mi abuela".split(" "), 160); const pause2 = performance.now() - 160; await sleep(1400);
    clearInterval(watch); return { nods: nods.map(([t, k]) => [t - Math.round(t0), k]), p1: Math.round(pause1 - t0), p2: Math.round(pause2 - t0) }; });
  const inPause = N.nods.filter(([t]) => (t >= N.p1 + 350 && t <= N.p1 + 1150) || (t >= N.p2 + 350 && t <= N.p2 + 1150));
  rec("Listening: Profe nods in your pauses (after a few words), not while words keep coming every 160 ms", N.nods.length >= 2 && inPause.length >= 2 && N.nods.filter(([t]) => t < N.p1).length === 0 && N.nods.filter(([t]) => t > N.p1 + 1200 && t < N.p2 - 600).length <= 1, JSON.stringify(N));
  rec("…a bigger nod (double or slow) after a longer stretch", /double|slow/.test(JSON.stringify(N.nods.filter(([t]) => t > N.p2))), JSON.stringify(N));
  // beats: smooth, no jump between frames
  const B = await p.evaluate(async () => { const s = []; window.__vcFull60 = 1; /* beats belong to speech, drawn at 60 fps; while listening the step runs at 30 (v409) */ const t0 = performance.now(); window.__vc.av.kick = t0; while (performance.now() - t0 < 600) { s.push([performance.now(), window.__vc.av.ty || 0]); await new Promise((r) => requestAnimationFrame(r)); } let mx = 0; for (let i = 1; i < s.length; i++) mx = Math.max(mx, Math.abs(s[i][1] - s[i - 1][1]) * 16.7 / Math.max(16.7, s[i][0] - s[i - 1][0])); return { mx: +mx.toFixed(2), n: s.length }; });
  rec("A beat on a stressed word is a soft rise and fall (no head jump > 0.8 px per 60-fps frame, whatever the frame rate)", B.mx < 0.8, JSON.stringify(B));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
