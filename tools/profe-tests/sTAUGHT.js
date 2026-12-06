// v340 «taught before practised» (S24: «A1 lecture 2 asked me to conjugate llamarse, tener and ser without the forms or conjugation
// being introduced»). The full verb-form audit is tools/curric/taught_audit.py (needs verbecc); this test guards what it fixed.
const { chromium, devices } = require("playwright");
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage();
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto("http://localhost:8766/#inicio"); await p.waitForTimeout(1500);
  const R = []; const rec = (n, ok, i) => { R.push(ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + i)); };
  const u2 = await p.evaluate(() => { const T = window.__sk.topic("a1-u2"); return T.secs.map((s) => ({ name: s.name, text: s.text, items: s.items.map((it) => it.q) })); });
  const names = u2.map((s) => s.name), iP = names.findIndex((n) => /subject pronouns/.test(n)), iS = names.indexOf("ser · llamarse · tener"), iM = names.indexOf("What each form means");
  rec("A1 u2 teaches the subject pronouns, then the three verbs (one table, no separate «What each form means», v343)", iP > 0 && iP < iS && iM < 0, names.join(" | "));
  rec("the verb block says what conjugating is, that the verbs are irregular, and explains me/te/se", /conjugate/.test(u2[iS].text) && /irregular/.test(u2[iS].text) && /I call myself/.test(u2[iS].text), u2[iS].text.slice(0, 200));
  const early = u2.slice(0, iS).flatMap((s) => s.items.filter((q) => /\((ser|tener|llamarse)\b/.test(q)).map((q) => s.name + ": " + q));
  rec("no «(ser) / (tener) / (llamarse)» question comes before the section that teaches the verbs", !early.length, early.join(" | "));
  const vos = await p.evaluate(async () => { const S = window.__pv.S(), r0 = S.region, out = { latam: [], es: 0 }; S.region = "latam"; window.__sk.reset();
    for (const lv of ["a1", "a2", "b1", "b2", "c1"]) for (let i = 1; i <= 10; i++) { const T = window.__sk.topic(lv + "-u" + i); if (!T) continue;
      T.secs.forEach((s) => s.items.forEach((it) => { const a = it.t === "mc" ? [(it.opts || [])[it.c]] : it.a; if (/\bvosotr/i.test(it.q) || (a || []).every((x) => /(^|\s)(sois|os)(\s|$)|[a-zñ](áis|éis)\b/i.test(String(x || "")))) out.latam.push(lv + "-u" + i + ": " + it.q); })); }
    S.region = "es"; window.__sk.reset(); const T = window.__sk.topic("a1-u2"); out.es = T.secs.reduce((n, s) => n + s.items.filter((it) => /vosotr/i.test(it.q)).length, 0); S.region = r0; window.__sk.reset(); return out; });
  rec("Latin American mode never asks for a vosotros form (the lessons hide that row)", !vos.latam.length, vos.latam.slice(0, 5).join(" | "));
  rec("Spain mode keeps the vosotros questions", vos.es >= 2, JSON.stringify(vos.es));
  const gaps = await p.evaluate(async () => { const M = await window.__curric.model(true); return M.G.filter((g) => /^(guide-only|not-taught|not-practised|late)$/.test(g.rule)).map((g) => g.title); });
  rec("coverage dashboard: every outcome is taught and practised in the lessons of its level (no guide-only)", !gaps.length, gaps.slice(0, 5).join(" | "));
  const blocks = await p.evaluate(() => { const has = (id, t) => window.__sk.topic(id).secs.some((s) => s.name.indexOf(t) === 0); return [["a1-u9", "Demonstratives"], ["a1-u4", "muy, mucho"], ["a1-u5", "Joining ideas"], ["a2-u2", "Telling what happened"], ["a2-u6", "Asking for things"], ["b1-u1", "Perífrasis"], ["b1-u2", "Wishes and feelings"], ["b2-u6", "Valorar una propuesta"], ["c1-u2", "Resumir y reformular"]].filter(([id, t]) => !has(id, t)).map((x) => x.join(": ")); });
  rec("the gaps found by the audit have their own lesson sections", !blocks.length, blocks.join(" | "));
  const ahead = await p.evaluate(() => { const T = window.__sk.topic("a2-u7"), U = window.__sk.topic("a2-u1"); return { pondr: T.secs.some((s) => /pondr/.test(s.text)), hubo: U.secs.some((s) => /hubo/.test(s.text)) }; });
  rec("forms asked in practice are in the tables (pondr-, hubo)", ahead.pondr && ahead.hubo, JSON.stringify(ahead));
  rec("no page errors", !errs.length, errs.slice(0, 3).join(" | "));
  const ok = R.every(Boolean); console.log(ok ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED"); await b.close(); process.exit(ok ? 0 : 1); })();
