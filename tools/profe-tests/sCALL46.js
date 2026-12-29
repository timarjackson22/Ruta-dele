// v416 — Tab S9 FE call log 12 Dec 21:32–21:47 (build v415, Gemma, translation practice). Learner: «really need more accuracy in the
// corrections. It is not open to alternatives and some of the statements being made in corrections are off… can't have the tool
// giving bad grammar advice». Every correction must be a TRUE statement; answers that mean the same are right.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 600))); };
  const H = await open(); const p = H.p; const errs = []; p.on("pageerror", (e) => errs.push(e.message)); await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => { window.__explEs = 0; window.__store().region = "latam"; });
  // the call grades through coach.best (the phone's tries), then explains with the breakdown
  const brk = (s, it, lv) => p.evaluate(([s, it, lv]) => { window.__sttLast = null; const D = { it: Object.assign({ dir: "en-es" }, it), n: 1, tries: 0 }; const c = window.__coach.best(s, D.it);
    return c.ok ? "OK " + (c.usage || []).join(" ") : window.__trdT.brk(c.heardAs || s, D, c, lv || 1).text.replace(/[-]/g, ""); }, [s, it, lv]);
  const CALL = { src: "I'll call you tomorrow.", ans: ["Te llamaré mañana."] }, WORK = { src: "We will have to work on Saturday.", ans: ["Tendremos que trabajar el sábado."] };
  const FILM = { src: "We stayed at home and watched a film.", ans: ["Nos quedamos en casa y vimos una película."] }, WATER = { src: "You have to rest and drink lots of water.", ans: ["Tienes que descansar y beber mucha agua."] };
  const HOTEL = { src: "They are staying at a hotel in the centre.", ans: ["Se están alojando en un hotel del centro."] };
  let t = await brk("te llamaré en la mañana", CALL);
  rec("«te llamaré en la mañana»: the whole answer is graded (not its tail «la mañana»), «llamaré» is right, «en la mañana» = 'in the morning'", /llamaré/.test(t) && /in the morning/.test(t) && !/add the word for 'I will call'/.test(t), t);
  t = await brk("lo llamaré mañana", CALL); rec("«lo llamaré mañana» (usted) is right, with a note", /^OK .*usted/.test(t), t);
  t = await brk("tenemos que trabajar el sábado", WORK); rec("the present for a planned future is right («tenemos que trabajar el sábado»), with a note", /^OK .*planned/.test(t), t);
  t = await brk("quedamos el casa y miramos la película", FILM);
  rec("«quedamos» without «nos»: quedarse needs «nos» (never «add the word for 'us'»), and «quedamos» is not praised", /quedarse.*needs «nos»/.test(t) && !/word for 'us'/.test(t) && !/«quedamos», we stayed/.test(t), t);
  rec("…«miramos» is accepted for «watched»", /miramos» works too/.test(t), t);
  t = await brk("nos quedamos en casa y vimos la película", FILM);
  rec("«la película» for «a film» is the article (the / a), never «película is feminine, so una»", /«una película» here, not «la película»: «una» means 'a', «la» means 'the'/.test(t) && !/feminine, so it's «una película», not «la/.test(t), t);
  t = await brk("nos quedamos en casa y vimos un película", FILM); rec("«un película» IS a gender mistake, said so", /feminine, so it's «una película»/.test(t), t);
  t = await brk("nos quedamos en casa y miramos una película", FILM); rec("«miramos una película» is right, the note makes sense", /^OK .*mirar/.test(t) && !/«long»|right sense/.test(t), t);
  t = await brk("tienes que descansar y tomar mucho agua", WATER);
  rec("«mucho agua»: «agua» is feminine (el agua), so «mucha» — never «mucho isn't a Spanish form»", /agua» is feminine/.test(t) && !/isn't a Spanish form/.test(t), t);
  rec("…«tomar» for drinks is not called a mistake", !/tomar» means 'to take'/.test(t), t);
  t = await brk("tienes que descansar y tomar mucha agua", WATER); rec("«tomar mucha agua» is right", /^OK/.test(t), t);
  t = await brk("están quedando en el hotel en la ciudad", HOTEL);
  rec("«están quedando»: quedarse needs «se» (never «we need the word for 'himself, herself'» or 'housing')", /quedarse.*needs «se»/.test(t) && !/himself|housing/.test(t), t);
  rec("…«el hotel» for «a hotel»: «un hotel», not «el hotel» (never «English can leave out the»)", /«un hotel» here, not «el hotel»/.test(t) && !/leave out 'the'/.test(t), t);
  for (const s of ["están quedando en un hotel del centro", "están alojando en un hotel del centro", "alojan en un hotel del centro", "quedándoles en un hotel del centro"]) { t = await brk(s, HOTEL); rec("v456: «" + s + "» lost its «se», so it is not right", !/^OK/.test(t), t); }
  t = await brk("quedándoles están quedándoles en un hotel en la ciudad", HOTEL, 2);
  rec("«quedándoles»: the pronoun is wrong, quedarse takes «se» («quedándose»)", /quedándoles» ends in «les».*quedándose/.test(t), t);
  rec("…no invented «la centro»", !/la centro/.test(t), t);
  rec("…«la ciudad» is 'the city', never 'the, or it / her'", !/it \/ her/.test(t), t);
  for (const s of ["se están quedando en un hotel en el centro", "están quedándose en un hotel del centro", "se quedan en un hotel en el centro", "se están hospedando en un hotel del centro"]) { t = await brk(s, HOTEL); rec("«" + s + "» is right (quedarse / hospedarse = alojarse; en el centro = del centro; the simple present)", /^OK/.test(t), t); }
  // cómo se dice of a Spanish word Profe had just said
  const say = await p.evaluate((it) => { window.__sttLast = { alts: ["Cómo se dice halando"], segs: [["Cómo se dice halando"], ["halando", "alando"], ["a lo ando", "ahora ando"]], at: Date.now() }; const D = { it: Object.assign({ dir: "en-es" }, it) }; return String(window.__coach.say(D, "Cómo se dice halando a lo ando", "")); }, HOTEL);
  rec("«cómo se dice halando… a lo ando» after «se están alojando» explains «alojando» (alojarse = to stay), never «hotel»", /alojando/.test(say) && /alojarse/.test(say) && !/hotel is/.test(say), say);
  rec("No page errors", !errs.length, errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(0);
})();
