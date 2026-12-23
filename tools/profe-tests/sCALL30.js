// v397 — Tab S9 FE call 9 Dec 22:33–22:56 (build 202612100158 = v396). The learner: «my answers were being deliberately misinterpreted
// without much clue on what to say or how to improve… the teacher cut away from questions I was getting wrong and moved on without me
// fully understanding… break down what I say word by word… in English». Each case replays a moment of that call.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 900))); };
  const H = await open(); const p = H.p;
  await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => { window.__explEs = 0; window.__store().region = "latam"; });
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const turn = async (t, ms) => { await listening(); const n = (await H.tts()).length; await H.say(t); await H.wait(ms || 9000); await listening(); const M = await H.msgs(); lastMsg = (M.filter((x) => /^P: /.test(x)).pop() || ""); return (await H.tts()).slice(n); };
  let lastMsg = ""; const txt = (a) => (a && a.length ? lastMsg : "") + " || " + a.map((e) => e.text).join(" | ");
  const voices = (a) => a.map((e) => (/^en/i.test(e.vl || e.lang || "") ? "EN" : "ES") + ":" + e.text).join(" | ");
  const set = (it) => p.evaluate((it) => { window.__coach.set(it); const D = window.__coach.trd(); D.tries = 0; D.retry = 0; D.chunk = null; D.help = 0; }, it);
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  await turn("quiero practicar traduciendo oraciones", 9000);

  const PARTY = { src: "The party was amazing, but in the end it rained.", ans: ["La fiesta fue increíble, pero al final llovió."], tags: ["v:pret"] };
  await set(PARTY);
  let a = await turn("la fiesta fue muy bien pero al fondo lluvia");
  rec("1st wrong try: «Right:» names the right pieces and their grammar («la fiesta»: feminine; «fue»: preterite)", /You got these( words)? right:/.test(txt(a)) && /feminine/.test(txt(a)) && /preterite/.test(txt(a)), txt(a));
  rec("…«Two things to fix» says what each wrong word means and what is needed, with a clue — not the whole answer yet", /things to fix/.test(txt(a)) && /'very well'/.test(txt(a)) && /'bottom'/.test(txt(a)) && /Try again/.test(txt(a)) && !/llovió»/.test(txt(a)), txt(a));
  rec("…in English, the Spanish words in the Spanish voice", /EN:[^|]*got these/.test(voices(a)) && /ES:[^|]*fiesta/i.test(voices(a)), voices(a));
  a = await turn("la fiesta fue increíble pero al final lluvia");
  rec("2nd wrong try: the right words with the reason («lluvia» is a noun; the verb 'it rained' = «llovió»), the whole sentence, «Now you say it»", /noun/.test(txt(a)) && /it rained/.test(txt(a)) && /llovió/.test(txt(a)) && /Now you say it/.test(txt(a)), txt(a));
  a = await turn("la fiesta fue increíble pero al final lluvia");
  rec("Still wrong after the answer: Profe does NOT move on — he builds it piece by piece («Say: «La fiesta fue increíble»»)", /piece by piece/.test(txt(a)) && /Say: [^|]*La fiesta fue increíble/.test(txt(a)) && !/Traduce|Try again: [A-Z]/.test(txt(a)), txt(a));
  a = await turn("la fiesta fue increíble");
  rec("…a right piece: «Good. Next: …»", /Good\. Next/.test(txt(a)) && /pero al final llovió/.test(txt(a)), txt(a));
  a = await turn("pero al final lluvia");
  rec("…a wrong piece: what was different («You said «lluvia»; it's «llovió»») and «Listen» again", /You said «?lluvia»?; it's «?llovió/.test(txt(a)) && /Listen/.test(txt(a)), txt(a));
  a = await turn("pero al final llovió");
  rec("…then the whole sentence", /whole sentence/.test(txt(a)), txt(a));
  a = await turn("la fiesta fue increíble pero al final llovió");
  rec("…and only when it's right, «You've got it» and the next sentence", /got it/.test(txt(a)) && /Try again|Traduce|:/.test(txt(a)), txt(a));

  // restarts: the last start is graded (22:44:57 «Revisa el artículo la»)
  await set(PARTY);
  a = await turn("la fiesta fui la fiesta fui la fiesta fue");
  rec("«la fiesta fui la fiesta fui la fiesta fue»: the last start is graded — no «article» complaint; what's right and what's still missing", !/art[ií]culo|article/i.test(txt(a)) && /stops early|Go on/.test(txt(a)) /* v447: a right beginning goes on */, txt(a));

  // LatAm: «ya compramos» for «we've already bought» (22:48:04 «Revisa compramos»)
  await set({ src: "We've already bought the tickets for the concert.", ans: ["Ya hemos comprado los boletos para el concierto."], tags: ["v:perf"] });
  a = await turn("ya compramos los boletos para concierto");
  rec("«ya compramos…» is fine in Latin America (preterite named as right); only the missing article «el» is to fix", /compramos»?,? (we bought, )?the preterite/.test(txt(a)) && /article/.test(txt(a)), txt(a));
  a = await turn("ya compramos los boletos para el concierto");
  rec("…and with it, it's right", /That's it|Muy bien|Perfecto|Excelente|Eso es/.test(txt(a)), txt(a));

  // help: «traduce para mí» / «no sé» teach the answer instead of skipping it (22:54:56 «para mí en inglés es: as far as I know»)
  await set({ src: "What has the doctor told you?", ans: ["¿Qué te ha dicho el médico?"], tags: ["v:perf"] });
  a = await turn("traduce para mí");
  rec("«traduce para mí»: a start and key words, then «try the whole sentence» — not the meaning of «para mí»", /here's a start/.test(txt(a)) && /Qué te/.test(txt(a)) && !/as far as I know/.test(txt(a)), txt(a));
  a = await turn("no sé");
  rec("«no sé» after that: the answer with why it's built that way, then «Now you say it» (not the next sentence)", /Here it is/.test(txt(a)) && /Now you say it/.test(txt(a)), txt(a));
  a = await turn("qué te ha dicho el médico");
  rec("…said back right: «That's it!»", /That's it/.test(txt(a)), txt(a));

  // repeat / not understood / misunderstood
  await set(PARTY);
  a = await turn("comprendo puedes repetir");
  rec("«(no) comprendo, ¿puedes repetir?» repeats the sentence — never «that wasn't for me» (22:43:58)", /again|The party was amazing/i.test(txt(a)) && !/wasn't for this|no era para m/i.test(txt(a)), txt(a));
  a = await turn("tengo un problema no puedes comprenderme");
  rec("«no puedes comprenderme» → an apology and the slow way, piece by piece (22:54:35 got «Creo que eso no era para mí»)", /Sorry/.test(txt(a)) && /piece|slowly/.test(txt(a)) && /Say:/.test(txt(a)), txt(a));
  a = await turn("siguiente");
  rec("«siguiente» moves on (the learner decides), with the answer", /come back to it/.test(txt(a)), txt(a));

  // the previous sentence said again after Profe moved on (22:40:59)
  await set({ src: "Could you give me my money back, please?", ans: ["¿Podría devolverme el dinero, por favor?"], tags: ["r:formal"] });
  await turn("siguiente"); await H.wait(2500); // the learner thinks for a moment (an instant repeat of Profe's words is an echo)
  a = await turn("podría devolverme el dinero por favor");
  rec("An answer to the PREVIOUS sentence is marked against it («That was the last sentence — and now it's right!»), then this one", /last sentence/.test(txt(a)) && /now it's right/.test(txt(a)), txt(a));

  // routine mic restarts in silence are not shown
  await H.wait(4000); const quiet = await p.evaluate(async () => { const r = window.__vc.st.rec; const before = document.getElementById("vcall").dataset.mic || ""; r.onreopen && r.onreopen(); await new Promise((x) => setTimeout(x, 50)); return { before, after: document.getElementById("vcall").dataset.mic || "", hint: (document.getElementById("vc-hint") || {}).textContent || "" }; });
  rec("A routine mic restart while nobody speaks shows no message (button only) («Un momento… se reinicia» popped up every 5 s)", !/reinicia|momento/i.test(quiet.hint), JSON.stringify(quiet));
  rec("Call settings offer «How Profe explains your answers» (English · word by word / Spanish)", await p.evaluate(() => { const x = document.querySelector('[data-act="vc-set"]'); x && x.click(); return /How Profe explains your answers/.test(document.body.innerHTML); }));
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
