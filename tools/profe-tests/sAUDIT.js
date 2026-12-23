// v423 — the grading audit (tools/GRADING_AUDIT.md). Every en→es bank item (A1–C1) is answered the ways a learner really answers
// it, through the call's grader (coBest, spoken unless said otherwise), and Profe's judgment is checked against the six rules.
// MODE=gen|valid|wrong|route|all (default all). LIMIT=n items. Writes /tmp/audit_report.json.
const { open } = require("./h.js"); const fs = require("fs"), path = require("path");
const D = (f) => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, "data", f), "utf8")); } catch (e) { return []; } };
const MODE = process.env.MODE || "all", LIMIT = +process.env.LIMIT || 0;
(async () => {
  const H = await open(); const p = H.p; const errs = []; p.on("pageerror", (e) => errs.push(e.message)); await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 25000 }).catch(() => {});
  await p.evaluate(() => { window.__explEs = 0; window.__store().region = "latam"; });
  const R = await p.evaluate(([MODE, LIMIT, VALID, WRONG, ROUTE]) => {
    const out = { gen: [], valid: [], wrong: [], route: [], n: { gen: 0, valid: 0, wrong: 0, route: 0 } };
    let bank = []; ["a1", "a2", "b1", "b2", "c1"].forEach((lv) => (window.__ad.bank(lv) || []).forEach((it) => { if (it && it.dir === "en-es" && it.ans && it.ans[0]) bank.push(it); }));
    if (LIMIT) bank = bank.slice(0, LIMIT); const byId = {}; bank.forEach((it) => (byId[it.id] = it));
    const spoken = () => { window.__sttLast = { at: Date.now(), alts: [], segs: [], conf: 0.95 }; };
    const typed = () => { window.__sttLast = { at: Date.now(), typed: 1 }; };
    const grade = (s, it, sp) => { sp === false ? typed() : spoken(); try { return window.__coach.best(s, it); } catch (e) { return { ok: false, err: e.message }; } };
    const brk = (s, it, c) => { try { return window.__trdT.brk(c.heardAs || s, { it, n: 1, tries: 0 }, c, 1).text.replace(/[-]/g, ""); } catch (e) { return "ERR " + e.message; } };
    const strip = (s) => String(s).replace(/[¿¡.,;:!?«»"]/g, "").replace(/\s+/g, " ").trim();
    const deacc = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ñ/g, "ñ");
    const NUM = { uno: "1", dos: "2", tres: "3", cuatro: "4", cinco: "5", seis: "6", siete: "7", ocho: "8", nueve: "9", diez: "10", once: "11", doce: "12", quince: "15", veinte: "20", treinta: "30", cien: "100" };
    const PRO = ["yo", "tú", "él", "nosotros", "vosotros", "ellos"];
    if (MODE === "gen" || MODE === "all") for (const it of bank) { const a = String(it.ans[0]); const V = [];
      V.push(["spoken: lower case, no punctuation", strip(a).toLowerCase()]);
      const dg = strip(a).replace(/\b(uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|cien)\b/gi, (m) => NUM[m.toLowerCase()]); if (dg !== strip(a)) V.push(["spoken: numbers as digits", dg]);
      const w = strip(a).split(" "); const w0 = w[0].toLowerCase();
      if (/^(yo|tú|él|ella|nosotros|nosotras|ellos|ellas)$/.test(w0) && w[1] && !/^(mismo|misma|también|tampoco|solo|sola)$/i.test(w[1])) V.push(["subject pronoun dropped", w.slice(1).join(" ")]);
      else if (w.length > 1) { const R0 = (window.__adReadings ? window.__adReadings(w0) : []).filter((r) => /^(pres|pret|impf|fut|cond)$/.test(r.t)); const ps = [...new Set(R0.map((r) => r.pi))];
        if (R0.length && ps.length === 1 && [0, 1, 3].includes(ps[0]) && !/^(es|son|hay|está|era|fue|había)$/.test(w0)) V.push(["subject pronoun added", PRO[ps[0]] + " " + w.join(" ")]); }
      V.push(["spoken: no accents (the phone's spelling)", deacc(strip(a).toLowerCase()).replace(/ñ/g, "ñ")]);
      const HOM = [[/\bhay\b/i, "ahí"], [/\bhecho\b/i, "echo"], [/\btuvo\b/i, "tubo"], [/\bhola\b/i, "ola"], [/\bvaya\b/i, "valla"], [/\bporque\b/i, "por qué"], [/\bhaber\b/i, "a ver"], [/\bvez\b/i, "ves"], [/\bcasa\b/i, "caza"], [/\bciento\b/i, "siento"]];
      HOM.forEach(([re, to]) => { if (re.test(strip(a))) V.push(["phone homophone → " + to, strip(a).toLowerCase().replace(re, to)]); });
      for (const [k, s] of V) { out.n.gen++; const c = grade(s, it, true); if (!c.ok) out.gen.push({ id: it.id, src: it.src, ans: a, kind: k, say: s, why: brk(s, it, c).slice(0, 220) }); } }
    if (MODE === "valid" || MODE === "all") for (const v of VALID) { const it = byId[v.id]; if (!it) continue; out.n.valid++; const c = grade(v.say, it, v.typed ? false : true); if (!c.ok) out.valid.push({ id: v.id, src: it.src, ans: it.ans[0], say: v.say, why: brk(v.say, it, c).slice(0, 220) }); }
    if (MODE === "wrong" || MODE === "all") { const SW = { el: "la", la: "el", los: "las", las: "los", un: "una", una: "un", unos: "unas", unas: "unos" };
      const BADEN = /\b(seeked|buyed|goed|thinked|teached|catched|bringed|leaved|feeled|keeped|sleeped|robed|stoped|planed|runned|swimmed|writed|readed|speaked|eated|drinked|choosed|losed|finded|telled|selled|sended|spended|builded|leaned on|feed livestock|apocopic|superlative of)\b/i;
      const STOP = new Set("the a an to of or in at on for by with and but is are be he she it i you we they his her my your our their this that these those very word sense form".split(" "));
      for (const it of bank) { const a = strip(String(it.ans[0])).toLowerCase(), w = a.split(" "); const M = [];
        const ai = w.findIndex((x) => SW[x]); if (ai >= 0) { const v = w.slice(); v[ai] = SW[w[ai]]; M.push(["article gender", v, w[ai], v[ai]]); }
        for (let i = 0; i < w.length; i++) { const R0 = (window.__adReadings(w[i]) || []).find((r) => /^(pres|pret|impf|fut)$/.test(r.t) && typeof r.pi === "number" && r.pi >= 0 && r.v !== "haber"); if (!R0) continue;
          let C; try { C = window.__adConjX ? window.__adConjX(R0.v) : null; } catch (e) {} const q = [0, 1, 2, 3, 5].find((k) => k !== R0.pi && C && C[R0.t] && C[R0.t][k] && C[R0.t][k] !== w[i] && !(window.__adReadings(C[R0.t][k]) || []).some((r) => r.pi === R0.pi));
          if (q == null) break; const v = w.slice(); v[i] = C[R0.t][q].toLowerCase(); M.push(["verb person", v, w[i], v[i]]); break; }
        /* «you» with no note can be tú or usted: a tú ↔ usted swap is right */
        for (const [kind, v, from, to] of M) { const said = v.join(" "); if (kind === "verb person" && /\byou\b/i.test(it.src) && !/\((t[uú]|usted)/i.test(it.src)) { const a = (window.__adReadings(from) || []).map((r) => r.pi), b = (window.__adReadings(to) || []).map((r) => r.pi); if (a.some((x) => x === 1 || x === 2) && b.some((x) => x === 1 || x === 2)) continue; } out.n.wrong++; const c = grade(said, it, true); if (c.ok) { out.wrong.push({ id: it.id, src: it.src, ans: it.ans[0], kind, say: said, why: "ACCEPTED" }); continue; }
          const t = brk(said, it, c), bad = []; const fixAt = t.search(/things? to fix|Try again|It's «|Add |Leave out/); const fx = fixAt >= 0 ? t.slice(fixAt) : t;
          if (BADEN.test(t)) bad.push("bad English: " + t.match(BADEN)[0]);
          const ofs = /(?:of|from) «([a-záéíóúñ]+)»/g; let m; while ((m = ofs.exec(t))) if (window.__adReadings(m[1]).length === 0 && /(ar|er|ir)$/.test(m[1]) === false && /(conditional|imperfect|present|preterite|future|subjunctive|form)\s+of\s+«/.test(t.slice(Math.max(0, m.index - 40), m.index + 10))) bad.push("not an infinitive: «" + m[1] + "»");
          const lw = new Set(said.split(" ")), aw = new Set(w); const qs = [...fx.matchAll(/«([^»]+)»/g)];
          qs.forEach((q) => { const x = deacc(q[1].toLowerCase()); if (x.split(" ").length > 1) return; const pre = fx.slice(Math.max(0, q.index - 12), q.index), post = fx.slice(q.index + q[0].length, q.index + q[0].length + 26);
            const blamed = /^\s*(means|isn't|doesn't|should|also means|is the|is another|is a noun|is an)/.test(post) || /(not|Leave out|leave out)\s*$/.test(pre);
            if (blamed && [...lw].map(deacc).includes(x) && [...aw].map(deacc).includes(x) && x !== deacc(from) && x !== deacc(to)) bad.push("fix blames an unchanged word: «" + q[1] + "»"); });
          const praise = t.slice(0, fixAt >= 0 ? fixAt : t.length); [...praise.matchAll(/«([^»]+)»/g)].forEach((q) => { const x = deacc(q[1].toLowerCase()); if (x.split(" ").length === 1 && ![...lw].map(deacc).includes(x) && !/(ar|er|ir)$/.test(x)) bad.push("praises a word not said: «" + q[1] + "»"); });
          if (!qs.some((q) => { const x = deacc(q[1].toLowerCase()); return x.includes(deacc(from)) || x.includes(deacc(to)); })) bad.push("fix doesn't name «" + to + "» or «" + from + "»");
          const nw = [...fx.matchAll(/the word for '([^']+)'/g)]; nw.forEach((q) => { const cw = q[1].toLowerCase().split(/[^a-z]+/).filter((x) => x.length > 2 && !STOP.has(x)); if (cw.length && !cw.some((x) => String(it.src).toLowerCase().includes(x.slice(0, 4)))) bad.push("'the word for' not in the English: '" + q[1] + "'"); });
          if (bad.length) out.wrong.push({ id: it.id, src: it.src, ans: it.ans[0], kind, say: said, bad, why: t.slice(0, 260) }); } } }
    return out; }, [MODE, LIMIT, D("audit_valid.json"), D("audit_wrong.json"), D("audit_route.json")]);
  if (MODE === "route" || MODE === "all") { await p.evaluate(() => window.__setName("Timar", true)); await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 25000 }).catch((e) => console.log("call did not open: " + e.message)); await H.wait(1500); await H.say("hola profe"); await H.wait(6000); if (!(await p.evaluate(() => !!window.__tc()))) console.log("no chat after a turn");
    R.route = await p.evaluate((ROUTE) => { const out = { route: [] }; let n = 0; const spoken = () => { window.__sttLast = { at: Date.now(), alts: [], segs: [], conf: 0.95 }; }; const it0 = (window.__ad.bank("a2") || []).find((x) => x.dir === "en-es" && /^Fui a la playa ayer/.test(x.ans[0]));
      const prevOn = window.__vcOn; window.__vcOn = 1;
      for (const r of ROUTE) { n++; const T = window.__tc(); T.trd = { n: 1, ok: 0, total: 6, seen: [it0.id], tries: 0, it: it0, lv: "a2" }; const id0 = it0.id; spoken();
        let rep = null; try { rep = window.__trdAnswer(r.say); } catch (e) { rep = "ERR " + e.message; } rep = String(rep == null ? "" : rep).replace(/[-]/g, "");
        const D = T.trd || {}; let got = "notattempt";
        if (!T.trd || D.done) got = "stop"; else if (/^(Good so far|Bien\. Sigue)/.test(rep)) got = "attempt"; /* v447: a right beginning goes on */ else if (/All correct|¡Eso es|¡Muy bien|¡Perfecto/.test(rep)) got = "attempt"; else if (D.it && D.it.id !== id0) got = "next"; else if ((D.tries || 0) > 0 || (D.ok || 0) > 0 || D.retry) got = "attempt"; else if (rep.includes("I went to the beach yesterday") && !/«/.test(rep.replace(/«[^»]*beach[^»]*»/, ""))) got = "repeat";
        if (got !== r.route) out.route.push({ say: r.say, want: r.route, got, ans: it0.ans[0], why: rep.slice(0, 200) }); }
      window.__vcOn = prevOn; out.n = n; return out; }, D("audit_route.json")); R.n.route = R.route.n; R.route = R.route.route; }
  fs.writeFileSync("/tmp/audit_report.json", JSON.stringify(R, null, 1));
  const line = (k) => console.log((R[k].length ? "FAIL " : "PASS ") + k + ": " + R[k].length + " of " + R.n[k]);
  ["gen", "valid", "wrong", "route"].forEach(line); if (errs.length) console.log("page errors: " + errs.slice(0, 3).join(" | "));
  await H.close(); process.exit(0);
})();
