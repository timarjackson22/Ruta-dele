// v388 — S24 call log 9 Dec 03:48–03:58 (+ «Spanish voice still saying English», «it is rushing me»): «exactamente» not a yes,
// a clear practice request checked with «¿Dijiste…?», «mi nombre es timar» after two other tries not taken, «soy timer» accepted
// at once, the coach's lesson with English read by the Spanish voice, nonsense agreement sentences, «están caros» marked wrong,
// a hint naming the phone's spelling («peros»), participles missing from the hints, and Profe asking «no te he oído» over a learner
// who was just starting.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open(); const p = H.p;
  await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const vit = () => p.evaluate(() => [].concat(window.__vitals()).join("\n"));
  const turn = async (t, ms) => { await listening(); const n = (await H.tts()).length; await H.say(t); await H.wait(ms || 7000); await listening(); return (await H.tts()).slice(n); };
  const txt = (a) => a.map((e) => e.text).join(" | ");

  const P = await p.evaluate(() => ({
    last: window.__vcNameLast("mi nombre estimar Mi nombre es timer Mi nombre es timar"),
    unc: window.__vcUnclear("prefiero practicar traduciendo oraciones"),
    ag: Array.from({ length: 300 }, () => window.__adGenAgree("a1")).map((it) => it.src + " → " + it.ans[0]),
  }));
  rec("The last name statement counts («…Mi nombre es timar»)", /timar$/i.test(P.last), P.last);
  rec("A clear practice request is not checked with «¿Dijiste…?»", P.unc === "", P.unc);
  const nonsense = P.ag.filter((s) => /white idea|idea is cheap|I have a big beach|I have .*(beach|city|street|hotel|day|building|restaurant|song|window|tree|hand)|citys|day is (cheap|white|big)|new.*\bis old|old.*\bis new|big.*\bis small|small.*\bis big|expensive.*\bis cheap|cheap.*\bis expensive/i.test(s));
  rec("Agreement practice: 300 sentences, none nonsense or contradictory, English plurals right", nonsense.length === 0, nonsense.slice(0, 5).join(" ; "));

  // the coach's lesson: every English part in the English voice, every Spanish part in the Spanish voice
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  const V = await p.evaluate(() => { const s = window.__coach.lesson("serestar", null, "a1"); const parts = (s.match(/[^.!?¿¡]*[¿¡]?[^.!?]*[.!?]+|[^.!?]+$/g) || []).map((x) => x.trim()).filter(Boolean);
    const out = window.__vcVoiceTag(parts.flatMap((x) => window.__tagSpeech(x))); return { s, out }; });
  const en = V.out.filter((x) => !x[1]).map((x) => x[0]).join(" | "), es = V.out.filter((x) => x[1]).map((x) => x[0]).join(" | ");
  rec("Coach lesson: the English line is said whole by the English voice, no doubled full stops", /Ser: what something is\. Estar: where it is and how it is now/.test(en) && !/\.\./.test(V.s), "EN: " + en + " || " + V.s);
  // «soy timer»: an English word as a name is checked
  await p.evaluate(() => { window.__tsSet && window.__tsSet("lname", ""); window.__vc.st.askName = 1; });
  let a = await turn("Hola profe soy timer");
  rec("«soy timer» (an English word) → «¿Te llamas Timer?», not «Mucho gusto, Timer»", /¿Te llamas Timer\?/i.test(txt(a)) && !/mucho gusto, timer/i.test(txt(a)), txt(a));
  a = await turn("me llamo timar");
  rec("«me llamo timar» answering «¿Te llamas Timer?» → Timar", /Timar/.test(txt(a)) && (await p.evaluate(() => window.__vc.st.askName)) === 0, txt(a) + " · lname " + (await p.evaluate(() => window.__lname && window.__lname())));
  // a correction inside a long turn
  await p.evaluate(() => { window.__tsSet && window.__tsSet("lname", "Timer"); });
  a = await turn("mi nombre estimar Mi nombre es timer Mi nombre es timar");
  rec("«…Mi nombre es timar» after Profe said Timer → «¡Perdona, Timar!»", /Perdona, Timar/i.test(txt(a)), txt(a));

  // «¿Dijiste…?» → «exactamente» is a yes
  await p.evaluate(() => { window.__vc.st.hc = { text: "quiero hablar de mi familia", n: 1 }; });
  a = await turn("exactamente", 9000);
  rec("«exactamente» confirms «¿Dijiste…?»", /they confirmed what Profe heard/.test(await vit()), txt(a));

  // translation practice: «están caros» accepted, hints name the real mistake, participles hinted
  a = await turn("quiero practicar traduciendo oraciones", 9000);
  await p.evaluate(() => window.__coach.set({ src: "The big hotels are expensive.", ans: ["Los hoteles grandes son caros."], tags: ["g:serestar"] }));
  a = await turn("los hoteles grandes están caros", 8000);
  rec("«Los hoteles grandes están caros» is accepted", /(muy bien|bien|correcto|perfecto|eso es|excelente|genial|estupendo|exacto|también se puede)/i.test(txt(a)) && !/Se dice: Los hoteles/i.test(txt(a)), txt(a));
  await p.evaluate(() => window.__coach.set({ src: "The white dogs are small.", ans: ["Los perros blancos son pequeños."], tags: ["g:serestar"] }));
  a = await turn("los peros blancos están pequeños", 8000);
  rec("Hint names «están» (ser/estar), not the phone's spelling «peros»", /est[aá]n/i.test(txt(a)) && !/Revisa «?peros/i.test(txt(a)), txt(a));
  await p.evaluate(() => window.__coach.set({ src: "The app was created by two Panamanian students.", ans: ["La aplicación fue creada por dos estudiantes panameños."], tags: ["v:pret"] }));
  const B = await p.evaluate(() => window.__biasWords ? window.__biasWords() : null);
  rec("The answer's participle is hinted in all four forms (creado, creada, creados, creadas)", !!B && ["creado", "creada", "creados", "creadas"].every((w) => B.includes(w)), JSON.stringify(B && B.slice(0, 40)));

  // the phone loses the start of an answer: Profe waits 3.5 s; if the learner goes on, no «no te he oído»
  await listening(); let n0 = (await H.tts()).length;
  await p.evaluate(async () => { const r = window.__vc.st.rec; r.onspeechstart && r.onspeechstart(); await new Promise((x) => setTimeout(x, 800)); r.onspeechend && r.onspeechend(); await new Promise((x) => setTimeout(x, 100)); window.__micNative("reopen"); });
  await H.wait(1500); await H.say("la aplicación fue creada por dos estudiantes panameños"); await H.wait(7000);
  let t1 = txt((await H.tts()).slice(n0));
  rec("Start of an answer lost, learner goes on: no «no te he oído», the answer is graded", !/no te he o[ií]do/i.test(t1) && /waiting 3.5 s/.test(await vit()) && /traduce al espa/i.test(t1), t1 + " · grace logged: " + /waiting 3.5 s/.test(await vit()));
  await listening(); n0 = (await H.tts()).length;
  await p.evaluate(async () => { const r = window.__vc.st.rec; r.onspeechstart && r.onspeechstart(); await new Promise((x) => setTimeout(x, 800)); r.onspeechend && r.onspeechend(); await new Promise((x) => setTimeout(x, 100)); window.__micNative("reopen"); });
  await H.wait(1800); const early = txt((await H.tts()).slice(n0)); await H.wait(4500); t1 = txt((await H.tts()).slice(n0));
  rec("Start lost and then silence: Profe waits 3.5 s, then asks", !/no te he o[ií]do/i.test(early) && /no te he o[ií]do/i.test(t1), "early «" + early + "» later «" + t1 + "»");

  await H.close(); const bad = R.filter((x) => !x).length; console.log(bad ? bad + " FAILED of " + R.length : "ALL " + R.length + " PASS"); process.exit(bad ? 1 : 0);
})();
