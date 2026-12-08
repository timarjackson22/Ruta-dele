// v376 — from the Galaxy Tab S9 FE call log of 7 Dec 2026 19:43–19:52 (build 202612072102, Timar from Jamaica):
// 1. Gemma's session refilled every 2–3 turns: the call prompt had grown to 3,539 characters of the ~5,600 the model holds.
// 2. «Timar, el río Grande está en Estados Unidos» four times, and «¿El río Grande es grande o pequeño?» three times, while the
//    learner kept saying the Río Grande is in Jamaica (it is: there is one in Portland parish) and «no estoy de acuerdo».
// 3. «Negril» heard as «Networld» / «Nick girl Negrete» / «Nick Grill»; Profe took «Networld» as a real place.
// 4. 3.6 s of speech, no words, then 20 s of silence until the watchdog restarted the mic.
// 5. In the panel the phone's final «.» was sent as the answer.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 500))); };
  const H = await open(); const p = H.p;
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const spoken = (n) => p.evaluate((n) => [].concat(window.__vitals()).filter((x) => /\[speak\]/.test(x)).slice(-n).join(" | "), n);

  // intents and the garbled-turn test (before any call)
  const I = await p.evaluate(() => { const f = (t) => { const x = window.__aiIntent(t); return x ? x.k : null; };
    return { d: ["no estoy de acuerdo", "Por qué me dices que está en Estados Unidos", "eso no es verdad", "you're wrong", "no, no es así"].map(f), n: ["no estoy cansado", "no es mi hermano", "por qué estudias español"].map(f) }; });
  rec("Disagreeing with Profe is recognised; ordinary «no …» sentences are not", I.d.every((k) => k === "disagree") && I.n.every((k) => k !== "disagree"), JSON.stringify(I));
  await p.evaluate(() => window.__tPush("u", "soy de Jamaica"));
  const G = await p.evaluate(() => { const g = window.__garbled; window.__grDbg = { gr: window.__raLex().es.has("grande"), grN: window.__raLex().esN.has("grande"), we: window.__raLex().common.has("we") }; return { yes: ["sí networld", "no Nick girl Negrete", "We are grande"].map((t) => g(t)), no: ["me llamo Kevin", "Sí me gusta la playa", "not need real but need real", "Jamaica", "me gusta Negril", "Río Grande está en Jamaica"].map((t) => g(t)), ph: window.__placeHints(), bias: window.__biasWords(), dbg: window.__grDbg }; });
  rec("Misheard turns are spotted («sí networld», «no Nick girl Negrete», «We are grande»); names, places, Spanish and plain English are not", G.yes.every(Boolean) && G.no.every((x) => !x), JSON.stringify({ yes: G.yes, no: G.no, dbg: G.dbg }));
  rec("Places of the learner's country become the recogniser's hint words (Negril, Ocho Ríos…)", /Negril/.test(G.ph) && G.bias.includes("Negril") && G.bias.includes("Montego Bay"), JSON.stringify(G.bias.slice(0, 30)));

  // the panel: a final that is only punctuation is not an answer
  const dot = await p.evaluate(async () => { let got = "unset"; window.__listen((t) => { got = t; }); await new Promise((r) => setTimeout(r, 700)); window.__astt.ev("final", ".", window.__R.sid); await new Promise((r) => setTimeout(r, 200)); window.__sttEnd(); await new Promise((r) => setTimeout(r, 900)); return got; });
  rec("A final that is only «.» is never sent as the answer", dot === "unset" || dot === "", JSON.stringify(dot));

  // the call
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  await p.evaluate(() => window.__L.replies.push({ text: "Jamaica es un país muy bonito. ¿Te gusta viajar?" }));
  await H.say("soy de Jamaica"); await H.wait(2500); await listening();
  const sys = await p.evaluate(() => window.__L.sys || "");
  rec("The phone AI's call prompt is under 2,800 characters (was 3,539) and keeps the new rules", sys.length < 2800 && /know their own country/.test(sys) && /The phone mishears/.test(sys) && /¿Dijiste/.test(sys) && /Never say a sentence you already said/.test(sys), sys.length);
  // Profe says the same thing again → only the new part is spoken
  await p.evaluate(() => window.__L.replies.push({ text: "Timar, el río Grande está en Estados Unidos. ¿El río Grande es grande o pequeño?" }));
  await H.say("Río Grande"); await H.wait(2500); await listening();
  await p.evaluate(() => window.__L.replies.push({ text: "El río Grande está en Estados Unidos. Es un río muy largo y muy famoso." }));
  await H.say("está en Jamaica"); await H.wait(2500); await listening();
  const s2 = await spoken(2);
  rec("A sentence Profe already said is not said again (only the new part is spoken)", /muy largo y muy famoso/.test(s2) && !/Estados Unidos/.test(s2.split("|").slice(-1)[0]), s2);
  // a reply that only repeats → one fresh try; disagreement steers the AI
  const n0 = (await H.reqs()).length;
  await p.evaluate(() => { window.__L.replies.push({ text: "Timar, el río Grande está en Estados Unidos." }); window.__L.replies.push({ text: "Tienes razón, Timar: en Jamaica también hay un Río Grande. ¿Lo has visitado?" }); });
  await H.say("no estoy de acuerdo"); await H.wait(3500); await listening();
  const rq = (await H.reqs()).slice(n0), s3 = await spoken(2);
  rec("«No estoy de acuerdo»: the AI is told the learner may be right; a reply that only repeats gets one fresh try", rq.length === 2 && /disagrees with what you said/.test(rq[0].user) && /You already said/.test(rq[1].user) && /Tienes razón/.test(s3) && !/Estados Unidos/.test(s3), JSON.stringify({ n: rq.length, u0: (rq[0] || {}).user, s3 }));
  // a misheard word: the AI is asked to check, not adopt it
  await p.evaluate(() => window.__tsSet("vc_hear", "off")); // v380: by default the app itself asks «¿Dijiste…?» (sCALL20); with the check off the AI gets the note
  const n1 = (await H.reqs()).length;
  await p.evaluate(() => window.__L.replies.push({ text: "¿Quieres decir Negril? Es una playa preciosa." }));
  await H.say("sí networld"); await H.wait(2500); await listening();
  const rq2 = (await H.reqs()).slice(n1);
  await p.evaluate(() => window.__tsSet("vc_hear", "unsure"));
  rec("A misheard word goes to the AI with a note to check it (and Jamaica's places as hints)", rq2.length === 1 && /looks partly misheard/.test(rq2[0].user) && /networld/.test(rq2[0].user) && /Negril/.test(rq2[0].user), JSON.stringify(rq2.map((x) => x.user.slice(0, 400))));
  // speech with no words → Profe asks again, then listens
  await listening(); await H.wait(2500); await listening(); const sid = await p.evaluate(() => window.__R.sid);
  await p.evaluate((s) => window.__astt.ev("speech", "start", s), sid); await H.wait(2400); await p.evaluate((s) => window.__astt.ev("speech", "end", s), sid);
  await H.wait(5000);
  const s4 = (await H.tts()).slice(-3).map((e) => e.text).join(" | "), lv = await p.evaluate(() => [].concat(window.__vitals()).slice(-12).join("\n"));
  if (!/no words: Profe asks again/.test(lv)) console.log(lv); rec("Speech heard with no words: Profe asks «no te he oído bien» and listens again", /no te he oído bien/.test(s4) && /no words: Profe asks again/.test(lv), s4);
  await listening();
  rec("…and is listening again", await p.evaluate(() => window.__vc.state() === "listening"), "");
  console.log((R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter(Boolean).length + "/" + R.length));
  process.exit(0);
})();
