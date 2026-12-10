// v390 — S24 call logs 9 Dec 07:07–07:17 (build 202612091156 = v389): «Llevas cuatro de tres bien»; a new call resumed the old
// exercise; «tú dices» wrong for «You tell the truth» (wanted ustedes, never said); «los artículos te está costando» after a
// preposition slip; the ser/estar review practised unrelated sentences; «juegas» said seven times before an answer; «Revisa judas».
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open(); const p = H.p;
  await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const turn = async (t, ms) => { await listening(); const n = (await H.tts()).length; await H.say(t); await H.wait(ms || 8000); await listening(); return (await H.tts()).slice(n); };
  const txt = (a) => a.map((e) => e.text).join(" | ");
  const GOOD = /(muy bien|bien|correcto|perfecto|eso es|exacto|excelente|genial)/i;

  // --- pure checks
  const U = await p.evaluate(() => { const C = window.__coach, o = {};
    const chk = (said, it) => window.__ad.checkEs ? window.__ad.checkEs(said, it) : null;
    o.se = []; const seen = []; for (let i = 0; i < 12; i++) { const it = window.__adGenSerEstar(seen); seen.push(it.id); o.se.push(it.src + " → " + it.ans[0]); }
    o.seOk = o.se.every((x) => /(^|[\s¿])(soy|eres|es|somos|son|estoy|estás|está|estamos|están)(?=[\s.?])/i.test(x.split(" → ")[1])) && new Set(o.se).size === 12;
    return o; });
  rec("Ser/estar practice: 12 different sentences, each built on ser or estar", U.seOk, JSON.stringify(U.se.slice(0, 5)));

  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  await turn("quiero practicar traduciendo oraciones", 9000);

  // «You tell the truth every day. (ustedes, plural)» says which «you»
  await p.evaluate(() => window.__coach.set({ src: "You tell the truth every day. (ustedes, plural)", ans: ["Ustedes dicen la verdad todos los días."], tags: ["v:pres"] }));
  let a = await turn("repite");
  rec("An item for «ustedes» says so («Usa «ustedes».»)", /Usa «?ustedes/i.test(txt(a)) && /You tell the truth every day/.test(txt(a)), txt(a));

  // one-word answer: short wait, repeats collapsed, clue never quotes the mishearing
  await p.evaluate(() => { window.__eotFast = 0; window.__coach.set({ src: "you play (jugar)", ans: ["juegas"], form: "juegas", verb: "jugar", tags: ["v:pres"] }); });
  const w = await p.evaluate(() => [window.__endWait("juegas"), window.__endWait("jue")]);
  rec("A complete one-word answer ends the turn after ≤ 2 s (was 5 s)", w[0] <= 2000, JSON.stringify(w));
  await p.evaluate(() => { window.__eotFast = 1; });
  a = await turn("Judas");
  rec("A misheard one-word answer gets «Empieza con «jue…»», never «Revisa judas»", /Empieza con «?jue/i.test(txt(a)) && !/Revisa «?judas/i.test(txt(a)), txt(a));
  await p.evaluate(() => window.__coach.set({ src: "you play (jugar)", ans: ["juegas"], form: "juegas", verb: "jugar", tags: ["v:pres"] }));
  a = await turn("juegas juegas juegas juegas");
  rec("«juegas juegas juegas juegas» is one right answer", GOOD.test(txt(a)), txt(a));

  // «para mantenerme saludable» = «para estar en forma»
  await p.evaluate(() => window.__coach.set({ src: "I exercise to stay fit.", ans: ["Hago ejercicio para estar en forma."], tags: ["v:pres", "g:serestar"] }));
  a = await turn("hago ejercicio para mantenerme saludable");
  rec("«para mantenerme saludable» is accepted for «to stay fit»", GOOD.test(txt(a)), txt(a));

  // a vocabulary slip on a ser/estar-tagged item is not blamed on ser/estar; a preposition slip is not «los artículos»
  const T = await p.evaluate(() => { const C = window.__coach, ck = window.__ad.checkEs;
    const it1 = { src: "I exercise to stay fit.", ans: ["Hago ejercicio para estar en forma."], tags: ["v:pres", "g:serestar"] }, it2 = { src: "I buy bread at the bakery.", ans: ["Compro pan en la panadería."], tags: ["v:pres"] };
    return [C.topicOf(ck("hago ejercicio para quedo saludable", it1), it1), C.topicOf(ck("compro pan de una panadería", it2), it2), C.topicOf(ck("soy en casa", { src: "I am at home.", ans: ["Estoy en casa."], tags: [] }), { src: "I am at home.", ans: ["Estoy en casa."], tags: [] })]; }).catch((e) => ["ERR " + e.message]);
  rec("Coach: «para quedo saludable» is not «ser y estar»; «de una panadería» is not «los artículos»; «soy en casa» is ser/estar", T[0] !== "serestar" && T[1] !== "article" && T[2] === "serestar", JSON.stringify(T));

  // «Llevas n de 3»: never more than 3, and the count restarts
  const F = await p.evaluate(() => { const C = window.__coach, D = C.trd(); D.focus = "pres"; D.fn = 3; D.fok = 6; D.fq = 0; const s1 = C.round ? C.round(D) : null; return { s1, fok: D.fok }; });
  rec("«Llevas n de 3 bien» is capped at 3 and starts again each round", F.s1 == null ? false : /Llevas 3 de 3/.test(F.s1) && F.fok === 0, JSON.stringify(F));

  // offer wording
  const O = await p.evaluate(() => { const C = window.__coach, D = C.trd(); D.offer = null; D.lastOffer = 0; D.n = 9; D.declined = []; D.taught = []; D.focus = null; D.mk = "article"; D.miss = { article: 2 }; const a = C.offer ? C.offer(D, true) : null; D.offer = null; D.lastOffer = 0; const b = C.offer ? C.offer(D, false) : "x"; D.offer = null; return [a, b]; });
  rec("Offer: «los artículos te están costando»; none after a right answer", O[0] && /los artículos te están costando/.test(O[0]) && O[1] == null, JSON.stringify(O));

  // end the call, start again: fresh
  await p.evaluate(() => window.__coach.set({ src: "you go (ir)", ans: ["vas"], form: "vas", verb: "ir", tags: ["v:pres"] }));
  await p.evaluate(() => window.__vc.end()); await H.wait(2500);
  await p.evaluate(() => { const b = document.querySelector('[data-act="vc-rclose"]'); if (b) b.click(); });
  let n = (await H.tts()).length;
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(8000); await listening();
  let g = txt((await H.tts()).slice(n));
  rec("A new call after an ended one greets fresh (no «Seguimos donde lo dejamos», no old item)", g.trim().length > 5 && !/Seguimos donde|Traduce/i.test(g), g);

  // a restart mid-exercise (the chat still holds the exercise): the next call is fresh too
  await turn("quiero practicar traduciendo oraciones", 9000);
  const rs = await p.evaluate(() => { const r = window.__resumeSession(); return { r: r || null, left: !!(window.__coach.trd()) }; });
  g = JSON.stringify(rs);
  rec("A call never resumes an exercise the chat still holds (restart mid-call)", rs.r === null && !rs.left, g);

  // hidden for longer than the limit → the call is ended
  await p.evaluate(() => { window.__vcBgMax = 1200; Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
  await H.wait(2500);
  const on = await p.evaluate(() => !!window.__vcOn);
  rec("A call left in the background past the limit is ended", !on, String(on));

  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
