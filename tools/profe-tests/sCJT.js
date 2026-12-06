// v343 (S24: «these two tables are repeating — the one with the English should be the only one; the same approach across all
// lessons, and for the verb conjugations in the Library»). One table per verb set, each form with its English, tense-correct.
const { chromium, devices } = require("playwright");
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage();
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  const R = []; const rec = (n, ok, i) => { R.push(ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + i)); };
  const go = async (r, region) => { await p.goto("http://localhost:8766/#inicio"); await p.waitForTimeout(700); if (region) await p.evaluate((g) => { window.__pv.S().region = g; }, region);
    await p.evaluate((r) => { location.hash = "#" + r; }, r); await p.waitForTimeout(1700); };
  const tables = () => p.evaluate(() => [...document.querySelectorAll(".gblock")].map((g) => { const t = g.querySelector("table"); return t ? { title: g.querySelector("h3").textContent, cj: !!g.querySelector(".tbl.cj"),
    head: [...t.querySelectorAll("thead th")].map((x) => x.textContent), rows: [...t.querySelectorAll("tbody tr")].map((r) => [...r.cells].map((c) => c.textContent)) } : null; }).filter(Boolean));
  await go("a1-u2", "latam"); let T = await tables();
  const verbT = T.filter((t) => t.cj);
  rec("A1 u2: one conjugation table, no separate «What each form means»", verbT.length === 1 && !T.some((t) => /What each form means/.test(t.title)), T.map((t) => t.title).join(" | "));
  const st = verbT[0] || { head: [], rows: [] };
  rec("A1 u2: headers say what each verb means", st.head.join("|") === "Person|ser (to be)|llamarse (to be called)|tener (to have)", st.head.join("|"));
  rec("A1 u2: every form shows its English (soy · I am, me llamo · my name is, tiene · he/she has, you have)", st.rows[0][1] === "soy · I am" && st.rows[0][2] === "me llamo · my name is" && /^tiene · he\/she has, you have$/.test(st.rows[2][3]), JSON.stringify(st.rows.slice(0, 3)));
  rec("A1 u2: the «Ask and answer» note of the old table is kept", await p.evaluate(() => /¿Cómo te llamas\? — Me llamo Ana/.test(document.querySelector("#s-gra").textContent)), "");
  const want = { "a2-u1": ["hablé · I spoke", "fui · I was / went"], "a2-u2": ["hablaba · I used to speak", "era · I was"], "a2-u7": ["hablaré · I will speak", "podré · I will be able to"],
    "b1-u2": ["hable · (that) I speak", "pueda · (that) I can"], "b1-u5": ["hablaría · I would speak"], "b2-u1": ["hablara · (if) I spoke", "fuera · (if) I were / went"], "a2-u3": ["he · I have"], "a1-u10": ["voy a · I am going to"] };
  const miss = [];
  for (const [u, W] of Object.entries(want)) { await go(u); const C = (await tables()).filter((t) => t.cj).flatMap((t) => t.rows.flat()); W.forEach((w) => { if (!C.includes(w)) miss.push(u + ": " + w); }); }
  rec("the English follows the tense (preterite, imperfect, future, subjunctive, conditional, perfect, ir a)", !miss.length, miss.join(" | "));
  // every lesson and guide conjugation table: each verb column carries English
  const units = []; for (const lv of ["a1", "a2", "b1", "b2"]) for (let i = 1; i <= 10; i++) units.push(lv + "-u" + i);
  const bare = []; let n = 0;
  for (const u of units.concat(["guia-conjugacion", "guia-presente-futuro", "guia-pasados", "guia-subjuntivo", "guia-reflexivos-gustar"])) { await go(u);
    for (const t of await tables()) { if (!t.cj) continue; n++; t.head.forEach((h, c) => { if (!c || !/^[a-záéíóúñ]*(ar|er|ir|ír)(se)?\b/.test(h)) return; if (!/\(to |· to |going to|helping verb|can, to be able/.test(h)) return;
      t.rows.forEach((r) => { if (r[c] && !/ · /.test(r[c])) bare.push(u + " «" + t.title + "» " + h + ": " + r[c]); }); }); } }
  rec("every conjugation table in the lessons and guides shows the English of each form (" + n + " tables)", n >= 25 && !bare.length, n + " " + bare.slice(0, 6).join(" | "));
  await go("a1-u6"); T = await tables();
  rec("repeats say so: A1 u6 «ser and estar side by side», B1 u1 imperfect «review of A2 Unit 2»", T.some((t) => /ser and estar side by side/.test(t.title)) && (await (async () => { await go("b1-u1"); return (await tables()).some((t) => /review of A2 Unit 2/.test(t.title)); })()), "");
  // drills still use the bare forms
  const dr = await p.evaluate(() => { const T = window.__sk.topic("a1-u2"); return T.secs.flatMap((s) => s.items).filter((it) => (it.a || []).some((a) => / · /.test(String(a)))).map((it) => it.q); });
  rec("drills keep the bare forms (no English inside answers)", !dr.length, dr.slice(0, 4).join(" | "));
  // Library verb pages
  const lib = async (n) => { await go("verbo-" + n); return p.evaluate(() => { const card = (k) => [...document.querySelectorAll(".tcard")].find((c) => c.querySelector("h4").textContent.includes(k));
    const cells = (c) => c ? [...c.querySelectorAll("td")].map((td) => td.textContent) : []; return { h: document.querySelector("h1").textContent, pres: cells(card("Present")), pret: cells(card("Preterite")), perf: cells(card("Present perfect")), sub: cells(card("Present subjunctive")), imp: cells(card("Commands")), nf: cells(card("Non-finite")) }; }); };
  let V = await lib(1);
  rec("Library «ser»: yo soy · I am; preterite fui · I was; perfect he sido · I have been", V.h === "ser" && V.pres[0] === "soyI am" && V.pret[0] === "fuiI was" && V.perf[0] === "he sidoI have been", JSON.stringify([V.pres[0], V.pret[0], V.perf[0]]));
  V = await lib(41);
  rec("Library «ayudar»: present, subjunctive, commands and non-finite forms in English", V.pres[0] === "ayudoI help" && V.sub[0] === "ayude(that) I help" && V.imp[0] === "ayudahelp!" && V.nf.includes("ayudandohelping"), JSON.stringify([V.pres[0], V.sub[0], V.imp[0], V.nf]));
  V = await lib(7);
  rec("Library «poder»: modal English (I can, I will be able to), no «be able to!» command", V.pres[0] === "puedoI can" && !V.imp.some((x) => /be able to!/.test(x)), JSON.stringify([V.pres[0], V.imp[0]]));
  const say = await p.evaluate(() => document.querySelector(".tcard td[data-act=say]").dataset.t);
  rec("tapping a Library form still says only the Spanish", say === "puedo", say);
  rec("no page errors", !errs.length, errs.join(" | "));
  const ok = R.every(Boolean); console.log(ok ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED"); await b.close(); process.exit(ok ? 0 : 1); })();
