// v416 — every correction is a true statement. Each A1–B2 translation sentence (458) is broken the ways learners break it — an article
// swapped (el ↔ un, la ↔ una…), a reflexive / object pronoun dropped (me, te, se, nos), a gender ending swapped (o ↔ a) — and the
// breakdown Profe would say is checked for statements that are known to be false (they all came from real calls).
const { open } = require("./h.js");
(async () => {
  const H = await open(); const p = H.p; const errs = []; p.on("pageerror", (e) => errs.push(e.message)); await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => { window.__explEs = 0; window.__store().region = "latam"; });
  const r = await p.evaluate(() => { let all = []; ["a1", "a2", "b1", "b2"].forEach((lv) => { all = all.concat(window.__ad.bank(lv) || []); });
    const tr = all.filter((it) => it && it.dir === "en-es" && it.ans && it.ans[0] && String(it.ans[0]).split(" ").length <= 10).slice(0, 700);
    const out = { n: tr.length, m: 0, self: [], bad: [] }, ART = { el: "un", un: "el", la: "una", una: "la", los: "unos", las: "unas" };
    const FALSE = [[/word for 'us'|word for 'himself/, "a pronoun explained as a missing English word"], [/English can leave out/, "«English can leave out 'the'»"], [/it \/ her|\bto to\b/, "a broken gloss"],
      [/«(gustar|doler|encantar|parecer|haber|sorprender|decir|dar|pedir|preguntar|explicar|ayudar)se»/, "an object pronoun called reflexive"], [/^ERR/, "an error"]];
    for (const it of tr) { const a = String(it.ans[0]).replace(/[.!?¿¡]/g, ""); if (!window.__ad.checkEs(a, it).ok) out.self.push(a);
      const w = a.split(" "), muts = []; w.forEach((x, k) => { const l = x.toLowerCase(); if (ART[l]) { const y = w.slice(); y[k] = ART[l]; muts.push(y.join(" ")); } if (/^(se|nos|me|te)$/.test(l) && w[k + 1]) { const y = w.slice(); y.splice(k, 1); muts.push(y.join(" ")); } if (/(o|a)$/.test(l) && l.length > 4 && k > 0) { const y = w.slice(); y[k] = x.slice(0, -1) + (l.endsWith("o") ? "a" : "o"); muts.push(y.join(" ")); } });
      for (const mu of muts.slice(0, 4)) { const c = window.__ad.checkEs(mu, it); if (c.ok) continue; out.m++; let t = ""; try { t = window.__trdT.brk(mu, { it, n: 1, tries: 0 }, c, 1).text.replace(/[-]/g, ""); } catch (e) { t = "ERR " + e.message; }
        const f = FALSE.find(([re]) => re.test(t)); if (f) { out.bad.push([f[1], a, mu, t.slice(0, 200)]); continue; }
        const g = /«(\S+)» is (feminine|masculine), so it's «(\S+) \S+», not «(\S+) /.exec(t); if (g) { const fem = (x) => /as?$/.test(x) /* mucha, alguna, esta… agree like articles */; if (fem(g[3]) === fem(g[4])) out.bad.push(["a gender claim when both articles have the same gender", a, mu, t.slice(0, 200)]); }
        const ns = /«(\S+)» isn't a Spanish form/.exec(t); if (ns) { const wd = ns[1].toLowerCase(); let real = false; try { const LX = window.__raLex && window.__raLex(); real = !!(LX && LX.es && LX.es.has && LX.es.has(wd)); } catch (e) {} if (real) out.bad.push(["a real word called «not Spanish»", a, mu, t.slice(0, 200)]); } } }
    return out; });
  let n = 0; const rec = (name, ok, info) => { n += ok ? 0 : 1; console.log((ok ? "PASS " : "FAIL ") + name + (ok ? "" : "  " + info)); };
  rec("every model answer is accepted as it is (" + r.n + " sentences)", !r.self.length, r.self.slice(0, 5).join(" | "));
  rec("no false statement in " + r.m + " corrections of broken sentences", !r.bad.length, r.bad.slice(0, 8).map((x) => x.join(" ▸ ")).join("\n   "));
  rec("No page errors", !errs.length, errs.join(" | "));
  console.log(n ? n + " FAIL" : "ALL 3 PASS"); await H.close(); process.exit(0);
})();
