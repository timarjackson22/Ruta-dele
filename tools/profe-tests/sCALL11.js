// v353 — from the S24 Session vitals of 6 Dec (19:06–19:27): the checker caught none of the learner's mistakes («mi amigos»,
// «un clase», «yo hacer», «mi barrio es en», «es demasiado caliente»…), «Hola profe soy timer» was greeted as «timer», a scrap («ba»)
// heard after the app came back became a turn, and the panel mic closed after «necesito» (the rest became the next answer).
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 500))); };
  const H = await open({ hash: "#inicio", home: true }); const p = H.p;
  await p.evaluate(() => window.__loadVerbs()); await H.wait(300);
  const C = [["yo tengo Junior con mi amigos", "mis amigos"], ["sí un clase", "una clase"], ["a veces también yo hacer ejercicio", "yo hago"], ["mi barrio es en Panamá", "está en"], ["más tarde es demasiado caliente para mí", "hace demasiado calor"],
    ["y yo trato descansar mucho", "trato de descansar"], ["10 y medio de la mañana", "y media"], ["voy a cortar mi pelo", "cortarme el pelo"], ["yo no me gustó mucho", "a mí no me gustó"], ["Tengo una problema con la casa", "un problema"], ["Me gustan los ciudades grandes", "las ciudades"]];
  const out = await p.evaluate((C) => C.map(([s]) => window.__qf(s)), C);
  const miss = C.filter((c, k) => !out[k].includes(c[1])).map((c, k) => c[0] + " → " + out[C.indexOf(c)]);
  rec("The checker now catches the learner's mistakes from the log (agreement, yo + infinitive, ser/estar for places, weather, tratar de, y media, cortarme el pelo, a mí me gustó)", !miss.length, miss.join(" | "));
  const ok = await p.evaluate(() => ["Los jueves juego al fútbol con mis compañeros.", "Tengo unos amigos colombianos y unas amigas mexicanas.", "Nos vemos el viernes a las ocho.", "La fiesta es en mi casa.", "El café está caliente.", "Sí, se la envío hoy.", "Las Galápagos son preciosas.", "A la postre resultó rentable.", "Mi mano está fría.", "El problema es el clima.", "Un día fuimos al mediodía."].map((s) => [s, window.__qf(s)]).filter((x) => x[1]));
  rec("…and leaves correct Spanish alone (los jueves, unas amigas, a las ocho, «la fiesta es en», «el café está caliente», «se la envío», names, idioms, el problema, el día)", !ok.length, JSON.stringify(ok));
  const nm = await p.evaluate(() => { const a = window.__vcNameFrom("Hola profe soy timer"), s1 = window.__vcNameFrom.sure; window.__sttLast = { at: Date.now(), alts: ["Hola profe soy timer", "Hola profe soy timar"], heard: "Hola profe soy timer" };
    const b = window.__vcNameFrom("Hola profe soy timer"), s2 = window.__vcNameFrom.sure; window.__sttLast = null; const c = window.__vcNameFrom("hola profe me llamo ana"); return { a, s1, b, s2, c }; });
  rec("Names: «Hola profe soy timer» is a name answer (not sent to the AI); with the phone's alternative «timar» it becomes «Timar», to be confirmed; «hola profe me llamo ana» → Ana", nm.a === "Timer" && nm.s1 === false /* v388: an English word as a name is checked first */ && nm.b === "Timar" && nm.s2 === false && nm.c === "Ana", JSON.stringify(nm));
  // panel mic: «necesito» then the phone ends the session → it listens on and joins the rest
  await p.evaluate(() => { window.__got = []; window.__listen((t) => window.__got.push(t)); }); await H.wait(400);
  await p.evaluate(() => window.__say("necesito")); await H.wait(200); await p.evaluate(() => window.__sttEnd("no-speech")); await H.wait(700);
  const mid = await p.evaluate(() => window.__got.slice());
  await p.evaluate(() => window.__say("dos panes por favor")); await H.wait(4600);
  const got = await p.evaluate(() => window.__got.slice());
  rec("Panel mic: after «necesito» the phone's session ended, but the answer isn't sent yet; the next words join it («necesito dos panes por favor»)", !mid.length && got.length === 1 && /necesito dos panes por favor/.test(got[0]), JSON.stringify({ mid, got }));
  await p.evaluate(() => { window.__got = []; window.__listen((t) => window.__got.push(t)); }); await H.wait(400);
  await p.evaluate(() => window.__say("quiero")); await H.wait(200); await p.evaluate(() => window.__sttEnd("no-speech")); for (let k = 0; k < 4; k++) { await H.wait(1500); if (await p.evaluate(() => window.__got.length)) break; await p.evaluate(() => window.__sttEnd("no-speech")); } await H.wait(1500);
  const lone = await p.evaluate(() => window.__got.slice());
  rec("…and if nothing more comes, what was said is still sent", lone.length === 1 && /quiero/.test(lone[0]), JSON.stringify(lone));
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
