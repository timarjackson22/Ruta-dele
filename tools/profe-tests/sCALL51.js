// v422 — S24 call log 13 Dec 23:29–23:47 (build v421): «the best» for «debes», «doctor» / «hacer una cita» marked wrong, «empezarás»
// for «When do you start…?», «tome» glossed as «that I take», «esta jarabe», «cómo se dice syrup» taken as a follow-up.
const { open } = require("./h.js");
(async () => { const H = await open(); const p = H.p; await H.wait(7500); let fails = 0;
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => { window.__explEs = 0; window.__store().region = "latam"; });
  const run = (s, it, lv) => p.evaluate(([s, it, lv]) => { window.__sttLast = null; const D = { it: Object.assign({ dir: "en-es" }, it), n: 1, tries: 0 }; const c = window.__coach.best(s, D.it); return c.ok ? "OK · " + (window.__trdHeardFix(s, c, D) || "") : window.__trdT.brk(c.heardAs || s, D, c, lv).text; }, [s, it, lv]);
  const ok = (n, c, t) => { console.log((c ? "PASS " : "FAIL ") + n + (c ? "" : "\n     " + t)); if (!c) fails++; };
  const C = { src: "You should make an appointment with the doctor (tú).", ans: ["Debes pedir cita con el médico", "Deberías pedir cita con el médico"] };
  let t = await run("the best hacer una cita con el doctor", C, 1);
  ok("«the best hacer una cita con el doctor» = «Debes pedir cita con el médico» (English sound, doctor, hacer una cita)", /^OK/.test(t), t);
  t = await run("debes pedir una cita con el doctor", C, 1); ok("«el doctor» = «el médico»", /^OK/.test(t), t);
  const J = { src: "When do you start the new job?", ans: ["¿Cuándo empiezas en el trabajo nuevo?"] };
  t = await run("cuándo empezarás el nuevo trabajo", J, 1); ok("«¿Cuándo empezarás el nuevo trabajo?» is right for «When do you start…?»", /^OK/.test(t), t);
  t = await run("cuándo empiezas el trabajo nuevo", J, 1); ok("«empiezas el trabajo» needs no «en»", /^OK/.test(t), t);
  const S = { src: "Take this syrup every eight hours.", ans: ["Tome este jarabe cada ocho horas"] };
  t = await run("tome esta jarabe cada 8 horas", S, 1);
  ok("«esta jarabe»: «jarabe» is masculine, so «este jarabe»", /«jarabe» is masculine, so it's «este jarabe»/.test(t) && !/also means/.test(t), t);
  ok("«tome» is the usted command, never «that I take»", /usted command: 'take'/.test(t) && !/that, I take/.test(t), t);
  const nf = await p.evaluate(() => { const D = { it: { src: "Take this syrup every eight hours.", ans: ["Tome este jarabe cada ocho horas"] }, fb: null }; D.fb = { said: "tome esta jarabe", bad: ["x"], at: Date.now(), it: D.it }; return window.__trdFollow ? window.__trdFollow(D, "tome esta estación cómo se dice syrup en español") : "n/a"; });
  ok("«¿cómo se dice syrup?» is not a follow-up about the correction", !nf, JSON.stringify(nf));
  console.log(fails ? "sCALL51: " + fails + " FAIL" : "sCALL51: ALL PASS"); await H.close(); process.exit(fails ? 1 : 0); })();
