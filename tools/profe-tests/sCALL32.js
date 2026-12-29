// v399 — Tab S9 FE call 10 Dec 08:18–08:33 (build 202612100611): leaving the call, «Goodbye», clear words at low confidence,
// verbs with attached pronouns, repeated tries of one word, practice keywords, the present perfect named, no «another way» repeat.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open(); const p = H.p;
  await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => { window.__explEs = 0; window.__store().region = "latam"; });
  const L = await p.evaluate(() => { const f = window.__vcLeave; return {
    yes: ["Goodbye", "bye bye", "adiós", "ok gracias adiós", "I want to go", "I have to go now", "I want to leave this call", "I want to live this called", "I want to live this Cold", "I want to live disco", "I don't want to Stay in this Go", "quiero terminar la llamada", "tengo que irme", "me voy ya", "I want to live this Cold I want to live this called I want to live this call"].filter((x) => !f(x)),
    no: ["I want to go to Mexico", "I live in Panama", "me voy a la playa mañana", "quiero ir a la tienda", "bye is a word in English", "I want to live in Spain", "hasta luego is a goodbye", "the call of the wild is a book I read"].filter((x) => f(x)) }; });
  rec("Leaving: goodbyes and «leave this call» (as the phone spells it) are recognised", !L.yes.length, JSON.stringify(L.yes));
  rec("…ordinary sentences with «go», «live», «me voy a…» are not", !L.no.length, JSON.stringify(L.no));
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  // clear known word at 0.78
  const U = await p.evaluate(() => { const now = Date.now(); window.__sttLast = { heard: "vocabulario", conf: 0.78, at: now, unsure: [], alts: ["vocabulario", "boca bielario"] }; const a = window.__vcUnclear("vocabulario");
    window.__sttLast = { heard: "puedes enseñarme antes", conf: 0.95, at: now, unsure: [], alts: [] }; const b = window.__vcUnclear("puedes enseñarme antes");
    window.__sttLast = { heard: "blarfo nimpu", conf: 0.6, at: now, unsure: [], alts: [] }; const c = window.__vcUnclear("blarfo nimpu");
    return { a, b, c, g: window.__garbled("puedes enseñarme antes"), g2: window.__garbled("ayúdame por favor dímelo") }; });
  rec("«vocabulario» at 0.78 (every word real) needs no «¿Dijiste…?»; a low-confidence unknown turn still does", !U.a && !!U.c, JSON.stringify(U));
  rec("«enseñarme», «ayúdame», «dímelo» (pronouns attached) are real words, not «odd»", !U.b && !U.g && !U.g2, JSON.stringify(U));
  const R2 = await p.evaluate(() => { const now = Date.now(); window.__sttLast = { heard: "búscamelario busca velario vocabulario", conf: 0.79, at: now, unsure: [], alts: [], segs: [["búscamelario", "busca velario"], ["busca velario", "busca belario"], ["vocabulario", "boca velario"]] }; return window.__vcCtxFix("búscamelario busca velario vocabulario"); });
  rec("«búscamelario · busca velario · vocabulario» (the same word tried three times) → «vocabulario»", R2 === "vocabulario", R2);
  const K = await p.evaluate(() => window.__vcFixKw("Hola profe quiero practicar congregaciones"));
  rec("«quiero practicar congregaciones» → «conjugaciones»", /practicar conjugaciones/.test(K), K);
  // perfect named + no «another way» repeat
  await listening(); await H.say("quiero practicar traduciendo oraciones"); await H.wait(9000);
  await p.evaluate(() => { window.__coach.set({ src: "Traduce el verbo: we have played (jugar)", ans: ["hemos jugado"], tags: ["v:perf"], ask: "Traduce el verbo: we have played (jugar)" }); const D = window.__coach.trd(); D.tries = 1; /* v454: explained only after a miss */ D.retry = 0; D.done = 0; });
  await listening(); const n0 = (await H.tts()).length; await H.say("hemos jugado"); await H.wait(9000);
  const t1 = (await H.tts()).slice(n0).map((e) => e.text).join(" | ");
  rec("«hemos jugado» right: named as the present perfect of «jugar» (not «hemos — the present … of haber»), no «Another way to say it: hemos jugado»", /present perfect/.test(t1) && /jugar/.test(t1) && !/Another way/.test(t1) && !/of haber/.test(t1), t1);
  // «nunca estaba en México» for «Nunca he estado en México»: a tense question, not a meaning one, no half-word clue
  await p.evaluate(() => { window.__coach.set({ src: "I've never been to Mexico.", ans: ["Nunca he estado en México."], tags: ["v:perf"] }); const D = window.__coach.trd(); D.tries = 0; D.retry = 0; D.done = 0; });
  await listening(); const n1 = (await H.tts()).length; await H.say("nunca estaba en México"); await H.wait(9000);
  const t3 = (await H.tts()).slice(n1).map((e) => e.text).join(" | ");
  rec("«estaba» for «he estado»: named as the imperfect of «estar», the perfect/preterite asked for; no «I was present», no «starts with»", /imperfect/.test(t3) && /estar/.test(t3) && /present perfect|preterite/.test(t3) && !/present:|starts with/.test(t3), t3);
  // Goodbye ends the call
  await listening(); await H.say("Goodbye"); await H.wait(9000);
  const on = await p.evaluate(() => !!window.__vcOn);
  const t2 = (await H.tts()).slice(-4).map((e) => e.text).join(" | ");
  rec("«Goodbye» ends the call with «¡Hasta luego!», not another question", !on && /Hasta luego/.test(t2), t2 + " · on=" + on);
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length);
  await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
