// v401 — S24 call log 10 Dec 11:52–12:05 (build v400): valid answers marked wrong («tienes que lavarte…», «el correo electrónico»,
// «en cinco años»), a superlative in the English word order not flagged, choppy right-items, «All correct» in the Spanish voice.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const H = await open(); const p = H.p; await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => { window.__explEs = 0; window.__store().region = "latam"; });
  const chk = (said, it) => p.evaluate(([s, it]) => { const r = window.__ad.checkEs(s, Object.assign({ dir: "en-es" }, it)); return { ok: r.ok, issues: r.issues.map((x) => x.type + ":" + (x.l || "") + ">" + (x.a || "")), usage: r.usage }; }, [said, it]);
  const WASH = { src: "You have to wash your hands before eating.", ans: ["Hay que lavarse las manos antes de comer."] };
  let r = await chk("tienes que lavarte las manos antes de comer", WASH);
  rec("«Tienes que lavarte las manos antes de comer» is right for «You have to wash your hands…»", r.ok && /tienes que/.test(r.usage.join(" ")), JSON.stringify(r));
  r = await chk("debes lavarte las manos antes de comer", WASH); rec("…and «debes lavarte…»", r.ok, JSON.stringify(r));
  const MAIL = { src: "They have already written the email.", ans: ["Ya han escrito el correo."] };
  r = await chk("ya escribieron el correo electrónico", MAIL); rec("«ya escribieron el correo electrónico» is right (LatAm preterite, «correo electrónico» = email)", r.ok, JSON.stringify(r));
  r = await chk("ya han escrito el email", MAIL); rec("…and «el email»", r.ok, JSON.stringify(r));
  const CO = { src: "In five years I'll have my own company.", ans: ["Dentro de cinco años tendré mi propia empresa."] };
  r = await chk("en 5 años tendré mi propia empresa", CO); rec("«en 5 años tendré mi propia empresa» is right, with a note on «dentro de»", r.ok && /dentro de/.test(r.usage.join(" ")), JSON.stringify(r));
  r = await chk("dentro de cinco años tendré una empresa propia", CO); rec("…and «una empresa propia»", r.ok, JSON.stringify(r));
  const DR = { src: "It's the prettiest dress in the shop.", ans: ["Es el vestido más bonito de la tienda."] };
  r = await chk("es el más bonito vestido de la tienda", DR); rec("«el más bonito vestido» is flagged: the noun comes before «más»", !r.ok && r.issues.some((x) => /^suporder/.test(x)), JSON.stringify(r));
  const brk = (said, it) => p.evaluate(([s, it]) => { const D = { it: Object.assign({ dir: "en-es" }, it), n: 1, tries: 0 }; const c = window.__ad.checkEs(s, D.it); return window.__trdT.brk(s, D, c, 1).text; }, [said, it]);
  let t = await brk("es el más bonito vestido de la tienda", DR);
  rec("…and the breakdown says so", /noun comes first/.test(t), t);
  t = await brk("en 5 años tendré una empresa mío", CO);
  rec("«una empresa mío»: «mío» after a noun is 'of mine'; 'my own' is «mi propia»", /of mine/.test(t) && /propia/.test(t), t);
  rec("Right items are short: «tendré», then its meaning and tense in English (no «is «tener» in the future, the «yo» form»)", /«tendré», I will have, the future/.test(t) && !/the «yo» form/.test(t), t);
  t = await brk("tienes que la vas las manos antes comer", { src: "You have to wash your hands before eating.", ans: ["Hay que lavarse las manos antes de comer."] });
  rec("Nouns: «las manos», feminine plural (not «las manos, manos is feminine plural, so las»)", /«las manos», feminine plural/.test(t) && !/so «las»/.test(t), t);
  t = await p.evaluate(() => window.__trdT.good(["que", "estás", "haciendo"], ["qué", "estás", "haciendo"], [{ op: "eq", a: "qué", l: "que" }, { op: "eq", a: "estás", l: "estás" }, { op: "eq", a: "haciendo", l: "haciendo" }]).join(" | "));
  rec("«estás» is 'you are', never 'you are present'", /you are/.test(t) && !/present\b(?!,)/.test(t.replace(/the present/g, "")), t);
  // voices: «¡Excelente! All correct.» — the praise Spanish, «All correct» English
  const parts = await p.evaluate(() => { window.__trdT && 0; const PZ = { G: "", T: "" }; const mk = window.__trdMarkT || null; return null; });
  const cl = await p.evaluate(() => { const s = "¡Excelente! All correct. «estás», you are, the present. Next one: «Hola»."; try { window.__trdMarkTest(s); } catch (e) {} return window.__knownSay ? window.__knownSay.parts.map((x) => x[0] + "=" + (x[1] ? "es" : "en")).join(" | ") : ""; });
  rec("«¡Excelente!» in the Spanish voice, «All correct.» in the English one", /¡Excelente!=es/.test(cl) && /All correct\.=en/.test(cl), cl);
  // second log (12:09–12:21): no correction all call; «Dame otro oración»; «the conversa…»; «fue muy exitosa» for «cosechó un éxito rotundo»
  const qf = (x) => p.evaluate((x) => window.__qf(x), x);
  rec("«siento súper cansado» → «me siento»", /me siento/.test(await qf("siento súper cansado")), await qf("siento súper cansado"));
  rec("«no sabía si está haciendo errores» → «cometiendo»", /cometiendo/.test(await qf("no sabía si está haciendo errores")), await qf("no sabía si está haciendo errores"));
  rec("«podemos hablar la comida sabroso» → «de la comida», «sabrosa»", /de la/.test(await qf("podemos hablar la comida sabroso")) && /sabrosa/.test(await qf("podemos hablar la comida sabroso")), await qf("podemos hablar la comida sabroso"));
  rec("«la película fue muy exitoso» → «exitosa»", /exitosa/.test(await qf("la película fue muy exitoso en el festival")), await qf("la película fue muy exitoso en el festival"));
  const okS = ["me siento súper cansado", "lo siento mucho", "hablamos español en casa", "podemos hablar de la comida sabrosa", "la película fue muy exitosa", "cometí muchos errores", "hace mucho calor"];
  const fp = []; for (const x of okS) { const f = await qf(x); if (f) fp.push(x + " → " + f); }
  rec("…and correct sentences are left alone", !fp.length, fp.join(" | "));
  const ii = (x) => p.evaluate((x) => JSON.stringify(window.__aiIntent(x)), x);
  rec("«cuando estoy hablando en la manera incorrecta puedes corregirme» is a request to be corrected", /"cm"/.test(await ii("cuando estoy hablando en la manera incorrecta puedes corregirme")), await ii("cuando estoy hablando en la manera incorrecta puedes corregirme"));
  rec("…«deja de corregirme» is the opposite", /"cl"/.test(await ii("deja de corregirme")), await ii("deja de corregirme"));
  const FILM = { src: "The film was a resounding success at the festival.", ans: ["La película cosechó un éxito rotundo en el festival."] };
  r = await chk("la película fue muy exitosa en el festival", FILM); rec("«La película fue muy exitosa en el festival» is right", r.ok, JSON.stringify(r));
  r = await chk("la película tuvo un gran éxito en el festival", FILM); rec("…and «tuvo un gran éxito»", r.ok, JSON.stringify(r));
  t = await brk("el película fue muy exitosa en el festival", FILM); rec("…«exitosa» is never «should match película, which is masculine»", !/which is masculine/.test(t), t);
  // in a call: «dame otra oración» and «volvamos a la conversación»
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  await H.say("quiero practicar traduciendo oraciones"); await H.wait(9000);
  await p.evaluate((it) => { window.__coach.set(it); const D = window.__coach.trd(); D.tries = 0; D.retry = 0; D.chunk = null; D.done = 0; }, FILM);
  await listening(); let n0 = (await H.tts()).length; await H.say("dame otra oración"); await H.wait(7000);
  let a = (await H.tts()).slice(n0).map((e) => e.text).join(" | ");
  rec("«Dame otra oración» moves on to another sentence", /another one|Claro, otra/.test(a) && !/cut off|not sure that was/.test(a), a);
  await listening(); n0 = (await H.tts()).length; await H.say("volvamos a la conversación"); await H.wait(7000);
  a = (await H.tts()).slice(n0).map((e) => e.text).join(" | "); const dn = await p.evaluate(() => { const D = window.__coach.trd(); return !D || !!D.done; });
  rec("«volvamos a la conversación» ends the translation practice", dn && !/piece by piece|to fix/.test(a), a);
  console.log((R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length)); await H.close(); process.exit(0);
})();
