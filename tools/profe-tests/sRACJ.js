// v342 (S24: «read each conjugation pronoun then form, line by line for ser until all ser conjugations are done, then the other verbs»)
const { chromium, devices } = require("playwright");
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage();
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  const R = []; const rec = (n, ok, i) => { R.push(ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + i)); };
  const get = async (r, region) => { await p.goto("http://localhost:8766/#inicio"); await p.waitForTimeout(800); await p.evaluate((g) => { window.__pv.S().region = g; }, region);
    await p.evaluate((r) => { location.hash = "#" + r; }, r); await p.waitForTimeout(1800); return p.evaluate(() => window.__raCollect()); };
  let L = await get("a1-u2", "latam"); const i = L.indexOf("[es] ser");
  const want = ["[es] ser", "[es] yo soy", "[es] tú eres", "[es] él es, ella es, usted es", "[es] nosotros somos", "[es] ellos son, ustedes son", "[es] llamarse", "[es] yo me llamo"];
  rec("A1 u2 table: ser down the column (pronoun + form), then llamarse", i > 0 && want.every((w, k) => L[i + k] === w), JSON.stringify(L.slice(i, i + 9)));
  rec("Latin American mode: no vosotros line in the column", !L.slice(i, i + 20).some((x) => /vosotros sois/.test(x)), "");
  rec("the pronoun table (English, use) is read across as before", L.some((x) => /^\[es\] yo\. \| \[en\] I\./.test(x)), L.filter((x) => /^\[es\] yo\./.test(x)).join(" | "));
  L = await get("a1-u2", "es"); const j = L.indexOf("[es] ser");
  rec("Spain mode: the column includes «vosotros sois»", L.slice(j, j + 8).includes("[es] vosotros sois"), JSON.stringify(L.slice(j, j + 8)));
  L = await get("a1-u5", "latam");
  rec("A1 u5 regular verbs: hablar column first, then comer", L.indexOf("[es] hablar") >= 0 && L[L.indexOf("[es] hablar") + 1] === "[es] yo hablo" && L.indexOf("[es] comer") > L.indexOf("[es] hablar"), "");
  const lit = await p.evaluate(async () => { const b2 = document.querySelector('[data-act="ra-start"]'); b2 && b2.click(); await new Promise((z) => setTimeout(z, 400)); const n = document.querySelector(".ra-now"); const t = n && n.tagName; try { document.querySelector('[data-act="ra-start"]').click(); } catch (e) {} return t; });
  rec("reading lights one part at a time (no errors)", !!lit && !errs.length, lit + " " + errs.join(" | "));
  const ok = R.every(Boolean); console.log(ok ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED"); await b.close(); process.exit(ok ? 0 : 1); })();
