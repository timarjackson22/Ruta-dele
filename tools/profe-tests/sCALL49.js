// v420: S24 call log 13 Dec 21:14–21:33 (build v418) + learner: «sometimes I say the right thing but the wrong words show up and Profe
// marks me right». Every line must be true; what is shown must be what was graded.
const { open } = require("./h.js");
(async () => { const H = await open(); const p = H.p; await H.wait(7500); let fails = 0;
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => { window.__explEs = 0; window.__store().region = "latam"; });
  const run = (s, it, lv) => p.evaluate(([s, it, lv]) => { window.__sttLast = null; const D = { it: Object.assign({ dir: "en-es" }, it), n: 1, tries: 0 }; const c = window.__coach.best(s, D.it); return c.ok ? "OK · " + window.__trdHeardFix(s, c, D) : window.__trdT.brk(c.heardAs || s, D, c, lv).text; }, [s, it, lv]);
  const ok = (n, c, t) => { console.log((c ? "PASS " : "FAIL ") + n + (c ? "" : "\n     " + t)); if (!c) fails++; };
  const T = { src: "They couldn't come because they had a lot of work.", ans: "No pudieron venir porque tuvieron mucho trabajo|Ellos no pudieron venir porque tuvieron mucho trabajo|No pudieron venir porque tenían mucho trabajo|Ellos no pudieron venir porque tenían mucho trabajo".split("|") };
  let t = await run("no pudieran venir porque tenía mucho trabajo", T, 1);
  ok("tenía vs tenían: the person, not the tense (tenían is accepted)", /«tenía» is the «yo» form of «tener»; here we need the «ellos» form/.test(t) && !/tenía» is the imperfect/.test(t), t);
  t = await run("eran muchos árboles en mi barrio", { src: "There were a lot of trees in my neighbourhood.", ans: ["Había muchos árboles en mi barrio"] }, 1);
  ok("había = 'there were', never 'I had'", /'there were' is «había»/.test(t) && !/I had/.test(t), t);
  t = await run("ella nació en 19 90", { src: "She was born in 1990.", ans: ["Ella nació en 1990"] }, 1);
  ok("a year is one number, never 'thousand 900'", /a year is said as one whole number: 1990 is «mil novecientos noventa»/.test(t) && !/thousand 900/.test(t), t);
  t = await run("Qué hiciste pasado fin de semana", { src: "What did you do last weekend?", ans: ["¿Qué hiciste el fin de semana pasado?"] }, 1);
  ok("pasado with a time word = 'last', never 'happened'", /'last'/.test(t) && !/happened/.test(t), t);
  const C = { src: "When I was a child, I lived in Chitré.", ans: ["Cuando era niño, vivía en Chitré", "Cuando era niña, vivía en Chitré"] };
  for (const w of ["chiche", "teacher", "Chile", "teatro"]) { t = await run("cuando era niño vivía en " + w, C, 1); ok("the name Chitré heard as «" + w + "» counts, and it says so", /^OK · The phone wrote «/.test(t) && /«Chitré»/.test(t), t); }
  t = await run("vivo en Colombia", { src: "I live in Panama.", ans: ["Vivo en Panamá"] }, 1);
  ok("another place is not the phone's spelling; names never glossed", /It's «Panamá» here, not «Colombia»/.test(t) && !/hat/.test(t), t);
  t = await run("de pequeño vivía en Chitré", C, 1); ok("«de pequeño» = «cuando era niño»", /^OK/.test(t), t);
  t = await run("vivía en Chitré de pequeño", C, 1); ok("…at the end too", /^OK/.test(t), t);
  t = await run("cuándo era niño hoy día en chichi", C, 2); ok("hoy día = nowadays", !/today day/.test(t), t);
  t = await run("tenías que dormir más", { src: "You have to sleep more.", ans: ["Tienes que dormir más"] }, 1);
  ok("tenías is read as tener (imperfect)", /«tenías» is the imperfect of «tener»; here we need the present/.test(t), t);
  // what is shown is what was graded
  const shown = await p.evaluate(() => { const d = document.createElement("div"); d.innerHTML = '<p id="vc-you"></p>'; document.body.appendChild(d); const D = { it: { dir: "en-es", src: "When I was a child, I lived in Chitré.", ans: ["Cuando era niño, vivía en Chitré"] } }; const c = window.__coach.best("cuando era niño vivía en chiche", D.it); window.__trdHeardFix("cuando era niño vivía en chiche", c, D); const y = document.getElementById("vc-you"); return y ? y.innerHTML : ""; });
  ok("the caption shows the graded word, marked", /<span class="vc-fixw"[^>]*>Chitré<\/span>/.test(shown) && !/chiche</.test(shown), shown);
  const nod = await p.evaluate(() => window.__tbNear ? window.__tbNear("d", "de") : null); ok("«d» for «de» is matched (no «phone wrote» note needed)", nod === true, String(nod));
  console.log(fails ? "sCALL49: " + fails + " FAIL" : "sCALL49: ALL PASS"); await H.close(); process.exit(fails ? 1 : 0); })();
