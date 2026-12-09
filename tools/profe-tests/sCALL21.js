// v383 — S24 call log 8 Dec 19:51–19:56: «público» heard as «public» and «ha mejorado» as «a mejorar O» (a review of agreement
// was offered for phone slips), half an answer graded after 3 s, «quiero hablar sobre verbos traduciendo» taken as a topic,
// agreement practice with unrelated sentences, «Traduce al español: I» in the Spanish voice, three answers lost to «no match»
// with no word from Profe, and «Me comentas que eres de Guadalajara» (Profe's own home).
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open(); const p = H.p;
  await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const vit = () => p.evaluate(() => [].concat(window.__vitals()).join("\n"));
  const turn = async (t, ms) => { await listening(); const n = (await H.tts()).length; await H.say(t); await H.wait(ms || 6000); await listening(); return (await H.tts()).slice(n); };
  const txt = (a) => a.map((e) => e.text).join(" | ");
  const setIt = (it) => p.evaluate((it) => window.__coach.set(it), it);

  // pure checks first
  const P = await p.evaluate(() => { const m = "Creo que el transporte público en Panamá ha mejorado mucho.", ok = (t) => window.__coach.sndOk(t, m);
    return { slip: ok("Yo pienso que el transporte de public en Panamá a mejorar O mucho"), tense: ok("Creo que el transporte público en Panamá mejoró mucho"),
      neg: ok("Creo que el transporte público en Panamá no ha mejorado mucho"), agr: ok("Creo que la transporte pública en Panamá ha mejorado mucho"),
      ia: (window.__aiIntent("quiero hablar sobre verbos traduciendo verbos") || {}).k || null, ib: (window.__aiIntent("quiero hablar sobre la música") || {}).k || null,
      ag: Array.from({ length: 40 }, () => window.__adGenAgree("a1")),
      }; });
  rec("Phone slips only («de public», «a mejorar O») count as the model; a real other word does not (mejoró, no, la/pública)", P.slip && !P.tense && !P.neg && !P.agr, JSON.stringify(P).slice(0, 300));
  rec("«quiero hablar sobre verbos traduciendo verbos» is not a change of topic; «quiero hablar sobre la música» is", P.ia !== "topic" && P.ib === "topic", P.ia + " / " + P.ib);
  const agBad = P.ag.filter((it) => { const a = it.ans[0]; const f = /^(La|Las|una|unas)\b/.test(a) || / (una|unas) /.test(a); const m = /^(El|Los)\b/.test(a) || / (un|unos) /.test(a);
    const adj = a.replace(/\.$/, "").split(" ").filter((w) => /(o|os|a|as)$/.test(w) && /^(roj|blanc|negr|nuev|viej|pequeñ|bonit|car|barat|modern|famos)/.test(w));
    return !(it.tags.includes("g:agree") && /^(The|I have) /.test(it.src) && (f ? adj.every((w) => /as?$/.test(w)) : m ? adj.every((w) => /os?$/.test(w)) : true)); });
  rec("Agreement practice: 40 generated sentences, article and adjectives agree with the noun", agBad.length === 0 && P.ag.length === 40, JSON.stringify(agBad.slice(0, 3)));

  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  let a = await turn("quiero hablar sobre verbos traduciendo verbos");
  rec("«quiero hablar sobre verbos traduciendo verbos» starts translation practice", /traduc/i.test(txt(a)) && !!(await p.evaluate(() => { const d = window.__coach.trd(); return d && d.it; })), txt(a));

  const HM = await p.evaluate(() => ({ home: window.__dropRepeat("Me comentas que eres de " + window.__pvPersona().city + ", ¿verdad? ¿Qué haces los fines de semana?", true), city: window.__pvPersona().city }));
  rec("A sentence giving the learner Profe's own home is dropped", !HM.home.includes(HM.city) && /fines de semana/.test(HM.home), HM.home);
  await setIt({ src: "I think public transport in Panama has improved a lot.", ans: ["Creo que el transporte público en Panamá ha mejorado mucho."], tags: ["v:perf"] });
  const W = await p.evaluate(() => [window.__endWait("Yo pienso que fuerte de public"), window.__endWait("Creo que el transporte público en Panamá ha mejorado mucho")]);
  rec("Half of a translation answer gets 3 s more before the turn ends", W[0] >= W[1] + 3000, JSON.stringify(W));
  a = await turn("Yo pienso que el transporte de public en Panamá a mejorar O mucho");
  rec("Spoken with phone slips → «Te he entendido. Se dice: …», no review of agreement", /te he entendido/i.test(txt(a)) && /Se dice: «?Creo que el transporte público/.test(txt(a)) && !/concordancia/i.test(txt(a)), txt(a));

  await setIt({ src: "I don't know if it would be worth buying a new car.", ans: ["No sé si valdría la pena comprar un coche nuevo."], tags: ["v:cond"] });
  a = await turn("repite");
  const enV = a.filter((e) => /^en/.test(e.vl || "")).map((e) => e.text).join(" | "), esV = a.filter((e) => /^es/.test(e.vl || "")).map((e) => e.text).join(" | ");
  rec("The English sentence is said whole by the English voice («I don't know…», no «I» left in Spanish)", /I don'?t know if it would be worth buying a new car/.test(enV) && !/(:|^)\s*I\s*($|\|)/.test(esV), "EN: " + enV + " || ES: " + esV);

  // speech that the phone turns into «no match»
  await listening();
  let n0 = (await H.tts()).length;
  await p.evaluate(async () => { const r = window.__vc.st.rec; r.onspeechstart && r.onspeechstart(); await new Promise((x) => setTimeout(x, 1600)); r.onspeechend && r.onspeechend(); await new Promise((x) => setTimeout(x, 100)); window.__micNative("reopen"); });
  await H.wait(7500) /* v388: Profe waits 3.5 s before asking */;
  let t1 = txt((await H.tts()).slice(n0));
  rec("Speech lost to «no match» → Profe asks at once («no te he oído»)", /no te he o[ií]do/i.test(t1) && /returned no words/.test(await vit()), t1);
  await listening(); n0 = (await H.tts()).length;
  await p.evaluate(async () => { const r = window.__vc.st.rec; r.onspeechstart && r.onspeechstart(); await new Promise((x) => setTimeout(x, 1500)); r.onspeechend && r.onspeechend(); await new Promise((x) => setTimeout(x, 100)); window.__micNative("reopen"); });
  await H.wait(8500) /* v388: Profe waits 3.5 s before asking */;
  t1 = txt((await H.tts()).slice(n0));
  const kb = await p.evaluate(() => { const f = document.getElementById("vc-type"); return !!f && !f.hidden; });
  rec("Second time in the same turn → a different line (a short phrase), no keyboard (v389)", /frase corta|palabras sueltas/i.test(t1) && !/escr[ií]belo/i.test(t1) && !kb, t1 + " kb=" + kb);
  await listening(); n0 = (await H.tts()).length;
  await p.evaluate(async () => { window.__micNative("reopen"); });
  await H.wait(2500);
  rec("A restart after silence asks nothing", !/no te he o[ií]do|escr[ií]belo/i.test(txt((await H.tts()).slice(n0))), txt((await H.tts()).slice(n0)));

  await p.evaluate(() => window.__vc.end()); await H.close();
  const bad = R.filter((x) => !x).length; console.log(bad ? bad + " FAILED of " + R.length : "ALL " + R.length + " PASS"); process.exit(bad ? 1 : 0);
})();
