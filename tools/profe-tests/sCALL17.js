// v377 — from the S24 call log of 7 Dec 2026 21:10–21:15 (build 202612080126, Timar):
// 1. «puedo hablar sobre congregaciones» / «no conjugaciones» were flagged as misheard (real words; plurals weren't known).
// 2. Profe's own question, heard while he spoke, arrived after the phone's «speech end» and was answered as Timar's turn.
// 3. Verb drill: «viví» came back as «Bibi» (b = v in Spanish) and was marked wrong; «hablo» for a spoken «habló» got «Cuidado con el acento».
// 4. «yo didí» during the drill went to the AI («¿Quieres decir…?») instead of being graded.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 600))); };
  const H = await open(); const p = H.p;
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const vit = () => p.evaluate(() => [].concat(window.__vitals()).join("\n"));
  const said = async (fn, ms) => { await listening(); const n = (await H.tts()).length; await fn(); await H.wait(ms || 6000); return (await H.tts()).slice(n).map((e) => e.text).join(" "); };

  const G = await p.evaluate(() => { const g = window.__garbled; return { no: ["no conjugaciones", "las conjugaciones", "me gustan las canciones", "hablamos rápidamente", "Sí normalmente fue fin de semana", "me gusta atléticos"].map((t) => g(t)), yes: ["verboscango canciones", "sí networld"].map((t) => g(t)) }; });
  rec("Real words with endings are not «misheard» (conjugaciones, rápidamente, fin de semana, atléticos); nonsense still is", G.no.every((x) => !x) && G.yes.every(Boolean), JSON.stringify(G));
  const S = await p.evaluate(() => { const f = window.__drSnd; return [f("Bibi") === f("viví"), f("vera") === f("verá"), f("hablo") === f("habló"), f("ceno") === f("seno"), f("cené") !== f("comí")]; });
  rec("Answers are compared by sound: b = v, accents, c = s", S.every(Boolean), JSON.stringify(S));

  const E = await p.evaluate(() => (window.__eotFast = 0, { c1: window.__vcEot("sí", true), r1: window.__endWait("sí"), c2: window.__vcEot("me gusta la playa porque", true), r2: window.__endWait("me gusta la playa porque"), c3: window.__vcEot("Me gusta mucho la playa de Negril.", true) }));
  await p.evaluate(() => { window.__eotFast = 1; });
  rec("Unfinished answers get as much time as role-plays (≥ 5 s); finished ones end after 2 s (v410: the learner found calls too slow)", E.c2 >= E.r2 && E.c2 >= 5000 && E.c1 >= 1800 && E.c1 <= 2100 && E.c3 >= 1800 && E.c3 <= 2100, JSON.stringify(E));
  const F = await p.evaluate(() => [window.__fixOwn("¡Claro! Por ejemplo, yo me gusta el fútbol. ¿Qué te gusta a ti?"), window.__fixOwn("Me gusta mucho que te guste montar bicicleta. Es una actividad muy sana."), window.__qf("Yo me gusta el fútbol.")]);
  rec("Profe's own Spanish is corrected before it is spoken («yo me gusta» → «a mí me gusta», never «me gusto»); correct Spanish is untouched", /a mí me gusta el fútbol/.test(F[0]) && !/gusto/.test(F[0]) && F[1] === "Me gusta mucho que te guste montar bicicleta. Es una actividad muy sana." && /a mí me gusta/.test(F[2]), JSON.stringify(F));
  const BG = await p.evaluate(async () => { const W = (ms) => new Promise((r) => setTimeout(r, ms)); Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
    const n0 = window.__R.log.filter((x) => x[0] === "start").length; const g = new window.__SRG(); g.lang = "es-US"; let err = ""; g.onerror = (e) => { err = e.error; }; g.start(); await W(600);
    const r = { starts: window.__R.log.filter((x) => x[0] === "start").length - n0, err }; Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); return r; });
  rec("No mic start is allowed while the app is in the background", BG.starts === 0 && BG.err === "aborted", JSON.stringify(BG));
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  const s1 = await said(() => H.say("quiero practicar vivir"), 8000);
  const ans = await p.evaluate(() => window.__drill() && window.__drill().q.ans);
  const sound = String(ans || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/v/g, "B").replace(/b/g, "v").replace(/B/g, "b");
  const s2 = await said(() => H.say(sound), 6000);
  rec("A spoken drill answer that sounds right counts («" + ans + "» heard as «" + sound + "»), with no accent remark", !!ans && !/^Casi/.test(s2.trim()) && !/Cuidado con el acento/.test(s2) && /counted as|heard by sound as/.test(await vit()), s1 + " || " + s2);
  // short repeats («Yo quiero practicar.» ×5, «¡Órale!» ×3)
  await p.evaluate(() => { window.__tPush("a", "¡Órale! Yo quiero practicar. ¿Qué te gusta hacer?"); });
  const DR = await p.evaluate(() => window.__dropRepeat("¡Órale! Yo quiero practicar. Me parece muy bien, Timar."));
  rec("A short sentence Profe just said («¡Órale!», «Yo quiero practicar.») is not said again", DR.trim() === "Me parece muy bien, Timar.", DR);
  // a garbled answer in the drill goes to the drill, not the AI
  const n0 = (await H.reqs()).length;
  const s3 = await said(() => H.say("yo didí"), 6000);
  rec("A misheard answer during a drill is graded by the drill (no AI request, no «¿Quieres decir…?»)", (await H.reqs()).length === n0 && /Casi|La respuesta es|No te he oído bien/.test(s3) && !/Quieres decir/.test(s3), s3);
  await said(() => H.say("terminamos"), 5000);

  // Profe's question heard while he spoke, delivered after the phone's «speech end»
  await listening();
  await p.evaluate(() => { window.__L.replies.push({ text: "Eso es muy importante. ¿Te gustaría practicar conjugando algunos verbos juntos?" }); window.__tsSet && window.__tsSet("vc_barge", "on"); });
  await H.say("conjugación de verbos");
  await p.waitForFunction(() => window.__R.on && window.__vc.state() === "speaking", null, { timeout: 15000 }).catch(() => {});
  await p.evaluate(() => window.__astt.ev("speech", "start", window.__R.sid));
  await p.waitForFunction(() => window.__vc.state() !== "speaking", null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => window.__astt.ev("speech", "end", window.__R.sid));
  const n1 = (await H.reqs()).length;
  await H.wait(1900);
  await p.evaluate(() => window.__astt.ev("final", "te gustaría practicar conjugando algunos verbos juntos", window.__R.sid));
  await H.wait(5000);
  const v = await vit();
  rec("Profe's own question, delivered after «speech end», is not answered as the learner's turn", (await H.reqs()).length === n1 && !/\(call\) te gustaría practicar conjugando/.test(v), v.split("\n").filter((l) => /gustaría practicar|Profe's/.test(l)).slice(-4).join(" | "));
  // the real wait, end to end: a short answer is not answered within 2.5 s
  await p.evaluate(() => { window.__eotFast = 0; window.__L.replies.push({ text: "Muy bien. ¿Y qué más?" }); }); await listening();
  const n2 = (await H.reqs()).length; await H.say("me gusta mucho la playa");
  await H.wait(1500); const early = (await H.reqs()).length - n2; await H.wait(4000); const late = (await H.reqs()).length - n2;
  rec("End to end: after a finished sentence the call waits ~2 s (no reply within 1.5 s, a reply after)", early === 0 && late === 1, JSON.stringify({ early, late }));
  const ok = R.filter(Boolean).length; console.log(ok === R.length ? "ALL " + R.length + " PASS" : (R.length - ok) + " FAILED of " + R.length);
  process.exit(0);
})();
