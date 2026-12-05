// v333 (S24 «Check for accuracy»): the «Correct version» keeps the answer's capitals and punctuation, and each mistake in a run of
// several gets its own accurate reason (accent rule, gender, question word, verb form, missing word).
const { chromium, devices } = require("playwright");
const URL = process.env.URL || "http://localhost:8766/";
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage();
  const er = [], R = []; p.on("pageerror", (e) => er.push(e.message)); const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok || i == null ? "" : "  " + i)); };
  await p.goto(URL + "#practicar"); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const M = "Buenos días, señora. ¿Cómo está usted?", tx = (h) => h.replace(/<[^>]+>/g, "");
    return { near: window.__explainAns("Buenos días señora cómo esta usted", [M]).html, wrong: tx(window.__explainAns("buenos dias senor como estas", [M]).html), enye: window.__accentMarks("el nino", "El niño."), pl: tx(window.__explainAns("los ninos", ["Las niñas."]).html) }; });
  rec("Only an accent missing: the correct version is the real sentence (capitals, comma, ¿?) with only «á» marked", r.near.includes("<b>Buenos días, señora. ¿Cómo est<mark class=\"acc\">á</mark> usted?</b>"), r.near);
  rec("ñ is marked on the original text («El ni<ñ>o.»)", r.enye === 'El ni<mark class="acc">ñ</mark>o.', r.enye);
  rec("Several mistakes: one reason each, not one crossed-out block", /días: A stressed í/.test(r.wrong) && /Cómo: Question and exclamation words/.test(r.wrong) && /Missing: usted/.test(r.wrong), r.wrong);
  rec("«señor» → «señora» is gender (the word for a woman), not «agreement with a feminine noun»", /Gender: «señora» is the word for a woman/.test(r.wrong) && !/must match a feminine noun/.test(r.wrong), r.wrong);
  rec("«estas» → «está» is explained as the verb form (estás = tú; usted needs está), not «Spelling»", /«estás» \(with its tilde\) is the tú form/.test(r.wrong) && !/Spelling: estas/.test(r.wrong), r.wrong);
  rec("Person nouns in the plural: «los niños» → «las niñas» is gender too", /Gender/.test(r.pl), r.pl);
  rec("No page errors", !er.length, er.join(" | "));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await b.close(); process.exit(R.every(Boolean) ? 0 : 1); })();
