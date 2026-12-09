// v388 — «lips should sync no matter the speed» (S24 call 9 Dec). A mock voice like the S24's Google voice: word events ~2.2×
// early (ignored by the call), real pauses at commas and full stops, speed set by the rate. After three warm-up sentences at the
// same speed, a long multi-sentence explanation (like #41, 269 chars) is played; every 40 ms the word the mouth is on
// (window.__vcLipAt) is compared with the word the voice is really saying. Pass: ≥ 85 % of samples within one word, and the
// mouth is never more than two words behind in the last quarter.
const { chromium, devices } = require("playwright");
const URL = process.env.URL || "http://localhost:8766/";
const WARM = ["¡Muy bien! También se puede decir: Tengo una playa grande.", "Casi. Pista: empieza con «Los hoteles». Otra vez:", "Se dice: Los perros blancos son pequeños. Ahora dilo tú."];
const LONG = "Vamos a repasar ser y estar. Ser dice qué es algo: su origen, su profesión, cómo es siempre. Estar dice dónde está algo y cómo está ahora. Por ejemplo: «La sopa es de tomate», «la sopa está fría». Fíjate en el adjetivo, porque cambia con el verbo. Ahora practicamos un poco.";
const INIT = () => {
  const words = (t) => { const o = []; const re = /[\p{L}\d'’]+/gu; let m; while ((m = re.exec(t))) o.push([m.index, m[0].length]); return o; };
  const ss = { speaking: false, pending: false, _t: [], _q: [], getVoices: () => [{ name: "es-us-x-esf-network", lang: "es-US", localService: false, voiceURI: "g", default: true }],
    cancel() { ss._t.forEach(clearTimeout); ss._t = []; ss._q = []; const u = ss._u; ss._u = null; ss.speaking = false; if (u) u.onerror && u.onerror({ error: "interrupted" }); },
    pause() {}, resume() {}, addEventListener() {}, removeEventListener() {},
    speak(u) { const go = () => { ss._u = u; ss.speaking = true; const r = u.rate || 1, t = String(u.text || ""), ws = words(t), L = 72 / r, a0 = 480;
        const sched = []; let at = 0; ws.forEach(([i, n], j) => { sched.push(at); at += n * L; const nx = ws[j + 1]; if (nx) { const gap = t.slice(i + n, nx[0]); at += Math.max(1, gap.length) * L + (/[.!?…]/.test(gap) ? 260 / r : /[,;:]/.test(gap) ? 110 / r : 0); } });
        const A = performance.now() + a0; window.__lipLog.push({ A, sched, end: A + at, text: t });
        ss._t.push(setTimeout(() => { u.onstart && u.onstart({}); }, a0));
        ws.forEach(([ci]) => ss._t.push(setTimeout(() => { u.onboundary && u.onboundary({ name: "word", charIndex: ci }); }, a0 + 20 + ci * 33)));
        ss._t.push(setTimeout(() => { ss.speaking = false; ss._u = null; u.onend && u.onend({}); ss._q.length ? ss._q.shift()() : 0; }, a0 + at)); };
      if (ss.speaking) ss._q.push(go); else go(); } };
  Object.defineProperty(window, "speechSynthesis", { value: ss, configurable: true }); window.__lipLog = [];
  window.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = "es-US"; this.rate = 1; this.pitch = 1; this.volume = 1; };
  window.SpeechRecognition = window.webkitSpeechRecognition = function () { this.start = () => {}; this.stop = () => { this.onend && this.onend(); }; this.abort = this.stop; };
};
(async () => {
  const b = await chromium.launch(); const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + (i || ""))); };
  for (const rate of (process.env.RATES || "0.75,0.92,1").split(",").map(Number)) {
    const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" }); await c.addInitScript(INIT); const p = await c.newPage();
    await p.goto(URL + "#a1-u1"); await p.waitForTimeout(1500); await p.evaluate(() => window.__vc.open()); await p.waitForTimeout(3500);
    const res = await p.evaluate(async ([WARM, LONG, rate]) => {
      const sleep = (ms) => new Promise((x) => setTimeout(x, ms)); speechSynthesis.cancel(); await sleep(400); window.__lipLog = [];
      const say = (t) => new Promise((res) => { const u = new SpeechSynthesisUtterance(t); u.rate = rate; u.onend = res; u.onerror = res; speechSynthesis.speak(u); });
      for (const w of WARM) { await say(w); await sleep(250); }
      const S = []; let on = true, realSeen = 0; const done = say(LONG).then(() => { on = false; });
      while (on) { const a = window.__vcLipAt && window.__vcLipAt(); S.push([performance.now(), a && a.text === LONG ? a.wi : -1]); if (a && a.text === LONG) realSeen = a.real; await sleep(40); }
      await done; const L = window.__lipLog[window.__lipLog.length - 1];
      const trueAt = (t) => { const x = t - L.A; if (x < 0) return -1; let j = 0; while (j < L.sched.length - 1 && L.sched[j + 1] <= x) j++; return j; };
      const sm = S.filter(([t, wi]) => t > L.A + 250 && t < L.end - 150 && wi >= 0).map(([t, wi]) => [t, wi, trueAt(t)]);
      const near = sm.filter(([, a, b]) => Math.abs(a - b) <= 1).length, q4 = sm.filter(([t]) => t > L.A + (L.end - L.A) * 0.75), lag4 = q4.length ? Math.max(...q4.map(([, a, b]) => b - a)) : 99;
      const err = sm.length ? +(sm.reduce((n, [, a, b]) => n + (a - b), 0) / sm.length).toFixed(2) : 0;
      const dts = []; for (let k = 1; k < L.sched.length; k++) { const f = S.find(([t, wi]) => wi >= k); if (f) dts.push(f[0] - (L.A + L.sched[k])); } dts.sort((x, y) => x - y); const med = dts.length ? Math.round(dts[dts.length >> 1]) : 0;
      const uu = (() => { const t = LONG, ws = []; const re = /[\p{L}\d'’]+/gu; let m; while ((m = re.exec(t))) ws.push({ i: m.index, len: m[0].length }); let tot = 0; ws.forEach((wd, j) => { const nx = ws[j + 1], gap = nx ? t.slice(wd.i + wd.len, nx.i) : ""; tot += wd.len + (nx ? Math.max(1, gap.length) + (/[.!?…]/.test(gap) ? 4 : /[,;:]/.test(gap) ? 1.5 : 0) : 0); }); return tot; })();
      return { realSeen: +realSeen.toFixed(1), truePer: +((L.end - L.A) / uu).toFixed(1), med, n: sm.length, near: sm.length ? +(near / sm.length).toFixed(2) : 0, lag4, err, secs: +((L.end - L.A) / 1000).toFixed(1) };
    }, [WARM, LONG, rate]);
    rec("Speed " + rate + " (" + res.secs + " s explanation): the mouth is on the spoken word (±1) in " + Math.round(res.near * 100) + " % of " + res.n + " samples, mean offset " + res.err + " words, worst lag at the end " + res.lag4 + ", median word change " + res.med + " ms vs the voice",
      res.n > 50 && res.near >= 0.85 && res.lag4 <= 2 && Math.abs(res.med) <= 160, JSON.stringify(res));
    await c.close();
  }
  await b.close(); const bad = R.filter((x) => !x).length; console.log(bad ? bad + " FAILED of " + R.length : "ALL " + R.length + " PASS"); process.exit(bad ? 1 : 0);
})();
