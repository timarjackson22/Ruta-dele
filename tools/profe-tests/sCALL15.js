// v375 — from the S24 call log of 7 Dec 2026 15:46–15:56 (build 202612071925, a tester called Kevin):
// 1. the call ended while the mic guard waited for Profe's voice to finish; the wait then started the phone's recogniser with no
//    owner, and it listened for 45 s — into the background.
// 2. «¿Qué es DELE?» was answered with the slang verb «dele» (and its vulgar senses, «vulgar Argentina Ecuador», read aloud).
// 3. «cómo me puedes… me podrías repetir» got an explanation of repeating instead of the question again.
// 4. «hablar inglés contigo», «Can we speaking English please», «continues speaking English» were ignored; «Kevin no hablo inglés
//    muy bien… quiere practicar inglés» needs an honest «I teach Spanish».
// 5. «Toluca, ¿eh?» / «¡Ah, sipal!»: a reply that opens by saying the learner's one word back.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 400))); };
  const H = await open(); const p = H.p;
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});

  // 1. a session stopped while it waits for Profe's voice never starts
  const orphan = await p.evaluate(async () => {
    const W = (ms) => new Promise((r) => setTimeout(r, ms));
    speechSynthesis.speak(new SpeechSynthesisUtterance("Verificar es una acción muy importante porque nos ayuda a evitar errores en el trabajo de todos los días."));
    await W(300); const n0 = window.__R.log.filter((x) => x[0] === "start").length;
    const g = new window.__SRG(); g.lang = "es-US"; g.continuous = true; let ended = 0; g.onend = () => ended++; g.start(); await W(300); g.abort();
    await W(400); speechSynthesis.cancel(); await W(2500);
    return { starts: window.__R.log.filter((x) => x[0] === "start").length - n0, on: window.__R.on, ended, owned: window.__micOwned() };
  });
  rec("A mic stopped while it waited for Profe's voice is never started (no orphan session)", orphan.starts === 0 && !orphan.on && orphan.ended === 1 && !orphan.owned, JSON.stringify(orphan));
  const bg = await p.evaluate(async () => {
    const W = (ms) => new Promise((r) => setTimeout(r, ms)); const g = new window.__SRG(); g.lang = "es-US"; g.continuous = true; g.start(); await W(800); const on0 = window.__R.on;
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); await W(1600);
    const r = { on0, on: window.__R.on, owned: window.__micOwned() }; delete document.hidden; Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); return r;
  });
  rec("The mic closes when the app goes to the background", bg.on0 && !bg.on && !bg.owned, JSON.stringify(bg));

  // 2–5 intents and replies
  const I = await p.evaluate(() => { const f = (t) => { const x = window.__aiIntent(t); return x ? x.k + (x.key ? ":" + x.key : "") : null; };
    const o = {}; ["cómo me puedes me podrías repetir", "me lo puedes repetir por favor", "repítelo", "can you repeat that please", "otra vez",
      "Okay Can we speaking English please", "continues speaking English", "hablar inglés contigo", "ahora Yo quiero inglés", "No prefiero el inglés",
      "Kevin no hablo inglés muy bien entonces le quiere practicar inglés", "quiero ir otra vez a Toluca", "quiero repetir el examen", "no hablo inglés muy bien", "me gusta el inglés", "Qué es dele"].forEach((t) => { o[t] = f(t); }); return o; });
  rec("Repeat requests are recognised (incl. «cómo me puedes me podrías repetir»)", ["cómo me puedes me podrías repetir", "me lo puedes repetir por favor", "repítelo", "can you repeat that please", "otra vez"].every((t) => I[t] === "rep"), JSON.stringify(I));
  rec("«Speak English» requests become the English style", ["Okay Can we speaking English please", "continues speaking English", "hablar inglés contigo", "ahora Yo quiero inglés", "No prefiero el inglés"].every((t) => I[t] === "style:en"), JSON.stringify(I));
  rec("«quiere practicar inglés» is a request to learn English", I["Kevin no hablo inglés muy bien entonces le quiere practicar inglés"] === "learnEn", I["Kevin no hablo inglés muy bien entonces le quiere practicar inglés"]);
  rec("Statements are not requests («quiero ir otra vez…», «repetir el examen», «no hablo inglés», «me gusta el inglés»)", ["quiero ir otra vez a Toluca", "quiero repetir el examen", "no hablo inglés muy bien", "me gusta el inglés"].every((t) => I[t] !== "rep" && I[t] !== "style:en" && I[t] !== "learnEn"), JSON.stringify(I));
  const dele = await p.evaluate(() => { window.__vcOn = true; const a = window.__aiHandle("Qué es DELE"); window.__vcOn = false; const b = window.__aiHandle("¿qué es el DELE?"); return [a && a.reply, b && b.reply]; });
  rec("«¿Qué es DELE?» is the exam, said in Spanish in a call", /Diploma de Español como Lengua Extranjera/.test(dele[0] || "") && /Instituto Cervantes/.test(dele[0] || "") && /official Spanish exam/.test(dele[1] || ""), JSON.stringify(dele));
  const de = await p.evaluate(() => [window.__dropEcho("Toluca, ¿eh? Es una ciudad muy bonita. ¿La conoces bien?", "Toluca"), window.__dropEcho("¡Ah, sipal! ¿Quieres decir que sí, Kevin?", "sipal"), window.__dropEcho("¡Claro que sí, Kevin! Te lo explico.", "sí"), window.__dropEcho("Toluca, ¿eh?", "Toluca", true)]);
  rec("A short opener that only says the learner's word back is dropped (and a streamed one waits)", /^Es una ciudad/.test(de[0].trim()) && /^¿Quieres decir/.test(de[1].trim()) && /^¡Claro que sí, Kevin!/.test(de[2]) && de[3] === "", JSON.stringify(de));

  // in a call: repeat, English, learning English
  await p.evaluate(() => window.__setName("Kevin", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  await p.evaluate(() => window.__L.replies.push({ text: "Qué bien. ¿Qué te gusta hacer los fines de semana?" }));
  await H.say("estoy bien gracias"); await H.wait(1500); await listening();
  const n0 = (await H.reqs()).length;
  await H.say("cómo me puedes me podrías repetir"); await H.wait(2500); await listening();
  const rp = await p.evaluate(() => [].concat(window.__vitals()).filter((x) => /\[speak\]/.test(x)).slice(-2).join(" | "));
  rec("In a call «me podrías repetir» says Profe's last question again, with no AI request", (await H.reqs()).length === n0 && /fines de semana/.test(rp), rp);
  await H.say("Okay can we speak English please"); await H.wait(1500); await listening();
  const en1 = await p.evaluate(() => window.__vc.enOK());
  await H.say("me gusta leer libros"); await H.wait(1500); await listening();
  rec("A request for English lasts for the call (until they ask for Spanish)", en1 && (await p.evaluate(() => window.__vc.enOK())), en1);
  await H.say("solo en español por favor"); await H.wait(1500); await listening();
  rec("«solo en español» ends it", !(await p.evaluate(() => window.__vc.st.enStay)), "");
  await H.say("quiero practicar inglés"); await H.wait(2000); await listening();
  const le = await p.evaluate(() => [].concat(window.__vitals()).filter((x) => /\[speak\]/.test(x)).slice(-2).join(" | "));
  rec("«quiero practicar inglés»: Profe says he teaches Spanish and offers English explanations", /profesor de espa/.test(le), le);
  console.log((R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter(Boolean).length + "/" + R.length));
  process.exit(0);
})();
