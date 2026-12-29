// v460 (S24 call 29 Dec 07:56–08:05): single verb forms are recognised among the forms of the drill's verb, by sound; Profe never asks the same way over and over
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 600))); };
  const H = await open(); const p = H.p; await H.wait(7000); await p.evaluate(() => { window.__hintOff = 0; });
  // the hearings of that call: [verb, tense, person, what the phone and Whisper wrote, what must come out]
  const T = [["poder", "fut", 2, ["Potter", "powder", "Padre Padre Padre"], "right"], ["poder", "fut", 2, ["poner pobre", "poner", "Podere Podere Podre"], "podré"], ["querer", "fut", 3, ["quiere reímos qué debemos", "quiere herimos", "Queremos"], "right"], ["querer", "fut", 3, ["vemos que hemos", "que remos", "Que lluemos"], "right"], ["querer", "fut", 3, ["que Dreamers", "que dreammos", "Que dremos"], "right"], ["querer", "fut", 3, ["terrier Ramos", "terrier remos", "Quereremos"], "right"], ["dar", "pret", 0, ["de", "ve", "D"], "right"], ["dar", "pret", 0, ["vi di"], "right"],
    // real mistakes stay mistakes, other words are not answers
    ["ir", "pret", 5, ["fue"], "fue"], ["poder", "fut", 2, ["podré"], "podré"], ["poder", "fut", 2, ["puede"], "puede"], ["querer", "fut", 3, ["quisimos"], "quisimos"], ["hacer", "pret", 0, ["hizo"], "hizo"], ["tener", "fut", 0, ["tengo"], "tengo"], ["ir", "pret", 5, ["gracias"], ""], ["comer", "pret", 0, ["casa"], ""], ["decir", "pret", 0, ["mesa"], ""]];
  const A = await p.evaluate((T) => T.map(([v, t, i, h, w]) => { const c = window.__drClosed(v, t, i, h) || {}; const g = c.right ? "right" : c.form || ""; return [v + " ← " + h[0], g, w]; }), T);
  rec("the forms of that call are recognised; real mistakes and other words are not excused (" + T.length + ")", A.every((x) => x[1] === x[2]), JSON.stringify(A.filter((x) => x[1] !== x[2])));
  const N = await p.evaluate(() => { const W = "casa perro mesa libro agua ventana camino verde ayer mañana bueno gracias hola amigo trabajo comida puerta calle noche siempre nunca también escuela hermano hijo padre madre dinero tiempo mundo ciudad playa música".split(" "); let n = 0, r = 0; ["poder", "querer", "saber", "dar", "hacer", "tener", "venir", "decir", "ir", "ser", "hablar", "comer", "vivir", "salir"].forEach((v) => ["pres", "pret", "fut", "impf"].forEach((t) => [0, 2, 3, 5].forEach((i) => W.forEach((w) => { n++; if ((window.__drClosed(v, t, i, [w]) || {}).right) r++; })))); return [n, r]; });
  rec("everyday words are almost never taken for the answer (" + N[1] + " of " + N[0] + ")", N[1] / N[0] < 0.006, N);
  // Whisper: never one unsure word out of nothing; one clear phone word beats an unsure Whisper
  const W = await p.evaluate(() => { window.__sttLast = { heard: "de", conf: 0.83, at: Date.now(), alts: ["de"] }; return [window.__whKeep("¡Genial!", "de", "", 0.49), window.__whKeep("Mi hermano vive en Chitré.", "mi hermano b be en teacher", "", 0.8)]; });
  rec("«de» heard clearly is not replaced by an unsure «¡Genial!»", !!W[0] && !W[1], JSON.stringify(W));
  // the call
  await p.evaluate(() => { window.__tsSet("lnameOwner", "Timar"); document.querySelector('[data-act="vc-open"]').click(); }); const lis = () => p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 40000 }); await lis(); await H.wait(1700);
  const turn = async (t) => { await p.evaluate(() => { window.__T.log.length = 0; }); await H.say(t); await H.wait(1800); await lis(); const s = await p.evaluate(() => window.__T.log.map((x) => x.text).join(" ")); await H.wait(1700); return s; };
  await turn("quiero practicar poder en el futuro"); const set = (i) => p.evaluate((i) => { const D = window.__drill(); D.q.ans = ["podré", "podrás", "podrá", "podremos", "", "podrán"][i]; D.q.k = "fut"; D.q.tries = 0; D.q.nh = 0; D.q.clue = 0; D.q.p = [["yo", 0, "yo"], ["tú", 1, "tú"], ["él", 2, "él, ella o usted"], ["nosotros", 3, "nosotros"], 0, ["ellos", 5, "ellos o ustedes"]][i]; D.qs = "Futuro de «poder». " + D.q.p[2] + "…"; D.chk = 0; return D.v; }, i);
  const v = await set(2); rec("the drill is on", v === "poder", v);
  const w = await p.evaluate(() => window.__drWords()); rec("Whisper is told every form of the verb, not only the right one", /podré/.test(w) && /podrás/.test(w) && /podrán/.test(w), w);
  rec("one word in a drill: at most 2.6 s of silence", await p.evaluate(() => { window.__eotFast = 0; const x = window.__endWait("pobre"); window.__eotFast = 1; return x <= 2600; }));
  let s = await turn("poudre"); rec("«poudre» → what he heard is said, never «no te he oído» in a loop", /podré|podrá/.test(s), s);
  await set(2); s = await turn("no sé"); rec("«no sé» → a start, not the same question again", /empieza con «?pod/.test(s), s); s = await turn("no sé"); rec("«no sé» again → the answer", /podrá/.test(s) && /claro/.test(s), s); await turn("sí");
  await set(2); s = await turn("mesa"); rec("not understood: say it with the person", /con la persona delante/.test(s), s); s = await turn("mesa"); const s3 = await turn("mesa"); rec("the third time he gives the form and goes on", /La forma es.*podrá/.test(s3) && /Seguimos/.test(s3), s + " ## " + s3);
  // the daily AI requests are kept for the conversation
  const q = await p.evaluate(async () => { window.__cx.stop(); return typeof window.__fxQuick; }); rec("hooks", q === "function");
  rec("no page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); process.exit(R.every(Boolean) ? 0 : 1);
})();
