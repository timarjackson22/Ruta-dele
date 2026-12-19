// v438 release gate: the teaching-behaviour turn bank (tools/profe-tests/data/turnbank.json).
// Each case is a real learner turn (from a phone log, a learner request or a CLAUDE.md rule) with what Profe must do with it.
// Every case must pass. Add every new real-log case here.  Usage: node tools/profe-tests/sBANK.js [hook]
const fs = require("fs"), path = require("path");
const { open } = require("./h.js");
const BANK = JSON.parse(fs.readFileSync(path.join(__dirname, "data/turnbank.json"), "utf8"));
(async () => {
  const only = process.argv[2]; const cases = BANK.filter((c) => !only || c.f === only);
  const { b, p } = await open(); await new Promise((r) => setTimeout(r, 4000));
  try { await p.evaluate(() => window.__gradeReady && window.__gradeReady()); } catch (e) {}
  const out = await p.evaluate((cases) => {
    const J = (x) => { try { return JSON.parse(JSON.stringify(x)); } catch (e) { return String(x); } };
    const run = (c) => { const a = c.a;
      switch (c.f) {
        case "act": return window.__vcAct(a);
        case "spoken": { const r = window.__vcSpokenOk({ wrong: a[0], right: a[1] }); return r === true; }
        case "near": return window.__drNear(a[0], a[1], a[2]);
        case "verbIn": { const I = window.__drVerbIn(a); return I ? I.v : null; }
        case "intent": return window.__aiIntent(a);
        case "drReq": return window.__drReq(a);
        case "leave": return window.__vcLeave(a);
        case "safe": return window.__safeIn(a, { peek: 1 });
        case "qf": { const f = (window.__qf(a) || ""); return f; }
        case "garbled": return window.__garbled(a);
        case "fixKw": return window.__vcFixKw(a);
        case "name": { const n = window.__vcNameFrom(a); return n && typeof n === "object" ? n.name || n.n || J(n) : n; }
        case "join": return window.__micJoin(a);
        case "eot": return window.__eotOpen(a);
        case "trd": return window.__ad.checkEs(a.said, { dir: "en-es", src: a.src, ans: a.ans });
      } };
    const judge = (c, r) => { const w = c.want, s = typeof r === "string" ? r : JSON.stringify(r || "");
      switch (c.op) {
        case "k": return !!r && r.k === w;
        case "notk": return !r || r.k !== w;
        case "drv": return !!r && !!r.I && r.I.v === w;
        case "dr": return !!r && (!w.v || (r.I && r.I.v === w.v)) && (!w.ts || w.ts.every((t) => (r.ts || []).includes(t))) && (!w.trd || !!r.trd);
        case "null": return r == null || r === "" || r === false;
        case "notnull": return r != null && r !== false && r !== "";
        case "true": return r === true || (!!r && r !== false);
        case "false": return !r;
        case "nofix": return s === "";
        case "fixhas": return s !== "" && s.toLowerCase().includes(w.toLowerCase());
        case "nkin": return !r || !w.includes(r.k);
        case "any": return !!r;
        case "nullorself": return r == null || r === false || (r && r.kind === "self");
        case "kin": return !!r && w.includes(r.k);
        case "empty": return !r || (Array.isArray(r) && !r.length);
        case "notempty": return Array.isArray(r) ? r.length > 0 : !!r;
        case "has": return s.toLowerCase().includes(String(w).toLowerCase());
        case "eq": return s === w;
        case "ok": return !!r && !!r.ok === w;
      } return false; };
    return cases.map((c) => { let r, err; try { r = run(c); } catch (e) { err = String(e); } return { ok: !err && judge(c, r), r: err || (c.f === "trd" ? (r && { ok: r.ok, issues: r.issues }) : J(r)) }; });
  }, cases);
  let bad = 0; const by = {};
  out.forEach((o, i) => { const c = cases[i]; by[c.f] = by[c.f] || [0, 0]; by[c.f][1]++; if (o.ok) by[c.f][0]++;
    else { bad++; console.log("FAIL", c.f, JSON.stringify(c.a), c.op, JSON.stringify(c.want), "→", JSON.stringify(o.r).slice(0, 220), " (" + c.src + ")"); } });
  console.log(Object.entries(by).map(([k, v]) => k + " " + v[0] + "/" + v[1]).join(" · "));
  console.log((cases.length - bad) + "/" + cases.length + (bad ? "" : " ALL PASS"));
  await b.close(); process.exit(bad ? 1 : 0);
})();
