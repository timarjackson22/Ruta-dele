// v382 — Tab S9 FE call log 8 Dec 16:17–16:42 + learner request: Profe teaches from the mistakes it sees (offers a review of the
// grammar point, explains it with the verb's forms and examples, practises it in three kinds of item, then asks whether to go on),
// more kinds of translation practice (one tense / mood / verb; the verb form alone; «say it in another tense»), fair grading
// (last restart, the phone's other hearings, regional words, either gender), «¿cómo se dice…?» about the sentence, «quiero
// continuar», a short «¿Dijiste…?», «tú» in the brief, steering the phone toward the sentence's nouns.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open(); const p = H.p;
  await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const vit = () => p.evaluate(() => [].concat(window.__vitals()).join("\n"));
  const turn = async (t, ms) => { await listening(); const n = (await H.tts()).length; await H.say(t); await H.wait(ms || 5000); await listening(); return (await H.tts()).slice(n).map((e) => e.text).join(" | "); };
  const setIt = (it) => p.evaluate((it) => window.__coach.set(it), it);
  const D = () => p.evaluate(() => { const d = window.__coach.trd(); return d ? { focus: d.focus, fverb: d.fverb, offer: d.offer, n: d.n, it: d.it && { src: d.it.src, ask: d.it.ask, ans: d.it.ans, tags: d.it.tags, form: !!d.it.form, trans: !!d.it.trans }, done: d.done, fq: d.fq } : null; });
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();

  let r = await turn("quiero practicar traduciendo oraciones");
  rec("Translation practice starts", /traducir/i.test(r) && (await D()) && (await D()).it, r);
  // --- fair grading
  await setIt({ src: "Maybe they're at home.", ans: ["A lo mejor están en casa."], tags: ["v:pres"] });
  r = await turn("quizá están en casa"); rec("«quizá» = «a lo mejor»", /(muy bien|perfecto|excelente|eso es)/i.test(r), r);
  await setIt({ src: "My boss wants me to arrive at eight.", ans: ["Mi jefa quiere que llegue a las ocho."], tags: ["v:subj"] });
  r = await turn("mi jefe quiere que llegue a las ocho"); rec("«jefe» for «My boss» (the English gives no gender)", /(muy bien|perfecto|excelente|eso es)/i.test(r), r);
  await setIt({ src: "Tell him to give me his phone number.", ans: ["Dile que me dé su número de teléfono."], tags: [] });
  await setIt({ src: "I'm surprised there isn't much traffic today on Vía España.", ans: ["Me sorprende que no haya mucho tráfico hoy en la Vía España."], tags: ["v:subj"] });
  r = await turn("me sorprende que no haya mucho tranque hoy en la Vía España"); rec("«tranque» (Panama) = «tráfico»", /(muy bien|perfecto|excelente|eso es)/i.test(r), r);
  await setIt({ src: "Today I've worked ten hours.", ans: ["Hoy he trabajado diez horas."], tags: ["v:perf"] });
  r = await turn("hoy que trabajaron 10 horas Joy que trabajaron 10 horas hoy he trabajado 10 horas", 6000); rec("Restarts: the last complete try is graded", /(muy bien|perfecto|excelente|eso es)/i.test(r) && /graded the try/.test(await vit()), r);
  // --- a point missed and retried wrong → the review is offered → taught → focused practice → «¿seguimos?»
  await setIt({ src: "I want you to eat fruit.", ans: ["Quiero que comas fruta."], tags: ["v:subj"] });
  r = await turn("quiero que comes fruta"); rec("First miss: a hint naming the problem", /(casi|revisa)/i.test(r), r);
  r = await turn("quiero que comes fruta"); rec("Second miss: Profe gives the answer and asks to say it", /se dice/i.test(r), r);
  r = await turn("quiero que comes fruta"); rec("A failed retry: Profe names the point and offers a review (no «más tarde» and move on)", /subjuntivo/i.test(r) && /repasemos/i.test(r) && !/más tarde/.test(r) && (await D()).offer === "subj", r);
  r = await turn("sí por favor", 9000); const d1 = await D();
  rec("«Sí»: an explanation, the verb's forms, examples, then a focused item", /subjuntivo/i.test(r) && /(que yo \S+, que tú)/.test(r) && /Ejemplos/.test(r) && d1.focus === "subj" && d1.it && (d1.it.tags || []).some((t) => /v:subj/.test(t)), r + " · " + JSON.stringify(d1));
  const kinds = [d1.it.form ? "form" : d1.it.trans ? "trans" : "sent"]; let asked = 0, log = [];
  for (let i = 0; i < 6 && !asked; i++) { const d = await D(); r = await turn(d.it.ans[0], 6000); log.push(r.slice(0, 60)); if (/seguimos con esto/i.test(r)) asked = i + 1; const d2 = await D(); if (d2.it && !asked) kinds.push(d2.it.form ? "form" : d2.it.trans ? "trans" : "sent"); }
  rec("After three focused items: «¿Seguimos con esto, volvemos a frases variadas, o hablamos de otra cosa?»", asked && asked <= 4, asked + " · " + log.join(" || ") + " ‖ " + (await vit()).split("\n").filter((x) => /echo|Profe's|graded|you\]|stripped|cut|heard/.test(x)).slice(-14).join("\n"));
  rec("Focused practice mixes kinds: sentences, the verb form alone, another tense", new Set(kinds).size >= 2, kinds.join(","));
  r = await turn("frases variadas"); rec("«Frases variadas»: back to mixed sentences", /variadas/i.test(r) && !(await D()).focus, r);
  // --- taught on request, mid-sentence
  await setIt({ src: "If you see Pedro, tell him to call me.", ans: ["Si ves a Pedro, dile que me llame."], tags: ["v:pres", "v:imp"] });
  r = await turn("puedes enseñarme las formas del verbo", 9000);
  rec("«Puedes enseñarme las formas del verbo» mid-exercise: a lesson with the sentence's verb, not a graded attempt", /Vamos a repasar/.test(r) && !/^Casi/.test(r), r);
  // --- «how do you say …?» about the sentence (sound-alike, masked)
  await setIt({ src: "The company will hire a new boss.", ans: ["La empresa contratará a un nuevo jefe."], tags: ["v:fut"] });
  r = await turn("How do you said to higher"); rec("«How do you said to higher» (= hire) → the sentence in Spanish, one line", /contratará/.test(r) && r.length < 220, r);
  await setIt({ src: "What are you doing? I'm packing.", ans: ["¿Qué estás haciendo? Estoy haciendo la maleta."], tags: ["v:pres"] });
  r = await turn("cómo se dice f****** en español"); rec("A masked word in «¿cómo se dice…?» → the sentence's hardest word, not a 16-second «¿Dijiste…?»", /haciendo la maleta/.test(r), r);
  // --- focused start
  await p.evaluate(() => { const d = window.__coach.trd(); if (d) d.done = 1; });
  r = await turn("quiero practicar el pretérito traduciendo", 8000); const d4 = await D();
  rec("«Quiero practicar el pretérito traduciendo»: a focused round", d4 && d4.focus === "pret" && /pretérito/i.test(r), r + " " + JSON.stringify(d4));
  await p.evaluate(() => { const d = window.__coach.trd(); if (d) d.done = 1; });
  r = await turn("frases con el verbo tener", 8000); const d5 = await D();
  rec("«Frases con el verbo tener»: a round on that verb", d5 && d5.fverb === "tener" && /\b(ten|tuv|tien|teng)/i.test(String(d5.it.ans[0])), r + " " + JSON.stringify(d5));
  await p.evaluate(() => { const d = window.__coach.trd(); if (d) d.done = 1; });
  r = await turn("yo quiero continuar"); rec("«Yo quiero continuar» after a round: another round (not «¿Qué te gustaría practicar?»)", /traducir|Traduce/.test(r) && !(await D()).done, r);
  // --- bias, brief
  await setIt({ src: "My boss wants me to arrive at eight.", ans: ["Mi jefa quiere que llegue a las ocho."], tags: [] });
  const bw = await p.evaluate(() => window.__biasWords());
  /* v385: verb forms are hinted only NEUTRALLY — the right form never alone: wrong forms of the same verb with it (llegue · llega, llegó, llegaba) */
  rec("The phone is steered toward the sentence's nouns («jefa»); its verbs only neutrally (llegue together with llega, llegó, llegaba)", bw.includes("jefa") && (!bw.includes("llegue") || ["llega", "llegó", "llegaba"].every((w) => bw.includes(w))), JSON.stringify(bw.slice(0, 30)));
  const note = await p.evaluate(() => window.__vc.note ? window.__vc.note(true) : "");
  rec("Call brief: «tú», never «usted»; answer in Spanish", /never «usted»/.test(await p.evaluate(() => { try { return window.__callCore ? window.__callCore() : document.documentElement.outerHTML.includes("Always «tú», never «usted»") ? "never «usted»" : ""; } catch (e) { return ""; } })), "");
  // --- a long unclear turn: a short «¿puedes repetirlo?»
  await p.evaluate(() => { const d = window.__coach.trd(); if (d) d.done = 1; });
  await p.evaluate(() => { const o = window.__sttTurn; window.__sttTurn = function () { const r = o.apply(this, arguments); if (window.__sttLast) window.__sttLast.conf = 0.5; window.__sttTurn = o; return r; }; });
  r = await turn("ayer fui con mi hermana y su novio al mercado de mariscos y compramos pescado y camarones para la cena de la familia entera");
  rec("A long unclear turn: «No te he entendido bien… despacio» (not the whole thing read back)", /despacio/.test(r) && !/Dijiste/.test(r), r);
  await p.evaluate(() => window.__vc.end()); await H.close();
  const bad = R.filter((x) => !x).length; console.log(bad ? bad + " FAILED of " + R.length : "ALL " + R.length + " PASS"); process.exit(bad ? 1 : 0);
})();
