// v461 (learner 29 Dec 09:08, two role-plays): an AI correction needs evidence the app can see itself; «ok» is not an answer; Profe says
// what the task is; the English under a correction is the app's own.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 900))); };
  const H = await open({ home: true }); const p = H.p; await H.wait(9000);
  await p.evaluate(() => { window.__hintOff = 0; window.__explEs = 0; window.__store().region = "latam"; window.__tsSet("noEnLine", false); try { window.__loadVerbs(); } catch (e) {} window.__verbForms(); }); await H.wait(3000);
  const BAD = [["ah recto dos cuadras", "recto dos cuadras", "recto a dos cuadras"], ["ah recto dos cuadras", "recto dos cuadras", "a dos cuadras"], ["voy al metro después al hotel", "después al hotel", "y después al hotel"], ["voy al metro después al hotel", "metro después", "metro y después"],
    ["no soy de Estados Unidos y Jamaica", "y Jamaica", "ni de Jamaica"], ["no soy de Estados Unidos y Jamaica", "y", "ni"], ["no soy de Estados Unidos y Jamaica", "soy", "no soy"], ["sí ah una más por favor", "ah", "a"], ["sí ah una más por favor", "ah una más", "a una más"], ["sí ah una más por favor", "sí", "sí a"],
    ["una bolsa por favor", "una bolsa", "la bolsa"], ["sí tengo", "tengo", "la tengo"], ["en efectivo", "en", "con"], ["dos cuadras", "cuadras", "calles"], ["mañana voy", "mañana", "el mañana"], ["café con leche", "con", "y"], ["quiero agua", "quiero", "quisiera un"], ["sí mucho", "mucho", "bastante"], ["el lunes trabajo", "trabajo", "yo trabajo"], ["voy a comprar pan leche", "pan leche", "pan y leche"], ["a las ocho", "a", "en"], ["veintitrés dólares", "dólares", "de dólares"]];
  const OK = [["hola buenas sí encontró", "encontró", "encontré", "encontré"], ["hola buenas sí encontró", "encontró", "lo encontré", "encontré"], ["mañana voy el banco", "voy el", "voy al"], ["yo sueño de mi casa", "de", "con"], ["creo es bueno", "creo es", "creo que es"], ["yo levanto a las siete", "levanto", "me levanto"], ["la casa blanco es grande", "blanco", "blanca"], ["mi hermana es cansada", "es", "está"], ["hablo español bueno", "bueno", "bien"], ["quiero un sanwichito glorp", "glorp", "pan"], ["ayer yo como pizza", "como", "comí"], ["nosotros tiene hambre", "tiene", "tenemos"], ["yo gusto el café", "yo gusto", "me gusta"]];
  const A = await p.evaluate(([B, O]) => ({ b: B.filter(([t, f, r]) => window.__fxFit({ from: f, to: r }, t)).map(String), o: O.filter(([t, f, r, w]) => { const x = window.__fxFit({ from: f, to: r }, t); return !x || (w && x.to !== w); }).map(String) }), [BAD, OK]);
  rec("AI corrections with no evidence are dropped (" + BAD.length + ")", !A.b.length, A.b.join(" | ")); rec("real mistakes still pass (" + OK.length + ")", !A.o.length, A.o.join(" | "));
  // every model answer of every role-play: joining, fillers and commas never make a mistake
  const M = await p.evaluate(() => { const bad = []; let n = 0; window.__rpAll().forEach((r) => r.steps.forEach((s) => { const w = s.model.replace(/[¿?¡!.,;:]/g, "").split(" "); for (let i = 1; i < w.length; i++) ["y", "ni", "a", "la", "lo", "pero"].forEach((c) => { if (c === "a" ) return; n++; if (window.__fxFit({ from: w[i - 1] + " " + w[i], to: w[i - 1] + " " + c + " " + w[i] }, w.join(" "))) bad.push(w.join(" ") + " +" + c); }); })); return { n, bad }; });
  rec("nothing small is ever added to a right answer (" + M.n + ")", !M.bad.length, M.bad.length + ": " + M.bad.slice(0, 6).join(" | "));
  // the two role-plays again, with the AI answering as it did
  await p.evaluate(() => { window.__tsSet("groqKey", "gsk_test"); window.__fxItems = []; window.__fxFetch = async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify({ issues: window.__fxItems }) } }] }) }); });
  const I = (wrong, right) => [{ wrong, right, es: "x", en: "x", hint_es: "¿Qué letra falta?", hint_en: "Which letter is missing?" }];
  const at = () => p.evaluate(() => ({ step: window.__rpAt().step, sc: window.__rpAt().sc, c: ((document.querySelector("#tutor .psfb") || {}).textContent || ""), m: window.__tc().msgs.slice(-1)[0] }));
  const say = async (t, items, ms) => { await p.evaluate((x) => { window.__fxItems = x; window.__fxQ.text = ""; }, items || []); await p.fill("#pr-input", t); await p.press("#pr-input", "Enter"); await H.wait(ms || 1500); return at(); };
  const start = async (t) => { await p.evaluate((t) => window.__startRp(window.__rpAll().find((r) => r.t === t && r.lvl === "a1").id), t); await H.wait(900); };
  await start("¿Dónde está?"); let c = await say("permiso dónde está el metro"); rec("step 1", c.step === 1, JSON.stringify(c));
  c = await say("ah recto dos cuadras", I("recto dos cuadras", "a dos cuadras")); rec("«ah, recto dos cuadras» is right", c.step === 2 && c.sc === 2, JSON.stringify(c));
  c = await say("Ok."); rec("«Ok.» is not a wrong answer: Profe says the task", c.step === 2 && /Ask if it's far/.test(c.c) && !/Casi/.test(c.c), JSON.stringify(c));
  c = await say("está lejos"); rec("and nothing is lost", c.step === 3 && c.sc === 3, JSON.stringify(c)); rec("the English under it is the app's own", /^No, it's close\. It's five minutes/.test(c.m.en), JSON.stringify(c.m));
  await say("hay un autobús"); c = await say("voy al metro después al hotel", I("después", "y después")); rec("«voy al metro, después al hotel» is right", c.step === 5, JSON.stringify(c));
  await say("Hotel Central"); await say("sí yo tengo una"); c = await say("no soy de Estados Unidos y Jamaica", I("y Jamaica", "ni de Jamaica")); rec("«No, soy de Estados Unidos y Jamaica» is right", c.step === 8 && c.sc === 8, JSON.stringify(c));
  await start("En el supermercado"); c = await say("hola buenas si encontró", I("encontró", "lo encontré")); rec("«encontró» for «encontré»: a true hint of the app's own", c.step === 0 && /who is doing it/.test(c.c) && !/encontré/.test(c.c), JSON.stringify(c)); rec("its English is not machine-made", c.m.en === "Say it again.", JSON.stringify(c.m));
  c = await say("hola buenas sí yo encontré toros", [], 3500); rec("the verb put right in their own words counts", c.step === 1 && c.sc === 1, JSON.stringify(c));
  await say("sí una bolsa por favor"); await say("no no tengo"); c = await say("sí ah una más por favor", I("ah una más", "a una más")); rec("«sí, ah, una más» is right", c.step === 4 && c.sc === 4, JSON.stringify(c));
  await say("sí por favor"); c = await say("Sí, gracias. Está bien."); rec("yes where the task says no: Profe says so", c.step === 5 && /good Spanish/.test(c.c) && /to say «?no»?/.test(c.c), JSON.stringify(c));
  c = await say("no gracias está bien"); rec("then right", c.step === 6, JSON.stringify(c));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED"); await H.b.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
