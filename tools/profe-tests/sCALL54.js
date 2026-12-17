// v439 — S24 call log 16 Dec 22:09–22:25 (build v438, Gemma): short drill answers lost or misheard, «en inglés», the verb Profe named
//  1. drill «tardar»: a spoken «Tara» / «tarta» for «tarda» is the form asked for (the phone's spelling); «tardo» is still a real mistake
//  2. «sí pero en inglés» after an explanation → explain in English, never «en inglés significa yes, but»
//  3. a yes to «¿Quieres practicar cómo usar el verbo tarda…?» drills «tardar», not «usar»
//  4. «explicarme el verbo tardar» keeps «tardar» when the phone's other hearing has Profe's «tarda»
//  5. a one-word drill answer that is a form of the verb ends the turn in ≤ 1.8 s
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 600))); };
  const H = await open(); const p = H.p; await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(async () => { try { await window.__loadVerbs(); } catch (e) {} window.__store().region = "latam"; window.__setName("Timar", true); });
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 25000 }); await H.wait(1700);
  await p.evaluate(() => { window.__AH = (t) => { window.__tPush("u", t); return window.__aiHandle(t); }; });
  // 1
  let r = await p.evaluate(() => { window.__AH("quiero practicar el verbo tardar en el presente"); const D = window.__drill(); return D && D.v; });
  rec("«practicar el verbo tardar en el presente» → drill tardar", r === "tardar", r);
  const ask = (said) => p.evaluate((said) => { const D = window.__drill(); D.q.tries = 0; D.chk = 0; const a = D.q.ans; window.__sttLast = { heard: said, at: Date.now(), alts: [said] };
    const ok0 = D.ok; const out = window.__drillAnswer(said); return { a, out: String(out || "").slice(0, 120), right: D.ok > ok0 || /^(¡|Bien|Muy)/.test(String(out || "")) && !/Casi/.test(String(out || "")) }; }, said);
  r = await p.evaluate(() => { const D = window.__drill(); return D.q.ans; });
  const ans = r; const mis = ans === "tarda" ? "Tara" : ans === "tardas" ? "tartas" : ans === "tardo" ? "tarto" : ans === "tardamos" ? "tartamos" : ans === "tardan" ? "taran" : ans + "";
  let a1 = await ask(mis); rec("spoken «" + mis + "» for «" + ans + "» → right (the phone's spelling)", !/Casi/.test(a1.out), JSON.stringify(a1));
  r = await p.evaluate(() => [window.__drNear("Tara", "tarda", "tardar"), window.__drNear("tarta", "tarda", "tardar"), window.__drNear("tardo", "tarda", "tardar"), window.__drNear("tardan", "tarda", "tardar")]);
  rec("near-sound: Tara, tarta = tarda; tardo, tardan are real mistakes", r[0] && r[1] && !r[2] && !r[3], JSON.stringify(r));
  // 5
  r = await p.evaluate(() => { const D = window.__drill(), a = D.q.ans, mis = a.replace(/d/, "t"); return [window.__endWait(a), window.__endWait(mis), mis]; });
  rec("one-word drill answer ends the turn in ≤ 1.8 s", r[0] <= 1800 && r[1] <= 1800, JSON.stringify(r));
  // 2
  r = await p.evaluate(() => { window.__AH("terminamos"); return [window.__aiIntent("sí pero en inglés"), window.__aiIntent("pero comprender sobertara pero puedes explicarme en inglés")]; });
  rec("«sí pero en inglés» / «…puedes explicarme en inglés» → explain in English", r[0] && r[0].k === "expEn" && r[1] && r[1].k === "expEn", JSON.stringify(r));
  // 3
  r = await p.evaluate(() => { window.__tPush("a", "Entiendo. ¿Quieres practicar cómo usar el verbo tarda en el presente?"); window.__tPush("u", "sí sí"); const h = window.__drillAnswer("sí sí"); const D = window.__drill(); return { v: D && !D.done && D.v, rep: h && String(h.reply || h).slice(0, 80) }; });
  rec("«sí» to «…usar el verbo tarda…?» drills tardar", r.v === "tardar", JSON.stringify(r));
  // 4
  r = await p.evaluate(() => { window.__AH("terminamos"); window.__tPush("a", "El verbo tarda en el presente. Por ejemplo, yo tardo en llegar."); window.__sttLast = { heard: "explicarme el verbo tardar", at: Date.now(), alts: ["explicarme el verbo tardar", "explicarme el verbo tarda"] };
    return window.__vcCtxFix("explicarme el verbo tardar"); });
  rec("«explicarme el verbo tardar» stays «tardar»", /tardar/.test(r), r);
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
