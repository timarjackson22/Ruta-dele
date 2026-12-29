// v384 — the Tab S9 FE log of 2026-12-08 21:29–21:34 on the Android app: the sound signal (AndroidTTS.speaking) comes on 0.5–1.1 s BEFORE
// «start» even on the first sentence of a call (the mouth began 1,140 ms early on the greeting). With AndroidTTS present the mouth
// must wait for «start»; and on a voice that never sends «start» it must still begin within ~1.6 s of the sound.
const { chromium, devices } = require("playwright");
const URL = process.env.URL || "http://localhost:8766/";
const SENTS = ["¡Muy bien! También se puede decir: Esta es la ciudad donde nací.", "Casi. Pista: empieza con «A lo mejor». Otra vez:", "Se dice: No creo que sea verdad. Ahora dilo tú.", "¡Eso es! Ahora sí. Ahora: Traduce al español:"];
const INIT = () => {
  const words = (t) => { const o = []; const re = /[\p{L}\d'’]+/gu; let m; while ((m = re.exec(t))) o.push(m.index); return o; };
  let A = 0, Z = 0;
  let Q = 0; window.AndroidTTS = { speaking: () => window.__natSpeaking(), speakNext: () => 1 }; window.__natSpeaking = () => { const n = performance.now(); return (n >= Q && Q > 0) || (n >= A && n < Z); };
  const ss = { speaking: false, pending: false, _t: [], getVoices: () => [{ name: "es-us-x-sfb-network", lang: "es-US", localService: false, voiceURI: "g", default: true }],
    cancel() { ss._t.forEach(clearTimeout); ss._t = []; const u = ss._u; ss._u = null; ss.speaking = false; A = Z = 0; if (u) u.onerror && u.onerror({ error: "interrupted" }); },
    pause() {}, resume() {}, addEventListener() {}, removeEventListener() {},
    speak(u) { const go = () => { ss._u = u; ss.speaking = true; const mpc = 77, t = String(u.text || ""), ws = words(t), dur = t.length * mpc, a0 = window.__noStart ? 300 : 1150; Q = performance.now() + 50; A = performance.now() + a0; Z = A + dur; window.__lipLog.push({ start: A, end: Z, text: t });
        if (!window.__noStart) ss._t.push(setTimeout(() => { u.onstart && u.onstart({}); }, a0)); // «start» comes with the audio; the sound signal was on from the queue
        ws.forEach((ci) => ss._t.push(setTimeout(() => { u.onboundary && u.onboundary({ name: "word", charIndex: ci }); }, a0 + 30 + ci * 35)));
        ss._t.push(setTimeout(() => { ss.speaking = false; ss._u = null; A = Z = Q = 0; u.onend && u.onend({}); ss._q.length ? ss._q.shift()() : 0; }, a0 + dur)); };
      ss._q = ss._q || []; if (ss.speaking) ss._q.push(go); else go(); } };
  Object.defineProperty(window, "speechSynthesis", { value: ss, configurable: true }); window.__lipLog = [];
  window.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = "es-US"; this.rate = 1; this.pitch = 1; this.volume = 1; };
  window.SpeechRecognition = window.webkitSpeechRecognition = function () { this.start = () => {}; this.stop = () => { this.onend && this.onend(); }; this.abort = this.stop; };
};
(async () => {
  const b = await chromium.launch(); const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + (i || ""))); };
  const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" }); await c.addInitScript(INIT); const p = await c.newPage();
  await p.goto(URL + "#a1-u1"); await p.waitForTimeout(1500); await p.evaluate(() => window.__vc.open()); await p.waitForTimeout(3500); /* v258: calls open with a ~1.6 s «Calling…» ring before the greeting */
  const res = await p.evaluate(async (SENTS) => {
    const sleep = (ms) => new Promise((x) => setTimeout(x, ms)); speechSynthesis.cancel(); await sleep(300); window.__lipLog = [];
    SENTS.forEach((s, i) => { const u = new SpeechSynthesisUtterance(s); if (i) u.__q = 1; /* v465: queued as the app does it (speakNext); a plain speak() replaces the sentence before it on Android (v410) */ speechSynthesis.speak(u); });
    const S = []; const t0 = performance.now(), total = SENTS.reduce((n, s) => n + s.length * 77 + 1150, 0) + 2500;
    while (performance.now() - t0 < total) { S.push([performance.now(), window.__vcMouthH()]); await sleep(30); }
    return window.__lipLog.map((L) => { const d = L.end - L.start, win = (a, z) => { let n = 0, mv = 0; for (let w = L.start + d * a; w < L.start + d * z - 200; w += 200) { const hs = S.filter(([t]) => t >= w && t < w + 200).map(([, h]) => h); if (hs.length < 2) continue; n++; if (Math.max(...hs) - Math.min(...hs) > 0.8) mv++; } return n ? +(mv / n).toFixed(2) : 1; };
      const k = window.__lipLog.indexOf(L), prevEnd = k > 0 ? window.__lipLog[k - 1].end : 0, from = Math.max(prevEnd + 250, L.start - 700);
      const pre = S.filter(([t, h]) => t >= from && t < L.start - 120 && h > 1.2).length; /* before this voice, after the last one closed */
      return { text: L.text.slice(0, 30), secs: +(d / 1000).toFixed(1), first: win(0, 0.5), second: win(0.5, 1), pre }; });
  }, SENTS);
  res.forEach((r, i) => rec("Sentence " + (i + 1) + " («" + r.text + "…»): the mouth stays shut until the voice starts, then moves through both halves (" + r.first + " / " + r.second + ")", r.pre === 0 && r.first >= 0.5 && r.second >= 0.5, JSON.stringify(r)));
  const ns = await p.evaluate(async (s) => { const sleep = (ms) => new Promise((x) => setTimeout(x, ms)); speechSynthesis.cancel(); await sleep(400); window.__noStart = 1; window.__lipLog = []; speechSynthesis.speak(new SpeechSynthesisUtterance(s)); const S = []; const t0 = performance.now(); while (performance.now() - t0 < 5000) { S.push([performance.now(), window.__vcMouthH()]); await sleep(30); } const L = window.__lipLog[0]; const first = S.find(([t, h]) => h > 1.2 && t >= L.start - 300); return { lag: first ? Math.round(first[0] - L.start) : null }; }, SENTS[0]);
  rec("A voice that never sends «start»: the mouth still begins within ~3 s of the sound — v390: a voice that sent «start» for every sentence so far gets 3 s for it, once (lag " + ns.lag + " ms after the audio)", ns.lag != null && ns.lag < 3300, JSON.stringify(ns));
  await b.close(); const bad = R.filter((x) => !x).length; console.log(bad ? bad + " FAILED of " + R.length : "ALL " + R.length + " PASS"); process.exit(bad ? 1 : 0);
})();
