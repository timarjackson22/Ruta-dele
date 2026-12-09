// v394 — S24 call 9 Dec 17:58–18:15: «mouth moves rapid and contorted at times, not aligned with the words». The simulated phone
// sends a loudness envelope whose peaks are the sentence's syllables (one per vowel group) with consonant bursts in between, and
// plays it 150 ms after «start». Checks: the mouth's shape on each syllable is that syllable's vowel (taken from the sound, so it
// holds even when the voice is much faster or slower than the text estimate), and the jaw never twitches on the bursts.
const { open } = require("./h.js");
const INIT = () => {
  const A = window.AndroidTTS, sp = A.speak.bind(A), T = window.__T; A.envelope = () => true; window.__truth = {};
  A.speak = (id, text, lang, rate, pitch, voice) => { sp(id, text, lang, rate, pitch, voice);
    const words = String(text).split(/\s+/).filter(Boolean).length, dur = Math.max(250, (words / T.wps) * 1000 / (rate || 1)), LAT = 150;
    const nuc = window.__avEnv ? window.__avEnv.nuc(text, false) : [], SY = Math.max(40, Math.floor((dur - LAT - 60) / Math.max(1, nuc.length) / 20) * 20), v = [], at = [];
    nuc.forEach((n, k) => { const base = v.length; at.push(base + Math.round(SY / 40)); for (let i = 0; i < SY / 20; i++) { const x = Math.sin(Math.PI * i / (SY / 20)); v.push(Math.round(14 + 70 * x + (i % 2 ? 9 : -9))); } });
    while (v.length * 20 < dur - LAT - 60) v.push(6); // as on Android: «end» ~60 ms after the audio
    window.__truth[id] = { v, LAT, at, nuc: nuc.map((n) => n.v) }; setTimeout(() => window.__atts && __atts.env && __atts.env(String(id).replace(/\D/g, ""), v.join(","), 1), 5); };
};
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open({ init: INIT }); const p = H.p; await H.wait(6000);
  const NU = await p.evaluate(() => window.__avEnv.nuc("Muy bien, ¿qué quieres comer hoy?", false).map((n) => n.v + (n.c ? "|" + n.c : "")).join(" "));
  rec("Syllables of a sentence (diphthongs as one): «Muy bien, ¿qué quieres comer hoy?»", NU === "i|mbp e e e e o|mbp e o", NU);
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(8000);
  for (const SY of [3.2, 1.8]) {
    const res = await p.evaluate(async (SY) => { window.__T.wps = SY; const T = window.__T, n0 = T.log.length, S = [];
      const say = (t) => new Promise((r) => window.__speakMixed([[t, true]], r));
      let on = true; (async () => { while (on) { S.push([performance.now(), window.__vc.av.vk, window.__vcMouthH()]); await new Promise((r) => requestAnimationFrame(r)); } })();
      for (const t of ["Hoy vamos a practicar muchas frases nuevas juntos.", "Primero escuchas la frase y después la dices tú.", "Muy bien, ahora mismo empezamos con la primera."]) await say(t);
      on = false; const L = T.log.slice(n0).filter((e) => e.t0 && window.__truth[e.id]);
      let hit = 0, tot = 0, mx = 0; const miss = [];
      L.forEach((e) => { const tr = window.__truth[e.id]; tr.at.forEach((fi, k) => { const t = e.t0 + tr.LAT + fi * 20; const s = S.find(([x]) => x >= t); if (!s) return; tot++; if (s[1] === tr.nuc[k]) hit++; else if (miss.length < 8) miss.push(tr.nuc[k] + "→" + s[1]); }); });
      // flutter = the jaw changing direction more than once per half syllable (hysteresis 0.25 mouth units)
      let rev = 0, dir = 0, ext = S.length ? S[0][2] : 0; for (const [, , h] of S) { if (dir >= 0 && h < ext - 0.25) { if (dir > 0) rev++; dir = -1; ext = h; } else if (dir <= 0 && h > ext + 0.25) { if (dir < 0) rev++; dir = 1; ext = h; } else if ((dir > 0 && h > ext) || (dir < 0 && h < ext)) ext = h; }
      const syl = L.reduce((a, e) => a + window.__truth[e.id].at.length, 0);
      return { hit, tot, miss, rev, syl, per: +(rev / Math.max(1, syl)).toFixed(2) }; }, SY);
    rec(`Shape on each heard syllable is its own vowel (${SY} words a second): ≥ 80 %`, res.tot >= 20 && res.hit / res.tot >= 0.8, JSON.stringify(res));
    rec(`…and the jaw opens and closes once per syllable, no flutter on the consonant bursts (≤ 2.4 turns per syllable)`, res.per <= 2.4, JSON.stringify(res));
  }
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
