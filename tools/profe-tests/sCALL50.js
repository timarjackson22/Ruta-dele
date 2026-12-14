// v421 — S24 call log 13 Dec 22:50–22:54 (build v420): the learner's name was «corrected» by the AI («me llamo timar» → «Se dice:
// me llamo amar», «Mi nombre es tu nombre o di tu nombre»), a lost answer to «¿Te llamas Timer?» was taken as yes, an English
// «My name is tomore» renamed him, the AI asked his name again, and «es correcto» / «my real name is…» were graded as retries.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 500))); };
  const H = await open(); const p = H.p;
  await p.evaluate(() => { window.__setName(""); localStorage.removeItem("ruta-dele-tutor-v1"); }); await H.wait(800);
  const u = await p.evaluate(() => { const ai = [{ from: "Me llamo timar", to: "Me llamo amar", es: "x" }, { from: "Mi nombre es timar", to: "Mi nombre es tu nombre o di tu nombre", es: "x" }];
    return { en: [window.__vcNameEn("Timer"), window.__vcNameEn("Tomore"), window.__vcNameEn("Timar"), window.__vcNameEn("Peter")] }; });
  rec("Name guesses that look English (Timer, Tomore) are flagged; Timar, Peter are not", u.en[0] && u.en[1] && !u.en[2] && !u.en[3], JSON.stringify(u));
  const c = await p.evaluate(() => { const f = (t, x) => window.__cx.items(t, x).map((i) => i.from + "→" + i.to);
    return { a: f("me llamo timar", [{ from: "Me llamo timar", to: "Me llamo amar" }]), b: f("Mi nombre es timar", [{ from: "Mi nombre es timar", to: "Mi nombre es tu nombre o di tu nombre" }]), c: f("Me llamo timar", [{ from: "Me llamo timar", to: "Me llamo tu nombre real" }]), d: f("mi madre son alta", []) }; });
  rec("The AI's «corrections» of the learner's name are dropped (amar, tu nombre, tu nombre real)", !c.a.length && !c.b.length && !c.c.length, JSON.stringify(c));
  rec("…real mistakes still corrected («mi madre son» → es)", c.d.length >= 1, JSON.stringify(c));
  const lis = async () => { for (let i = 0; i < 80 && (await p.evaluate(() => (document.getElementById("vcall") || {}).dataset?.state)) !== "listening"; i++) await H.wait(250); await H.wait(1700); };
  const said = async (text, ms) => { await lis(); const n0 = (await H.tts()).length; await H.say(text); await H.wait(ms || 6000); return (await H.tts()).slice(n0).map((e) => e.text).join(" "); };
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click());
  for (let i = 0; i < 80 && (await p.evaluate(() => (document.getElementById("vcall") || {}).dataset?.state)) !== "listening"; i++) await H.wait(250);
  const g1 = await said("me llamo Timar", 7000);
  rec("«me llamo Timar» → greeted", /Mucho gusto, Timar/.test(g1), g1);
  const g2 = await said("me llamo timar", 7000);
  rec("Saying the same name again is acknowledged, never corrected", /Timar/.test(g2) && !/corrección|Se dice/.test(g2), g2);
  const g3 = await said("my name is tomore", 7000);
  rec("An English «my name is tomore» is checked («¿Te llamas Tomore?»), not taken", /¿Te llamas Tomore\?/.test(g3) && !/Perdona, Tomore!/.test(g3), g3);
  const g4 = await said("no, me llamo Timar", 7000);
  rec("…and «me llamo Timar» answers it", /Timar/.test(g4), g4);
  rec("The session name stays Timar", (await p.evaluate(() => window.__pvTSname ? window.__pvTSname() : "")) === "Timar");
  const d = await p.evaluate(() => { window.__cx.reset(); window.__cx.start("mi madre son alta", window.__cx.items("mi madre son alta", []), "chat"); const r1 = window.__cx.reply("es correcto"); const on1 = window.__cx.on();
    window.__cx.start("mi madre son alta", window.__cx.items("mi madre son alta", []), "chat"); const r2 = window.__cx.reply("mi madre es alta"); window.__cx.reset(); return { r1: r1 && r1.parts.map((x) => x[0]).join(" "), on1, r2: r2 && r2.parts.map((x) => x[0]).join(" ") }; });
  rec("«es correcto» during a correction: Profe agrees and drops it; the right retry is still praised", /Tienes razón/.test(d.r1) && !d.on1 && !/Tienes razón/.test(d.r2), JSON.stringify(d));
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
