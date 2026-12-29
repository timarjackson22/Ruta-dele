/* v404 — from the first live run with real Claude (20 scenarios, Sonnet 5.5): a quoted language label, stray quotes and short English
   pieces in English explanations; «termina la llamada» after a sound fix; clear sentences checked with «¿Dijiste…?»; a filler on every
   turn; where an explanation came from; «how do I say the bill». */
const { open } = require("./h.js");
(async () => { const H = await open(); const p = H.p; const R = []; const rec = (n, ok, d) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + JSON.stringify(d).slice(0, 700))); };
  await H.wait(7500);
  const g = await p.evaluate(() => ["¿y cuál es más natural en Panamá?", "you keep correcting me, it's annoying, I just want to talk", "el hospital es muy grande", "fui a networld ayer"].map((t) => window.__garbled(t)));
  rec("clear Spanish with a word English shares («natural») and plain English are not «misheard»; a real slip still is", !g[0] && !g[1] && !g[2] && g[3], g);
  const lv = await p.evaluate(() => ["termina la llamada", "cuelga la llamada", "end the call", "corta la llamada por favor"].map((t) => window.__vcLeave(t)).concat([window.__vcLeave("cómo se dice termina la llamada en inglés")]));
  rec("«termina / cuelga / corta la llamada», «end the call» end the call; asking how to say it doesn't", lv.slice(0, 4).every(Boolean) && !lv[4], lv);
  const sc = await p.evaluate(() => [window.__sayCall("the bill"), window.__sayCall("house")]);
  rec("«how do I say the bill»: «la cuenta», with its article, and no «factura»", /«la cuenta»/.test(sc[0]) && !/factura/.test(sc[0]) && /«la casa»/.test(sc[1]), sc);
  await p.evaluate(() => window.__setName("Timar", true)); await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(8000);
  const dz = await p.evaluate(async () => [(await window.__cxDecide("can you explain the pretérito in English please")).act, (await window.__cxDecide("cómo se dice the bill en español")).act, (await window.__cxDecide("ayer yo voy a la playa con mi amigos")).act]);
  await p.evaluate(() => { window.__cx.stop(); window.__vc.end(); }); await H.wait(1500);
  rec("an English request and a «cómo se dice» are never corrected; a Spanish sentence with mistakes still is", dz[0] === "none" && dz[1] === "none" && dz[2] === "correct", dz);
  // the call: an English explanation keeps every word, no stray quote, short English pieces in the English voice
  await p.evaluate(() => window.__setName("Timar", true)); await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(8000);
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  await listening(); await H.replies([{ text: "Sure! «Pretérito» just means past. The preterite is for things that finished, like «Ayer comí arroz con pollo», which means \"Yesterday I ate chicken and rice.\" Now you try, in Spanish: ¿qué comiste ayer? [[·]]", delay: 200, wordMs: 30 }]);
  let n = (await H.tts()).length; await H.say("can you explain the preterite in English please"); await H.wait(14000);
  const tt = (await H.tts()).slice(n);
  const joined = tt.map((e) => e.text).join(" ");
  rec("an English explanation is said whole: «…in Spanish: ¿qué comiste ayer?», no stray «\"»", /in Spanish: ¿qué comiste ayer\?/.test(joined) && !/(^|\s)"(\s|$)/.test(joined) && !tt.some((e) => e.text.trim() === '"'), tt.map((e) => e.text));
  rec("«Sure!» and «just means past» in the English voice; the Spanish example in the Spanish voice", tt.some((e) => /^Sure!/.test(e.text) && /^en/.test(e.lang)) && tt.some((e) => /just means past/.test(e.text) && /^en/.test(e.lang)) && tt.some((e) => /Ayer comí arroz/.test(e.text) && /^es/.test(e.lang)), tt.map((e) => e.lang + " " + e.text));
  // fillers: not on every turn
  await p.evaluate(() => { window.__fillRand = () => 0.1; });
  let fills = 0; for (const [say, rep] of [["hoy trabajé mucho en la oficina", "¡Qué día! ¿Y qué hiciste?"], ["escribí muchos correos y tuve dos reuniones", "Uf, mucho trabajo. ¿Y después?"], ["después fui al gimnasio con mi hermano", "¡Qué bien! ¿Vas a menudo?"], ["sí, voy tres veces por semana", "¡Muy constante! ¿Qué haces allí?"]]) {
    await listening(); await H.replies([{ text: rep + " [[·]]", delay: 2600, wordMs: 40 }]); const k0 = await p.evaluate(() => [].concat(window.__vitals()).filter((x) => /thinking out loud/.test(x)).length); await H.say(say); await H.wait(8000);
    const k1 = await p.evaluate(() => [].concat(window.__vitals()).filter((x) => /thinking out loud/.test(x)).length); if (k1 > k0) fills++; }
  rec("four slow answers in a row: a filler on at most two of them (a habit, not a tic)", fills >= 1 && fills <= 2, fills);
  // «termina la llamada» right after Profe said «comida»
  await listening(); await H.replies([{ text: "¿Y qué comida te gusta más? [[·]]", delay: 200, wordMs: 30 }]); await H.say("me gusta la comida panameña"); await H.wait(6000);
  await listening(); await H.say("termina la llamada"); await H.wait(7000);
  rec("«termina la llamada» right after «comida» ends the call", await p.evaluate(() => !window.__vcOn || [].concat(window.__vitals()).some((x) => /the learner is leaving/.test(x))), "");
  // provenance
  const pv = await p.evaluate(() => { if (window.__tPush) window.__tPush("u", "hola"); window.__lastSrc = { topic: "por y para", at: Date.now() }; window.__vcOn = true; const t = window.__aiNote ? window.__aiNote() : ""; window.__lastSrc = null; return t; });
  rec("after Profe's own lesson card, the AI is told where the explanation came from and never to invent lesson references", /came from the app's own grammar notes/.test(pv) && /Never say something is \(or is not\) in the learner's lessons/.test(pv), pv);
  await H.close(); const k = R.filter((x) => !x).length; console.log(k ? k + " FAILED" : "ALL PASS"); process.exit(k ? 1 : 0); })();
