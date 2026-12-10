// v384 — Tab S9 FE call log 8 Dec 21:29–21:34 (build 202612090225): «me llamo timar» asked back three times (alternatives «tima»,
// «time»), «me llamo timar» not taken as a yes, a short «sí» lost twice, «tradiciendo» → a «¿Dijiste…?» check, «Ojalá continúe el
// buen clima» marked wrong, and a right retry graded with its middle lost by the phone.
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

  const P = await p.evaluate(() => { const now = Date.now(), nm = (alts, t) => { window.__sttLast = { at: Date.now(), alts }; const n = window.__vcNameFrom(t); return [n, window.__vcNameFrom.sure]; };
    const it = { src: "I hope the good weather continues this weekend.", ans: ["Ojalá que continúe el buen tiempo este fin de semana."], tags: ["v:subj"] };
    return { same: nm(["me llamo timar", "me llamo tima", "me llamo time"], "me llamo timar"), diff: nm(["me llamo timar", "me llamo pedro"], "me llamo timar"),
      kw: window.__vcFixKw("Yo quiero practicar tradiciendo oraciones"), kw2: window.__vcFixKw("quiero practicar conjugando verbos"),
      oj: !!(window.__coach.best("Ojalá continúe el buen clima este fin de semana", it) || {}).ok, oj2: !!(window.__coach.best("Ojalá que continúe el mal tiempo este fin de semana", it) || {}).ok }; });
  rec("«me llamo timar» with the phone's other spellings «tima», «time» is sure (no «¿Te llamas…?»)", P.same[0] === "Timar" && P.same[1] === true, JSON.stringify(P.same));
  rec("A really different name among the alternatives still asks", P.diff[1] === false, JSON.stringify(P.diff));
  rec("«tradiciendo» is heard as «traduciendo»; real words are left alone", /traduciendo oraciones/.test(P.kw) && P.kw2 === "quiero practicar conjugando verbos", P.kw + " / " + P.kw2);
  rec("«Ojalá continúe el buen clima…» = «Ojalá que continúe el buen tiempo…»; «mal tiempo» is still wrong", P.oj && !P.oj2, JSON.stringify(P));

  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  // the greeting asks the name: «puedes repetir»
  let r = await turn("puedes repetir"); rec("«Puedes repetir» after the greeting repeats the question, not «no te he oído»", /c[oó]mo te llamas\?/i.test(r) && !/no te he o/.test(r), r);
  await p.evaluate(() => { window.__vc.st.askName = "confirm"; window.__vc.st.nameGuess = "Timar"; });
  r = await turn("puedes repetir"); rec("«Puedes repetir» while confirming repeats «¿Te llamas Timar?»", /Te llamas Timar/.test(r), r);
  r = await turn("me llamo timar"); rec("«Me llamo timar» answering «¿Te llamas Timar?» is a yes", /Mucho gusto, Timar/.test(r), r);
  // a short reply lost by the phone after a yes/no check
  await p.evaluate(() => { window.__vc.st.askName = "confirm"; window.__vc.st.nameGuess = "Ana"; });
  await listening(); let n0 = (await H.tts()).length;
  await p.evaluate(async () => { const r = window.__vc.st.rec; r.onspeechstart && r.onspeechstart(); await new Promise((x) => setTimeout(x, 1000)); r.onspeechend && r.onspeechend(); await new Promise((x) => setTimeout(x, 80)); window.__micNative("reopen"); });
  await H.wait(7500) /* v388: Profe waits 3.5 s before asking */; r = txt((await H.tts()).slice(n0));
  rec("A short reply lost after «¿Te llamas Ana?» is taken as «sí» (said out loud), not «no te he oído»", /Mucho gusto, Ana/.test(r) && /taken as «sí»/.test(await vit()), r);
  // translation: an answer the phone cut is not graded
  await p.evaluate(() => window.__setName("Timar", true));
  r = await turn("quiero practicar traduciendo oraciones");
  await p.evaluate(() => window.__coach.set({ src: "I hope the good weather continues this weekend.", ans: ["Ojalá que continúe el buen tiempo este fin de semana."], tags: ["v:subj"] }));
  await listening(); await p.evaluate(() => { window.__vc.st.rec.__cut = 1; }); // the next turn had a part lost by the phone
  r = await turn("Ojalá tiempo este fin de semana");
  rec("A wrong answer with a part lost by the phone: «se me ha cortado una parte… la frase entera», not graded", /cortado una parte/.test(r) && !/(Casi|Se dice)/.test(r), r);
  r = await turn("Ojalá que continúe el buen tiempo este fin de semana");
  rec("…then the whole sentence is graded right", /(muy bien|perfecto|excelente|eso es|te he entendido)/i.test(r), r);

  await p.evaluate(() => window.__vc.end()); await H.close();
  const bad = R.filter((x) => !x).length; console.log(bad ? bad + " FAILED of " + R.length : "ALL " + R.length + " PASS"); process.exit(bad ? 1 : 0);
})();
