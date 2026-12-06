// v341 (S24: «vs and other acronyms should be vocalised properly, not spelled out… words vocalised the way they would be said»).
// 1) fixed cases through the voice's clean-up (__ttsNorm), 2) the whole spoken corpus (speechScan) has nothing a voice would
// spell out or read as a symbol.
const { chromium, devices } = require("playwright"); const { execSync } = require("child_process");
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage();
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto("http://localhost:8766/#inicio"); await p.waitForTimeout(1500);
  const R = []; const rec = (n, ok, i) => { R.push(ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + i)); };
  const C = [["ser vs estar", "es", "ser o estar"], ["Panamá vs Costa Rica", "es", "Panamá contra Costa Rica"], ["subject vs object", "en", "subject versus object"], ["él/ella/usted", "es", "él o ella o usted"],
    ["before e/i", "en", "before e or i"], ["-ar, -er, -ir verbs", "en", "ar, er, ir verbs"], ["masc. sing.", "en", "masculine singular"], ["masc. pl.", "es", "masculino plural"], ["CA-sa, HA-blan, ha-BLAR", "es", "casa, hablan, hablar"],
    ["NUNCA digas eso", "es", "nunca digas eso"], ["Do NOT use it", "en", "Do not use it"], ["la RAE y la UNESCO", "es", "la Rae y la Unesco"], ["el DNI y el IVA", "es", "el DNI y el iva"], ["el nivel B2", "es", "el nivel be dos"],
    ["currently ≠ actually", "en", "currently, not actually"], ["the ~ on top of ñ", "en", "the tilde sign on top of ñ"], ["A&E", "en", "A and E"], ["el vecino del 4B", "es", "el vecino del cuatro be"], ["en 4x4", "es", "en cuatro por cuatro"],
    ["a las 5pm", "es", "a las cinco de la tarde"], ["el siglo XIX", "es", "el siglo diecinueve"], ["EE. UU.", "es", "Estados Unidos"], ["Ud. y Uds.", "en", "usted y ustedes"], ["10 min", "es", "diez minutos"], ["the DELE exam", "en", "the Deh leh exam"]];
  const got = await p.evaluate((C) => C.map(([t, l]) => window.__ttsNorm(t, l)), C);
  const bad = C.map((c, i) => [c, got[i]]).filter(([c, g]) => g !== c[2]);
  rec("abbreviations, symbols and capitals are said as words (" + C.length + " cases)", !bad.length, bad.map(([c, g]) => c[0] + " → «" + g + "» (want «" + c[2] + "»)").join(" | "));
  await b.close();
  const out = execSync("node " + __dirname + "/speechScan.js /tmp/speechscan.json", { encoding: "utf8", env: process.env }); const m = /leftovers: (\{.*\})/.exec(out), L = m ? JSON.parse(m[1]) : {};
  const real = Object.entries(L).filter(([k]) => !/^(unit|abbr2|digit-es)$/.test(k)).reduce((n, [, v]) => n + v, 0);
  rec("whole spoken corpus: no «vs», abbreviation, slash, symbol, leading hyphen or blank left for the voice", real === 0, JSON.stringify(L));
  rec("whole corpus: digits left in Spanish speech are only names, usernames and plates", (L["digit-es"] || 0) <= 12, JSON.stringify(L));
  rec("no page errors", !errs.length, errs.slice(0, 3).join(" | "));
  const ok = R.every(Boolean); console.log(ok ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED"); process.exit(ok ? 0 : 1); })();
