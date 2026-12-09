// v385 — Tab S9 FE call log 8 Dec 22:10–22:26 (build 202612090319): a resumed «Traduce el verbo: they used to go (ir)» answer «iban»
// heard as «Iván» became «¿Te llamas Iván?»; the right name in the answer («timar») restarted the name question; the name lost three
// times with the same line; «iban» lost three times (no hints for a lone verb form); «explicar en inglés por favor» answered as a
// dictionary meaning; English lines read by the Spanish voice; «trabajar,.» and «once….» in speech.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open(); const p = H.p;
  await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const vit = () => p.evaluate(() => [].concat(window.__vitals()).join("\n"));
  const txt = (a) => a.map((e) => e.text).join(" | ");
  const turn = async (t, ms) => { await listening(); const n = (await H.tts()).length; await H.say(t); await H.wait(ms || 6000); await listening(); return txt((await H.tts()).slice(n)); };

  const U = await p.evaluate(() => { const I = (t) => (window.__aiIntent(t) || {}).k;
    const vt = window.__vcOn; window.__vcOn = true; let tag = null; try { tag = [window.__vcVoiceTag([["I'm asking you to say this English sentence in Spanish: I was reading.", false]]), window.__vcVoiceTag([["¡Claro!", true], ["You can say it like this when you are late.", false], ["Puedes decir: perdí el autobús.", true]])]; } catch (e) { tag = String(e); } window.__vcOn = vt;
    return { e1: I("explicar en inglés por favor"), e2: I("puedes explicarlo en inglés"), m1: I("qué significa explicar"), m2: I("madrugar en inglés"),
      tag, n1: window.__ttsNorm("he used to work (trabajar).", "en"), n2: window.__ttsNorm("Pista: empieza con Eran las once…. Otra vez:", "es") }; });
  rec("«explicar en inglés por favor» / «puedes explicarlo en inglés» ask for an explanation, not a meaning", U.e1 === "expEn" && U.e2 === "expEn", JSON.stringify(U));
  rec("…while «qué significa explicar» and «madrugar en inglés» stay meaning questions", U.m1 === "mean" && U.m2 === "mean", JSON.stringify(U));
  rec("An English-only line is read by the English voice; unasked English beside Spanish is not spoken (Spanish first), never English in the Spanish voice", Array.isArray(U.tag) && U.tag[0].length === 1 && U.tag[0][0][1] === false && U.tag[1].every((y) => y[1] === true), JSON.stringify(U.tag));
  rec("Speech clean-up: no «,.» and no «….»", !/,\s*\./.test(U.n1) && !/…\./.test(U.n2), U.n1 + " / " + U.n2);

  // 1) a resumed exercise: the answer is never taken as a name
  await p.evaluate(() => { window.__setName("", true); window.__resumeSession0 = window.__resumeSession; window.__resumeSession = () => ({ ask: "Traduce el verbo: they used to go (ir)." }); });
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  const st = await p.evaluate(() => window.__vc.st.askName);
  rec("A call that resumes an exercise doesn't wait for a name (askName 0)", !st, String(st));
  await p.evaluate(() => { window.__resumeSession = window.__resumeSession0; });
  let r = await turn("quiero practicar traduciendo oraciones");
  await p.evaluate(() => window.__coach.set({ form: 1, verb: "ir", t: "impf", src: "they used to go (ir)", ask: "Traduce el verbo: they used to go (ir).", ans: ["iban", "ellos iban"], tags: ["gen", "v:impf", "k:form"], len: 2 }));
  const B = await p.evaluate(() => window.__biasWords());
  rec("A «translate the verb» item gives the phone every form of that verb as hints (iban, fueron, voy…)", ["iban", "fueron", "voy", "ir"].every((w) => B.includes(w)), B.slice(0, 40).join(","));
  r = await turn("Iván");
  rec("«Iván» for «iban» is graded as the exercise answer (right, by sound), not «¿Te llamas Iván?»", !/Te llamas/.test(r) && /(bien|excelente|perfecto|correcto|entendido|eso es)/i.test(r), r);
  // S24 22:50–22:55: a heard wrong word is graded even when a part was lost; nothing wrong heard → asked again
  await p.evaluate(() => window.__coach.set({ src: "She would sleep very well.", ans: ["Ella dormiría muy bien."], tags: ["v:cond"], len: 4 }));
  await listening(); await p.evaluate(() => { window.__vc.st.rec.__cut = 1; });
  r = await turn("ella dormía");
  rec("Part lost but «dormía» (heard) is wrong: graded («Casi…»), not «se me ha cortado»", !/cortado/.test(r) && /(Casi|Se dice|Pista)/.test(r), r);
  await p.evaluate(() => window.__coach.set({ src: "We would go out with my friends.", ans: ["Nosotros saldríamos con mis amigos."], tags: ["v:cond"], len: 5 }));
  await H.wait(2500); await listening(); await p.evaluate(() => { window.__vc.st.rec.__cut = 1; });
  r = await turn("nosotros saldríamos");
  rec("Part lost and everything heard is right so far: «se me ha cortado… la frase entera»", /cortado/.test(r), r + " ‖ " + (await vit()).split("\n").slice(-12).join("\n"));
  const B2 = await p.evaluate(() => { window.__coach.set({ src: "With more time, she would watch a film.", ans: ["Con más tiempo, ella vería una película."], tags: ["v:cond"], len: 7 }); return window.__biasWords(); });
  rec("A sentence's verb is hinted neutrally: «vería» and other forms of «ver» (veía, vio, ve) lead the hints", ["vería", "veía", "vio", "ve"].every((w) => B2.slice(0, 40).includes(w)), B2.slice(0, 30).join(","));
  const VT = await p.evaluate(() => { const C = window.__coach;
    C.set({ trans: 1, t: "cond", verb: "salir", src: "Nosotros salimos con mis amigos.", ask: "Cambia esta frase en español al condicional: «Nosotros salimos con mis amigos.»", ans: ["Nosotros saldríamos con mis amigos."], tags: ["gen", "v:cond", "k:trans"], len: 5 });
    const a = window.__vcVoiceTag([["Ahora: Cambia esta frase en español al condicional:", true], ["Nosotros salimos con mis amigos.", false]]);
    C.set({ form: 1, verb: "comer", t: "cond", src: "she would eat (comer)", ask: "Traduce el verbo: she would eat (comer).", ans: ["comería", "ella comería"], tags: ["gen", "v:cond", "k:form"], len: 2 });
    const b = window.__vcVoiceTag([["Traduce el verbo: she would eat, comer.", true]]);
    C.set({ src: "With more time, she would watch a film.", ans: ["Con más tiempo, ella vería una película."], tags: ["v:cond"], len: 7 }); return { a, b }; });
  rec("A «change the tense» sentence is Spanish (Spanish voice); a «translate the verb» item: English part in English, «comer» in Spanish", VT.a.every((y) => y[1] === true) && VT.b.some((y) => /she would eat/.test(y[0]) && y[1] === false) && VT.b.some((y) => /comer/.test(y[0]) && y[1] === true), JSON.stringify(VT));
  r = await turn("pero es de Peter");
  rec("«pero es de Peter» = «puedes repetir»: the sentence is said again, not graded", /watch a film/.test(r) && !/(Casi|Se dice)/.test(r), r);
  await p.evaluate(() => { const D = window.__coach.trd(); D.fq = 1; });
  r = await turn("puedes enseñarme");
  rec("«puedes enseñarme» after «¿Seguimos con esto…?» teaches, not «¡Seguimos!»", /(repasar|condicional)/i.test(r) && !/^¡Seguimos/.test(r), r);
  await p.evaluate(() => window.__vc.end()); await H.wait(1500);

  // 2) «¿Te llamas Iván?» → «timar»: the new name is checked, not «¿Cómo te llamas?» from the start
  await p.evaluate(() => window.__setName("", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  await p.evaluate(() => { window.__vc.st.askName = "confirm"; window.__vc.st.nameGuess = "Iván"; });
  r = await turn("timar");
  rec("Answering «¿Te llamas Iván?» with «timar» → «¿Te llamas Timar?»", /Te llamas Timar/.test(r) && !/Cómo te llamas/.test(r), r);
  r = await turn("sí");
  rec("…«sí» → «¡Mucho gusto, Timar!»", /Mucho gusto, Timar/.test(r), r);

  // 3) the name lost twice: the keyboard with «me llamo…», then Profe carries on
  await p.evaluate(() => { window.__setName("", true); window.__vc.st.askName = 1; });
  const lose = async () => { await listening(); const n0 = (await H.tts()).length;
    await p.evaluate(async () => { const r = window.__vc.st.rec; r.onspeechstart && r.onspeechstart(); await new Promise((x) => setTimeout(x, 1200)); r.onspeechend && r.onspeechend(); await new Promise((x) => setTimeout(x, 80)); window.__micNative("reopen"); });
    await H.wait(8000) /* v388: Profe waits 3.5 s before asking */; return txt((await H.tts()).slice(n0)); };
  r = await lose(); const kb = await p.evaluate(() => { const f = document.getElementById("vc-type"); return !!(f && !f.hidden); });
  rec("The name lost once: «Dime «me llamo» y tu nombre, o escríbelo» with the keyboard shown", /me llamo/.test(r) && /escr[ií]belo/.test(r) && kb, r + " kb=" + kb);
  r = await lose();
  rec("The name lost twice: Profe carries on («me lo dices luego»), never the same line again", /me lo dices luego/.test(r) && !(await p.evaluate(() => window.__vc.st.askName)), r);
  // 4) a lost answer three times: three different lines
  await p.evaluate(() => { window.__vc.st.lostN = 0; });
  const l1 = await lose(), l2 = await lose(), l3 = await lose();
  rec("Three losses in a turn: three different lines (repeat → «palabras sueltas… frase corta» → «escríbelo»)", /Puedes repetirlo/.test(l1) && /palabras sueltas/.test(l2) && /Sigo sin o/.test(l3), [l1, l2, l3].join(" ‖ "));

  await p.evaluate(() => window.__vc.end()); await H.close();
  const bad = R.filter((x) => !x).length; console.log(bad ? bad + " FAILED of " + R.length : "ALL " + R.length + " PASS"); process.exit(bad ? 1 : 0);
})();
