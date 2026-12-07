// v358 — the read-aloud script of every lesson (A1–C2) and guide, and its sense check (Tab S9 FE: «tables read heading → row
// content… the English below the Spanish, heard first… a script tethered to the content that sense-checks what is said»).
// The script is built from the page itself (__raScript); __raSense flags: a headed table cell read without its heading, a piece
// said that is not on the page (the highlight could not follow it), symbols / abbreviations / slashes / arrows left after the
// speech clean-up, empty pieces. Usage: node sRASC.js [routes…]   (report in /tmp/rasense.json)
const { chromium, devices } = require("playwright"); const fs = require("fs");
const URL = process.env.URL || "http://localhost:8766/";
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 900))); };
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage(); const er = []; p.on("pageerror", (e) => er.push(e.message));
  await p.goto(URL + "#inicio"); await p.waitForTimeout(1500);
  // the two tables from the screenshots
  await p.evaluate(() => { location.hash = "#a1-u2"; }); await p.waitForTimeout(1500);
  const sc = await p.evaluate(() => window.__raScript());
  const say = (x) => x.segs.map((s) => (s.hd ? "H:" : s.en ? "EN:" : s.es ? "ES:" : "en:") + s.t).join(" | ");
  const i = sc.findIndex((x) => x.segs.some((s) => s.t === "mexicano"));
  rec("Nationalities: row by row, heading then cell, with the English column («Ending -o · English Mexican · masc. sing. mexicano · fem. sing. mexicana…»)", i > 1 && /H:Ending.*-o/.test(say(sc[i - 2])) && /H:English \| en:Mexican/.test(say(sc[i - 1])) && /H:masc\. sing\. \| ES:mexicano/i.test(say(sc[i])) && /fem\. sing\. \| ES:mexicana/i.test(say(sc[i + 1])), sc.slice(i - 2, i + 4).map(say).join(" ‖ "));
  const j = sc.findIndex((x) => x.segs.some((s) => s.t === "¿Cómo te llamas?") && x.tag === "TD");
  rec("Personal questions: «Informal (tú): What's your name? ¿Cómo te llamas?» — heading, then the English, then the Spanish", j >= 0 && /^H:Informal.*EN:What's your name\? \| ES:¿Cómo te llamas\?$/.test(say(sc[j])), j >= 0 ? say(sc[j]) : "not found");
  const lay = await p.evaluate(() => { const g = [...document.querySelectorAll(".gblock")].find((x) => /Nationalities/.test(x.textContent)); const t = g && g.querySelector(".tbl"); return t ? { cls: t.className, heads: [...t.querySelectorAll("thead tr")].map((r) => [...r.cells].map((c) => c.textContent.trim()).join("|")) } : null; });
  rec("…on screen: an English column after «Ending» and a grouped header Singular › Masc./Fem. · Plural › Masc./Fem.", lay && /\btf\b/.test(lay.cls) && lay.heads[0] === "Ending|English|Singular|Plural" && lay.heads[1] === "Masc.|Fem.|Masc.|Fem.", JSON.stringify(lay));
  const en2 = await p.evaluate(() => { const g = [...document.querySelectorAll(".gblock")].find((x) => /Personal questions/.test(x.textContent)); const td = g && g.querySelector("tbody td"); const e = td && td.querySelector(".cg-en"); return e ? { en: e.textContent.trim(), below: e.getBoundingClientRect().top > td.querySelector(".cg-en").parentElement.getBoundingClientRect().top + 4 } : null; });
  rec("…and the English sits under the Spanish in the cell", en2 && /What's your name/.test(en2.en) && en2.below, JSON.stringify(en2));
  // every lesson and guide
  let routes = process.argv.slice(2);
  if (!routes.length) { await p.evaluate(() => { location.hash = "#guias"; }); await p.waitForTimeout(800);
    const guides = await p.evaluate(() => [...new Set([...document.querySelectorAll("a[href^='#guia-']")].map((a) => a.getAttribute("href").slice(1)))]);
    ["a1", "a2", "b1", "b2", "c1", "c2"].forEach((l) => { for (let k = 1; k <= 12; k++) routes.push(l + "-u" + k); }); routes.push(...guides); }
  const rep = {}; let cells = 0, cellsEs = 0, cellsEn = 0, nIss = 0; const byType = {}, sample = [];
  for (const r of routes) { await p.evaluate((r) => { location.hash = "#" + r; }, r); await p.waitForTimeout(700);
    const s = await p.evaluate(() => { const t = (document.getElementById("app") || {}).innerText || ""; if (t.length < 300) return null; return window.__raSense(); }); if (!s) continue;
    rep[r] = s; cells += s.cells; cellsEs += s.cellsEs; cellsEn += s.cellsEn; nIss += s.issues.length; s.issues.forEach((x) => { byType[x.type] = (byType[x.type] || 0) + 1; if (sample.length < 30) sample.push(r + " " + x.type + " «" + (x.t || "") + "»" + (x.miss ? " missing " + x.miss.join(",") : "")); }); }
  fs.writeFileSync("/tmp/rasense.json", JSON.stringify(rep, null, 1));
  console.log("routes " + Object.keys(rep).length + " · table cells read " + cells + " · Spanish cells " + cellsEs + " · with English " + cellsEn + " (" + Math.round(100 * cellsEn / Math.max(1, cellsEs)) + " %) · issues " + nIss + " " + JSON.stringify(byType));
  rec("Sense check: every lesson and guide reads without a single issue (headings, on-page pieces, no symbols / abbreviations / slashes / arrows left)", nIss === 0, sample.join(" ‖ "));
  rec("No page errors", !er.length, er.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await b.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
