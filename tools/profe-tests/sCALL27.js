// v392 — Tab S9 FE call log 9 Dec 09:05–09:11 (build 202612091350 = v391): the try «qué haría con un millones de dólares» was cut to
// «con un millones…»; an answer with 2.9 s lost was graded; 2.8–3.8 s of silence between the sentences of a lesson (each piece was
// asked of the online voice only after the last one ended); «Los pequeños restaurantes…» steered to another word order; «Vamos a
// practicar. Ahora: …».
const { open } = require("./h.js");
// the new app's speakNext (QUEUE_ADD): the engine prepares a queued piece while the one before it plays
const QINIT = () => {
  const T = window.__T, A = window.AndroidTTS, now = () => performance.now();
  A.queues = () => !!window.__QON;
  A.speakNext = (id, text, lang, rate) => setTimeout(() => {
    const e = { id, text, lang, vl: lang, tq: now(), q: 1, ready: now() + T.lat }; T.log.push(e);
    const iv = setInterval(() => { if (e.dropped || e.t1) { clearInterval(iv); return; } if (e.t0) return;
      const before = T.log.slice(0, T.log.indexOf(e)).some((x) => !x.t1 && !x.dropped); if (before || now() < e.ready) return;
      clearInterval(iv); e.t0 = now(); T.cur = e; window.__atts && __atts.ev("start", id);
      const words = String(text).split(/\s+/).filter(Boolean).length, dur = Math.max(250, (words / T.wps) * 1000 / (rate || 1));
      e.tm = setTimeout(() => { e.t1 = now(); T.cur = null; window.__atts && __atts.ev("end", id); }, dur); }, 20);
  }, 0);
};
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open({ init: QINIT }); const p = H.p;
  await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const turn = async (t, ms) => { await listening(); const n = (await H.tts()).length; await H.say(t); await H.wait(ms || 8000); await listening(); return (await H.tts()).slice(n); };
  const txt = (a) => a.map((e) => e.text).join(" | ");
  const GOOD = /(muy bien|bien|correcto|perfecto|eso es|exacto|excelente|genial)/i;

  // the generator: adjectives that can stand before the noun are accepted there too
  const G = await p.evaluate(() => { let hit = null, n = 0; for (let i = 0; i < 400 && !hit; i++) { const it = window.__adGenAgree("a2"); if (/pequeñ/.test(it.ans[0])) { n++; if (it.ans.some((a) => /(^|\s)(pequeños?|pequeñas?)\s+\S+\s+(es|son)\b|Tengo \S+ pequeñ/.test(a) && a !== it.ans[0])) hit = it.ans; } } return { hit, n }; });
  rec("Agreement practice accepts «Los pequeños restaurantes…» as well as «Los restaurantes pequeños…»", !!G.hit, JSON.stringify(G));

  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  // the next piece is queued while the one before plays: no network wait between pieces
  const gaps = async (on) => p.evaluate(async (on) => { window.__QON = on; const T = window.__T; T.lat = 2200; T.wps = 4; const n = T.log.length;
    await new Promise((res) => window.__speakMixed([["Vamos a repasar la concordancia de hoy con calma, palabra por palabra, para que salga bien.", true], ["Articles and adjectives match the noun in gender and in number, every single time.", false, 1], ["Por ejemplo, decimos las casas blancas y los libros nuevos en la mesa.", true]], res));
    const L = T.log.slice(n).filter((e) => e.t0); const g = []; for (let i = 1; i < L.length; i++) g.push(Math.round(L[i].t0 - L[i - 1].t1)); T.lat = 120; T.wps = 5;
    return { g, said: L.map((e) => e.text.slice(0, 12)), n: L.length, dropped: T.log.slice(n).filter((e) => e.dropped).length, q: !!window.__spkQ }; }, on);
  const off = await gaps(false), on = await gaps(true);
  rec("Old path (control): each piece waits for the voice (gaps ≈ 2 s)", off.n === 3 && off.g.every((x) => x > 1500), JSON.stringify(off));
  rec("New app in a call: the next piece is queued while one plays — gaps under 0.4 s, every piece once, in order", on.q && on.n === 3 && on.dropped === 0 && on.g.every((x) => x < 400) && /^Vamos/.test(on.said[0]) && /^Articles/.test(on.said[1]) && /^Por ejemplo/.test(on.said[2]), JSON.stringify(on));

  await turn("quiero practicar traduciendo oraciones", 9000);

  // the last complete try counts, even when its second half was also said first
  await p.evaluate(() => window.__coach.set({ src: "What would you do with a million dollars?", ans: ["¿Qué harías con un millón de dólares?"], tags: ["v:cond"] }));
  let a = await turn("con un millón de dólares qué harías con un millón de dólares");
  const vit = await p.evaluate(() => [].concat(window.__vitals()).filter((l) => /they started again/.test(l)).slice(-1)[0] || "");
  rec("«con un millón de dólares qué harías con un millón de dólares» is graded as the whole try (right), not cut to its last half", GOOD.test(txt(a)) && !/started again/.test(vit.slice(-200)) , txt(a) + " · " + vit);

  // two stretches lost → asked again, even with a wrong word heard
  await p.evaluate(() => window.__coach.set({ src: "My mother wants me to call her every day.", ans: ["Mi madre quiere que la llame todos los días."], tags: ["v:psubj"] }));
  await listening(); let n0 = (await H.tts()).length;
  await p.evaluate(() => { const r = window.__vc.st.rec; r.__cut = 2; r.__cutMs = 2900; });
  await H.say("mi madre me quiere"); await H.wait(8000); await listening();
  a = (await H.tts()).slice(n0);
  rec("An answer of which the phone lost 2 stretches (2.9 s) is asked for again, not graded", /se me ha cortado|frase entera/i.test(txt(a)) && !/Se dice/.test(txt(a)), txt(a));

  // «Vamos a practicar.» is not followed by «Ahora:»
  const L = await p.evaluate(() => { const D = window.__coach.trd(); D.offer = "agree"; D.mk = "agree"; D.miss = { agree: 2 }; return !!D; });
  a = await turn("sí", 9000);
  rec("After a review: «Vamos a practicar.» then the item, without «Ahora:»", L && /Vamos a practicar/.test(txt(a)) && !/practicar\.?\s*\|?\s*Ahora/.test(txt(a)), txt(a));

  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
