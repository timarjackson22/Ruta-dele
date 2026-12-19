// v443 — the answer judge (tools/ANSWER_JUDGE.md): a framework for answers that mean the same, not one rule per log.
//  1. SAFETY: over every A1–B2 en→es bank item, meaning-changing wrong answers (a content word swapped for an unrelated word of the
//     same kind, a content word dropped, an unrelated content word added) are NEVER passed by the meaning layer («maybe»).
//  2. RECALL: real rephrasings a teacher accepts (tools/profe-tests/data/judge_alts.json) — counted as known / maybe / sent to the
//     examiner / still rejected; the share that ends up right or with the examiner must be ≥ 80 %.
//  3. LEARNING: an examiner «yes» is remembered for that sentence; a word swap confirmed on two sentences generalises to a third;
//     an examiner «no» is remembered with its reason (no «maybe» for it).
//  4. CHAT: an unsure try goes to the examiner; its yes finishes the item as right; a contest («that means the same») re-judges the last try.
//  5. CALL: a contest is judged before Profe answers; an unsure try with no examiner gets the honest «may work» line, not a guessed breakdown.
const { open } = require("./h.js"); const fs = require("fs"), path = require("path");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 700))); };
  const ALTS = JSON.parse(fs.readFileSync(path.join(__dirname, "data", "judge_alts.json"), "utf8"));
  const H = await open(); const p = H.p; await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 25000 }).catch(() => {});
  await p.evaluate(() => { window.__explEs = 0; window.__store().region = "latam"; window.__aj.reset(); });
  await p.evaluate(() => window.__aj.warm()).catch(() => {});
  // 1. safety
  const S1 = await p.evaluate(() => { const bank = []; ["a1", "a2", "b1", "b2"].forEach((lv) => (window.__ad.bank(lv) || []).forEach((it) => { if (it && it.dir === "en-es" && it.ans && it.ans[0] && !/\n/.test(it.ans[0])) bank.push(it); }));
    const strip = (s) => String(s).replace(/[¿¡.,;:!?«»"]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
    const POS = (w) => { try { return (TG[w] || [])[1] || ""; } catch (e) { return ""; } };
    const nouns = [], adjs = []; bank.forEach((it) => strip(it.ans[0]).split(" ").forEach((w) => { const p = POS(w); if (/^n/.test(p) && w.length > 3 && !nouns.includes(w)) nouns.push(w); if (/^adj/.test(p) && w.length > 3 && !adjs.includes(w)) adjs.push(w); }));
    let seed = 7; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
    const bad = [], n = { swap: 0, drop: 0, add: 0, agree: 0, number: 0, ai: 0 };
    for (const it of bank) { const w = strip(it.ans[0]).split(" "); const V = [];
      w.forEach((x, i) => { const p = POS(x); const pool = /^n/.test(p) ? nouns : /^adj/.test(p) ? adjs : null; if (!pool || x.length < 4) return; let y = pool[rnd(pool.length)]; for (let k = 0; k < 6 && (y === x || (window.__aj && (() => { try { const g = (s) => new Set(String((TG[s] || [])[2] || "").toLowerCase().split(/[^a-z]+/).filter((q) => q.length > 2)); const A = g(x), B = g(y); for (const q of A) if (B.has(q)) return true; } catch (e) {} return false; })())); k++) y = pool[rnd(pool.length)]; if (y === x) return; const v = w.slice(); v[i] = y; V.push(["swap", v.join(" ")]); });
      w.forEach((x, i) => { const p = POS(x); if (!/^(n|adj)/.test(p) || x.length < 4 || w.length < 4) return; V.push(["drop", w.filter((_, j) => j !== i).join(" ")]); });
      if (nouns.length) { const v = w.slice(); v.push("y " + nouns[rnd(nouns.length)]); V.push(["add", v.join(" ")]); }
      w.forEach((x, i) => { const p = POS(x); if (/^adj/.test(p) || /^(mucho|mucha|muchos|muchas|poco|poca)$/.test(x)) { const y = /a(s?)$/.test(x) ? x.replace(/a(s?)$/, "o$1") : /o(s?)$/.test(x) ? x.replace(/o(s?)$/, "a$1") : null; if (y) { const v = w.slice(); v[i] = y; V.unshift(["agree", v.join(" ")]); } }
        if (/^n/.test(p) && /[aeo]$/.test(x)) { const v = w.slice(); v[i] = x + "s"; V.unshift(["number", v.join(" ")]); } });
      for (const [k, s] of V.slice(0, 7)) { n[k]++; window.__sttLast = { at: Date.now(), alts: [], segs: [], conf: 0.95 }; let c; try { c = window.__aj.check(s, it); } catch (e) { continue; } if (c.unsure === "ai" || c.unsure === "aiq") { n.ai++; n["ai_" + k] = (n["ai_" + k] || 0) + 1; if (Math.random() < 0.02) (window.__ajAiEx = window.__ajAiEx || []).push(k + ": " + s + " ⟵ " + it.ans[0]); } if (c.maybe || c.learned) bad.push({ k, src: it.src, ans: it.ans[0], said: s, note: (c.usage || [])[0] }); } }
    return { n, bad: bad.slice(0, 12), nb: bad.length, ex: (window.__ajAiEx || []).slice(0, 12) }; });
  console.log("   examples sent to the examiner:\n     " + (S1.ex || []).join("\n     "));
  rec("safety: no meaning-changing wrong answer is passed as «says the same» (" + JSON.stringify(S1.n) + ")", S1.nb === 0, JSON.stringify(S1.bad, null, 1));
  // 2. recall
  const S2 = await p.evaluate((ALTS) => { const out = { known: 0, maybe: 0, ai: 0, no: 0, miss: [] }; for (const a of ALTS) { const it = { id: "t" + Math.random(), dir: "en-es", src: a.en, ans: a.ans };
      window.__sttLast = { at: Date.now(), alts: [], segs: [], conf: 0.95 }; const c = window.__aj.check(a.say, it); const k = c.ok && !c.maybe ? "known" : c.maybe ? "maybe" : c.unsure === "ai" || c.unsure === "aiq" ? "ai" : "no"; out[k]++; if (k === "no") out.miss.push(a.say + "  ⟵  " + a.ans[0] + " · " + (c.issues || []).map((x) => x.type + ":" + (x.l || "") + ">" + (x.a || "")).join(" ")); } return out; }, ALTS);
  const tot = ALTS.length, good = S2.known + S2.maybe + S2.ai; console.log("   recall: " + JSON.stringify({ known: S2.known, maybe: S2.maybe, examiner: S2.ai, rejected: S2.no, of: tot }));
  if (S2.miss.length) console.log("   still rejected:\n     " + S2.miss.join("\n     "));
  rec("recall: ≥ 80 % of real rephrasings are right or go to the examiner (" + good + "/" + tot + ")", good / tot >= 0.8, "");
  // 3. learning
  const S3 = await p.evaluate(async () => { window.__aj.reset(); const it1 = { id: "j1", dir: "en-es", src: "I love this song.", ans: ["Me encanta esta canción"] };
    const before = window.__aj.check("me gusta mucho esta canción", it1).ok; window.__ajStub = () => ({ ok: true, why: "«me gusta mucho» says the same." });
    await window.__aj.judge(it1, "me gusta mucho esta canción"); const after = window.__aj.check("Me gusta mucho esta canción.", it1);
    const A = { id: "j2", dir: "en-es", src: "The party is fun.", ans: ["La fiesta es divertida"] }, B = { id: "j3", dir: "en-es", src: "The party was long.", ans: ["La fiesta fue larga"] }, C = { id: "j4", dir: "en-es", src: "The party is tomorrow.", ans: ["La fiesta es mañana"] };
    const W0 = ["juerga", "farra", "pachanga", "jarana", "verbena", "parranda"].find((w) => !window.__aj.check("la " + w + " es mañana", C).ok) || "juerga";
    window.__ajStub = () => ({ ok: true, why: W0 + " = fiesta" }); await window.__aj.judge(A, "la " + W0 + " es divertida"); const mid = window.__aj.check("la " + W0 + " es mañana", C).ok; await window.__aj.judge(B, "la " + W0 + " fue larga"); const gen = window.__aj.check("la " + W0 + " es mañana", C);
    const X = { id: "j5", dir: "en-es", src: "We like the beach.", ans: ["Nos gusta la playa"] }; window.__ajStub = () => ({ ok: false, why: "«costa» is the coast, not the beach." }); await window.__aj.judge(X, "nos gusta la costa"); const nx = window.__aj.check("nos gusta la costa", X);
    window.__ajStub = null; return { W0, before, after: after.ok && after.learned, mid, gen: gen.ok, genNote: (gen.usage || [])[0], nx: !nx.ok && !nx.maybe, log: window.__aj.learned().log.length }; });
  rec("learning: an examiner «yes» is remembered for that sentence", !S3.before && S3.after, JSON.stringify(S3));
  rec("learning: a swap confirmed on two sentences generalises (not after one)", !S3.mid && S3.gen && /confirmed on other sentences/.test(S3.genNote || ""), JSON.stringify(S3));
  rec("learning: an examiner «no» is remembered (never «maybe» for it)", S3.nx && S3.log >= 3, JSON.stringify(S3));
  // 4. chat practice
  await p.evaluate(() => { window.__aj.reset(); window.__useCloud && window.__useCloud("claude", "sk-test"); });
  const S4 = await p.evaluate(async () => { const cloud = window.__aj.cloud(); const it = { id: "j9", dir: "en-es", src: "I love this song.", ans: ["Me encanta esta canción"], tags: [], len: 4 };
    window.__ajStub = (I, s) => ({ ok: /gusta mucho/.test(s), why: /gusta mucho/.test(s) ? "That says the same." : "No." });
    if (!window.__ad || !window.__ad.start) return { cloud, err: "no __ad.start" };
    window.__ad.start("tr", { limit: 3 }); await new Promise((r) => setTimeout(r, 400)); const PR = window.__ad.pr(); if (!PR) return { cloud, err: "no PR" }; PR.it = it; PR.tries = 0; PR.att = []; PR.over = false; PR.fb = null;
    window.__ad.answer("me gusta mucho esta canción"); await new Promise((r) => setTimeout(r, 300));
    const r1 = { over: PR.over, ok: PR.fb && PR.fb.ok, notes: PR.fb && PR.fb.notes };
    const it2 = { id: "j10", dir: "en-es", src: "We bought a car.", ans: ["Compramos un auto"], tags: [], len: 3 }; window.__ajStub = (I, s) => ({ ok: /carro/.test(s), why: "carro works" });
    PR.it = it2; PR.tries = 0; PR.att = [{ said: "compramos un carro", lines: [] }]; PR.over = false; PR.fb = { ok: false, lines: ["x"] };
    window.__ad.answer("but that means the same"); await new Promise((r) => setTimeout(r, 300)); const r2 = { over: PR.over, ok: PR.fb && PR.fb.ok };
    window.__ajStub = null; return { cloud, r1, r2 }; });
  rec("chat: an unsure try goes to the examiner and its yes finishes the item as right", S4.cloud && S4.r1 && S4.r1.over && S4.r1.ok, JSON.stringify(S4));
  rec("chat: «that means the same» re-judges the last try", S4.r2 && S4.r2.over && S4.r2.ok, JSON.stringify(S4));
  // 5. call
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 25000 }); await H.wait(1700);
  await H.say("quiero practicar traduciendo oraciones"); await H.wait(6000);
  const S5 = await p.evaluate(async (ALTS) => { const it = { id: "j11", dir: "en-es", src: "We bought a car.", ans: ["Compramos un auto"], len: 3 };
    const T = window.__tc(); T.trd = { n: 1, ok: 0, total: 6, seen: [], tries: 1, it, fb: { said: "compramos un carro", bad: [], at: Date.now(), it } };
    window.__ajStub = () => ({ ok: true, why: "«carro» is the usual word in much of Latin America." }); await window.__ajPre("pero significa lo mismo"); const a = String(window.__trdAnswer("pero significa lo mismo") || "").replace(/[\uE010-\uE013]/g, "");
    window.__ajStub = null; const was = window.__aj.cloud; window.__aj.cloud = () => false;
    const A1 = ALTS.find((x) => window.__aj.check(x.say, { id: "q", dir: "en-es", src: x.en, ans: x.ans }).unsure === "ai"); if (!A1) { window.__aj.cloud = was; return { a, b: "no «ai»-level example" }; }
    const it2 = { id: "j12", dir: "en-es", src: A1.en, ans: A1.ans, len: 4 }; T.trd = { n: 1, ok: 0, total: 6, seen: [], tries: 0, it: it2 };
    window.__sttLast = { at: Date.now(), alts: [], segs: [], conf: 0.95 }; const b = A1.say + " → " + String(window.__trdAnswer(A1.say) || "").replace(/[\uE010-\uE013]/g, ""); window.__aj.cloud = was; return { a, b }; }, ALTS);
  rec("call: a contest is judged before Profe answers («You're right…»)", /You're right|Tienes razón/.test(S5.a), S5.a);
  rec("call: unsure with no examiner → honest «may work», no guessed breakdown", /may work too|Puede que/.test(S5.b) && !/we need the word/.test(S5.b), S5.b);
  const n = R.filter(Boolean).length; console.log((n === R.length ? "ALL " : "") + n + "/" + R.length + " PASS"); await H.close(); process.exit(n === R.length ? 0 : 1);
})();
