// v329 (S24 vitals 5 Dec 12:46–12:56): translation practice — numbers said as digits, a «right» second look really counts,
// no repeats across sets, and the mic waits while the learner has said clearly less than the answer.
const { chromium, devices } = require("playwright");
const URL = process.env.URL || "http://localhost:8766/";
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage();
  const er = [], R = []; p.on("pageerror", (e) => er.push(e.message)); const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok || i == null ? "" : "  " + i)); };
  await p.addInitScript(() => { window.__noWin = 1; }); await p.goto(URL + "#practicar"); await p.waitForTimeout(1500);
  const c = await p.evaluate(() => { const ck = (said, ans) => window.__ad.checkEs(said, { ans: [ans], tags: [], dir: "en-es" }).ok;
    return { seven: ck("me levanto a las 7", "Me levanto a las siete"), six: ck("mi padre vuelve a casa a las 6", "Mi padre vuelve a casa a las seis"), nine: ck("mi hija duerme 9 horas", "Mi hija duerme nueve horas"), wrong: ck("me levanto a las 8", "Me levanto a las siete") }; });
  rec("«me levanto a las 7» = «Me levanto a las siete» (the phone writes digits)", c.seven, JSON.stringify(c));
  rec("…«a las 6», «9 horas» too", c.six && c.nine, JSON.stringify(c));
  rec("…but «a las 8» is still wrong", !c.wrong, JSON.stringify(c));
  // variety across sets: a focus topic with few sentences, three sets of 10 like today's + «Another 10» + a bonus session
  const v = await p.evaluate(async () => { await window.__ad.start("tr", { limit: 10, lv: "a1" }); window.__ad.pr().lv = "a1"; await new Promise((r) => setTimeout(r, 300));
    const PR = window.__ad.pr(), S = window.__pv.S(), B = window.__ad.bank(PR.lv), cnt = {};
    B.forEach((it) => it.tags.forEach((k) => (cnt[k] = (cnt[k] || 0) + 1)));
    const f = "t:a1-7"; // «La rutina diaria», the focus in the S24 screenshots (29 sentences, few short enough at a low difficulty)
    const st = window.__ad.st("tr", PR.lv); st.focus = f; st.diff = 0; S.adSeen = {};
    const sets = []; for (let s = 0; s < 3; s++) { PR.recent = []; const ids = []; for (let i = 0; i < 10; i++) { const it = window.__ad.pickTr(PR.lv); ids.push(it.id); PR.recent.push(it.id); S.adSeen[it.id] = Date.now(); } sets.push(ids); }
    const first = new Set(sets[0].filter((x) => !/^g/.test(x))); const rep = (k) => sets[k].filter((x) => first.has(x)).length;
    return { f, n: cnt[f], rep1: rep(1), rep2: rep(2), sets }; });
  rec("A small focus topic (" + v.f + ", " + v.n + " sentences): sets 2 and 3 repeat ≤ 3 of set 1's sentences each (were the same ones)", v.rep1 <= 3 && v.rep2 <= 3, JSON.stringify({ rep1: v.rep1, rep2: v.rep2 }));
  // v355 (S24: «why do I keep getting the same translation exercise»): one sentence either way round counts once, a set takes at
  // most half its questions from the focus topic (every other question), and a sentence got right rests 4 days
  const v2 = await p.evaluate(async () => { const PR = window.__ad.pr(), S = window.__pv.S(), f = "t:a1-7", st = window.__ad.st("tr", "a1"); S.adSeen = {}; S.adOk = {};
    PR.lv = "a1"; PR.limit = 10; const sets = [];
    for (let s = 0; s < 3; s++) { PR.recent = []; PR.recentCk = []; PR.fc = 0; const L = [];
      for (let k = 1; k <= 10; k++) { st.focus = f; st.diff = 0; PR.k = k; const it = window.__ad.pickTr("a1"); L.push({ id: it.id, ck: it.ck || it.id, f: (it.tags || []).includes(f) }); PR.recent.push(it.id); if (it.ck) PR.recentCk.push(it.ck); if ((it.tags || []).includes(f)) PR.fc++; S.adSeen[it.id] = Date.now(); if (it.ck) { S.adSeen[it.ck] = Date.now(); if (s === 0) S.adOk[it.ck] = 1; } }
      sets.push(L); }
    const B = window.__ad.bank("a1"), twins = B.filter((x) => B.some((y) => y !== x && y.ck === x.ck)).length;
    const cks = sets.map((L) => L.map((x) => x.ck)), dupIn = cks.map((c) => c.length - new Set(c).size), s0 = new Set(cks[0]);
    const fN = sets.map((L) => L.filter((x) => x.f).length), firstTwo = sets.map((L) => L[0].f && !L[1].f);
    // next day: right ones (set 0, all marked right) still rest; 4 days later they may come back
    Object.keys(S.adSeen).forEach((k) => (S.adSeen[k] -= 26 * 3600e3)); PR.recent = []; PR.recentCk = []; PR.fc = 0; const back = [];
    for (let k = 1; k <= 10; k++) { st.focus = f; PR.k = k; const it = window.__ad.pickTr("a1"); back.push(it.ck || it.id); PR.recent.push(it.id); if (it.ck) PR.recentCk.push(it.ck); if ((it.tags || []).includes(f)) PR.fc++; }
    return { twins, dupIn, fN, firstTwo, rep1: cks[1].filter((c) => s0.has(c)).length, rep2: cks[2].filter((c) => s0.has(c)).length, rightBack: back.filter((c) => s0.has(c)).length }; });
  rec("A sentence and its other-way-round twin never both in one set (" + v2.twins + " twins in the A1 bank)", v2.twins > 0 && v2.dupIn.every((d) => d === 0), JSON.stringify(v2));
  rec("The focus topic gives at most half of each set, every other question", v2.fN.every((n) => n >= 3 && n <= 5) && v2.firstTwo.every(Boolean), JSON.stringify(v2.fN));
  rec("Same day: sets 2 and 3 repeat none of set 1's sentences (either way round)", v2.rep1 === 0 && v2.rep2 <= 1, JSON.stringify(v2));
  rec("A sentence got right first time is not back the next day", v2.rightBack === 0, JSON.stringify(v2));
  // the mic's end-of-answer wait knows the answer's length
  const w = await p.evaluate(() => { const PR = window.__ad.pr(); PR.over = false; PR.fb = null; PR.tries = 0; PR.it = { id: "t", ans: ["Mi padre vuelve a casa a las seis"], tags: [], dir: "en-es", src: "My father comes home at six." };
    return { part: window.__endWait("vuelve"), half: window.__endWait("mi padre vuelve"), full: window.__endWait("mi padre vuelve a casa a las seis") }; });
  rec("One word of an 8-word answer: the mic waits ≥ 7 s for the rest («vuelve» was taken as the answer)", w.part >= 7000, JSON.stringify(w));
  rec("The whole answer: it moves on at the normal pause", w.full <= 3500, JSON.stringify(w));
  rec("No page errors", !er.length, er.join(" | "));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await b.close(); process.exit(R.every(Boolean) ? 0 : 1); })();
