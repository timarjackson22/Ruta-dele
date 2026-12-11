// v406 — from the Tab S9 FE call log of 10 Dec 21:50–22:05 (build 202612102347): «yo prefiere hablan toros» corrected to «Yo prefiero
// hablan toros»; the right retry «yo prefiero hablar contigo» marked not yet; «rompí / rompe» for «rompió» taken as a phone slip («All
// correct»); «vendrá» glossed «he or she will senses relating to literal movement»; English questions and «I'm changing topic» graded
// as tries; a usage question got the canned lesson.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 600))); };
  const H = await open(); const p = H.p;
  await p.evaluate(() => { window.__loadVerbs && window.__loadVerbs(); }); await H.wait(2500);
  const q = await p.evaluate(() => [window.__qf("yo prefiere hablan toros"), window.__qf("quiero comemos pizza"), window.__qf("prefiero el vino"), window.__qf("quiero hablar contigo")]);
  rec("After «prefiero» the next verb is the infinitive («hablan» → «hablar»)", /prefiero hablar toros/.test(q[0]) && /quiero comer pizza/.test(q[1]), q.join(" | "));
  rec("…no false correction («prefiero el vino», «quiero hablar contigo»)", !q[2] && !q[3], q.join(" | "));
  const s = await p.evaluate(() => [window.__coach.sndOk("alguien rompí la ventana de la cocina", "Alguien rompió la ventana de la cocina"), window.__coach.sndOk("alguien rompe la ventana de la cocina", "Alguien rompió la ventana de la cocina")]);
  rec("«rompí» / «rompe» for «rompió» is a real mistake, not the phone's slip", !s[0] && !s[1], JSON.stringify(s));
  const b = await p.evaluate(() => { const it = { dir: "en-es", src: "My colleague won't come in today because he's ill.", ans: ["Mi compañero no vendrá hoy porque está enfermo."] }; const D = { it, n: 1, tries: 0 }; const t = "mi compañero no puede venir hoy porque no saludarle"; return window.__trdT.brk(t, D, window.__ad.checkEs(t, it), 2).text; });
  rec("«vendrá» is «he or she will come»; «venir» is called the infinitive", /will come/.test(b) && !/senses|literal movement/.test(b) && /infinitive/.test(b), b);
  // in a call: translation practice, then an English question and a change of topic
  await p.evaluate(() => { window.__setName("Timar", true); });
  const said = async (text, ms) => { const n0 = (await H.tts()).length; await H.say(text); await H.wait(ms || 7000); return (await H.tts()).slice(n0).map((e) => e.text).join(" "); };
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click());
  for (let i = 0; i < 80 && (await p.evaluate(() => (document.getElementById("vcall") || {}).dataset?.state)) !== "listening"; i++) await H.wait(250);
  const e0 = await said("quiero practicar traduciendo oraciones", 9000);
  const e1 = await said("so what I was asking is if they use the perfect a lot in Latin America", 20000);
  rec("An English question during the practice is answered, not graded", !/to fix|doesn't fit|Try again/.test(e1), e1);
  const f1 = await said("puedes explicarme en Latinoamérica se usa mucho el perfecto", 20000);
  rec("«¿En Latinoamérica se usa mucho el perfecto?» gets the app's own answer (not the canned lesson)", /En Latinoamérica se usa más el pretérito/.test(f1) && !/Vamos a repasar el pretérito perfecto/.test(f1), f1);
  const e2 = await said("I'm changing topic Profe", 7000);
  rec("«I'm changing topic» ends the practice", /cambiamos de tema|change topic/i.test(e2) && !/to fix|doesn't fit/.test(e2), e2);
  const q2 = await p.evaluate(() => [window.__qf("el lugar es muy bonita también"), window.__qf("mi casa es muy bonito")]);
  rec("Adjectives agree with masculine nouns and after «mi» («el lugar es muy bonito», «mi casa es muy bonita»)", /lugar es muy bonito/.test(q2[0]) && /casa es muy bonita/.test(q2[1]), q2.join(" | "));
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
