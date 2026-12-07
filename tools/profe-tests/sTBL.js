// v360 (Tab S9 FE: «this table is clearly mixed up — review this and all others, make sure it can't happen again»).
// Every grammar table of every lesson and guide: the app's added English never duplicates an English column, never splits a
// « · » the content wrote, never is Spanish or a dictionary note, never repeats another cell of the row, and a verb form
// (hecho, haz, doble, coma…) only gets English written for it (tools/content/table_en.json) — never a guessed homograph.
const { chromium, devices } = require("playwright");
const URL = process.env.URL || "http://localhost:8766/";
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? "PASS " : "FAIL ") + m); };
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage();
  await p.goto(URL + "#inicio"); await p.waitForTimeout(2500);
  const R = await p.evaluate(async () => { await window.__gradeReady(); const V = window.__verbForms(), S = window.__EN_SEP, out = { n: 0, dup: [], split: [], junk: [], row: [], verb: [], shape: [], head: [] };
    const k = (x) => String(x || "").toLowerCase().replace(/[¿?¡!.,;:«»"“”…]/g, " ").replace(/\s+/g, " ").trim();
    window.__tblAll().forEach(([w, g]) => { out.n++; const a = window.__tblAugment(g), ec = window.__tblEnCol(g);
      g.rows.forEach((r, i) => { if (r.length !== g.h.length) out.shape.push(w + " «" + g.t + "» row " + i); });
      g.h.forEach((h) => { const x = String(h); if (/^\s*[+(]/.test(x) || /^(clock|tune|say it|say|move|resource|case|with|the|who|direct|reported)$/i.test(x) || /(^|[\s(])(?!(masc|fem|sing|pl|ud|uds)\.)[a-záéíóú]{1,7}\.(\s|$|\)|\/)/i.test(x)) out.head.push(w + " «" + g.t + "»: " + x); });
      if (!a) return; if (ec >= 0) out.dup.push(w + " «" + g.t + "»");
      if (a.form) return;
      a.rows.forEach((r, i) => r.forEach((c, j) => { const src = String(g.rows[i][j] == null ? "" : g.rows[i][j]), c2 = String(c); const at = c2.indexOf(S);
        if (at < 0) { if (c2 !== src) out.split.push(w + " " + src); return; }
        const es = c2.slice(0, at), en = c2.slice(at + 1);
        if (es !== src) out.split.push(w + " «" + src + "» drawn as «" + es + "»");
        if (/[áéíóúñ¿¡]/i.test(en) || /comparative of|contraction of|second person/i.test(en)) out.junk.push(w + " " + src + " → " + en);
        if (r.some((o, jj) => jj !== j && k(o) === k(en))) out.row.push(w + " " + src + " → " + en);
        const wd = src.toLowerCase().replace(/[¡!¿?.]/g, "").trim();
        if (!/\s/.test(wd) && !/(ar|er|ir|ír|arse|erse|irse)$/.test(wd) && V.has(wd) && !window.__enCur(src)) out.verb.push(src + " → " + en); })); });
    return out; });
  ok(R.n > 300, "tables checked: " + R.n);
  ok(!R.shape.length, "every row has as many cells as its header" + (R.shape.length ? ": " + R.shape.slice(0, 5).join("; ") : ""));
  ok(!R.head.length, "headings say what the column holds, no abbreviations or bare symbols" + (R.head.length ? ": " + R.head.slice(0, 8).join("; ") : ""));
  ok(!R.dup.length, "no added English in a table that has an English column" + (R.dup.length ? ": " + R.dup.slice(0, 5).join("; ") : ""));
  ok(!R.split.length, "every cell keeps the text the lesson wrote (a « · » in the content is not a gloss)" + (R.split.length ? ": " + R.split.slice(0, 5).join("; ") : ""));
  ok(!R.junk.length, "no Spanish or dictionary notes as English" + (R.junk.length ? ": " + R.junk.slice(0, 5).join("; ") : ""));
  ok(!R.row.length, "no English that repeats another cell of its row" + (R.row.length ? ": " + R.row.slice(0, 5).join("; ") : ""));
  ok(!R.verb.length, "verb forms get only English written for them (" + R.verb.length + " guessed)" + (R.verb.length ? ": " + [...new Set(R.verb)].join("; ") : ""));
  // the screenshot table, drawn
  await p.goto(URL + "#a1-u2"); await p.waitForTimeout(2500);
  const T = await p.evaluate(() => { const g = [...document.querySelectorAll(".gblock")].find((x) => /Greetings and goodbyes/.test(x.querySelector("h3").textContent)); const t = g && g.querySelector("table"); if (!t) return null;
    return { h: [...t.querySelectorAll("th")].map((x) => x.textContent.trim()), en: t.querySelectorAll(".cg-en").length, r: [...t.querySelectorAll("tbody tr")].slice(0, 6).map((r) => [...r.cells].map((c) => c.textContent.trim())) }; });
  ok(T && T.h.join("|") === "Spanish|English|When you use it", "greetings table: Spanish | English | When you use it (" + (T && T.h.join(" | ")) + ")");
  ok(T && T.en === 0, "greetings table: no second English under the Spanish");
  ok(T && T.r[4] && T.r[4][0] === "Hasta mañana / Hasta pronto" && T.r[4][1] === "See you tomorrow / See you soon", "greetings row: " + (T && T.r[4] && T.r[4].join(" | ")));
  const D = await p.evaluate(() => { const g = [...document.querySelectorAll(".gblock")].find((x) => /Asking how someone is/.test(x.querySelector("h3").textContent)); const td = g && [...g.querySelectorAll("td")].find((c) => /¿Cómo estás\?/.test(c.textContent)); return td ? [td.textContent.trim(), !!td.querySelector(".cg-en")] : null; });
  ok(D && /¿Cómo estás\? · ¿Cómo está \(usted\)\?/.test(D[0]) && !D[1], "a « · » written in a cell stays as written: " + (D && D[0]));
  console.log((fail ? "FAILED " + fail + " of " : "ALL ") + (pass + fail) + " PASS".replace(/^ /, fail ? " " : " ")); await b.close(); process.exit(fail ? 1 : 0); })();
