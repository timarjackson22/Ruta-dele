// v302 — S24 call log 2026-12-02 18:26–18:27 («interrupt by voice» on, phone speaker, Gemma):
// 1. the learner answered right after «¿Cómo estás hoy?», before the turn's mic opened (~1.2 s on Android): the open
//    interrupt mic heard them and threw it away → only «bien hoy» arrived;
// 2. Profe's own words heard after he stopped («Buen día timar Cómo estás hoy») never start a turn;
// 3. «ayer yo» … pause … «viajé a Panamá» is one turn (a sentence ending on a pronoun is unfinished).
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 500))); };
  const H = await open(); const p = H.p; await p.evaluate(() => { window.__setName("Timar", true); window.__tsSet("vc_barge", "on"); });
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 30000 });
  const lastLearner = async (k) => { const q = (await H.reqs()).slice(k); return q.map((x) => ((String(x.user || "").match(/Learner: ([^\n]*)/) || [])[1] || "")); };
  const vit = () => p.evaluate(() => window.__vitals().filter((x) => /\[call\]|\[you\]/.test(x)).slice(-6).join(" / "));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(3000); await listening();
  // 1 + 2
  await H.replies([{ text: "¡Buen día, Timar! ¿Cómo estás hoy? [[·]]", delay: 60, wordMs: 20 }]);
  await H.say("buen día"); await p.waitForFunction(() => /Cómo estás hoy/.test((window.__T.cur || {}).text || ""), null, { timeout: 20000 });
  await p.waitForFunction(() => !window.__T.cur, null, { timeout: 20000 }); // he has finished; the turn's mic is not open yet
  const k0 = (await H.reqs()).length;
  await H.replies([{ text: "¡Qué bien! ¿Qué hiciste ayer? [[·]]", delay: 60, wordMs: 20 }]);
  const st = await p.evaluate(() => [window.__vc.state(), window.__R.on]);
  await p.evaluate(() => window.__say("buen día timar cómo estás hoy", { wordMs: 15 })); // his own words, late
  // the phone's way: «estoy…» is heard by the mic that is open now (partial, no final yet); the mic for the turn then
  // takes over and hears only what comes after («hoy») — the old code lost «estoy bien»
  await H.wait(300); const sid0 = await p.evaluate(() => window.__R.sid);
  await p.evaluate((sid) => { window.__astt.ev("partial", "estoy", sid); }, sid0);
  await p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 8000 }).catch(() => {}); await H.wait(200);
  // same mic session → the utterance goes on there; a new session only hears the words said after it opened
  await p.evaluate((sid) => { const same = window.__R.sid === sid; window.__astt.ev("partial", same ? "estoy bien hoy" : "hoy", window.__R.sid); setTimeout(() => window.__astt.ev("final", same ? "estoy bien hoy" : "hoy", window.__R.sid), 300); }, sid0);
  await H.wait(7000);
  const l1 = await lastLearner(k0);
  rec("Answering before the turn's mic opens: the whole answer reaches Profe («estoy bien hoy», not «bien hoy»)", l1.length === 1 && /^estoy bien hoy$/i.test(l1[0]), JSON.stringify({ st, l1 }) + " · " + await vit());
  rec("Profe's own words heard after he stopped are not a turn", !l1.some((x) => /c[oó]mo est[aá]s/i.test(x)), JSON.stringify(l1));
  // 3
  await listening(); const k1 = (await H.reqs()).length;
  await H.replies([{ text: "¡Qué bueno! ¿Qué te gustó de Panamá? [[·]]", delay: 60, wordMs: 20 }]);
  await p.evaluate(() => window.__say("ayer yo", { wordMs: 80 })); await H.wait(2000);
  await p.evaluate(() => window.__say("viajé a Panamá", { wordMs: 80 })); await H.wait(7000);
  const l2 = await lastLearner(k1);
  rec("«ayer yo» … pause … «viajé a Panamá» is one turn", l2.length === 1 && /ayer yo.*viaj[eé] a panam[aá]/i.test(l2[0]), JSON.stringify(l2) + " · " + await vit());
  const u = await p.evaluate(() => [window.__vcOwnSeed("qué te gustó de panamá ah"), window.__vcOwnSeed("sí"), window.__vcOwnSeed("me gusta mucho la playa")]);
  rec("One misheard word of Profe's doesn't start a turn; «sí» and a real sentence do", u[0] === "" && u[1] === "sí" && u[2] === "me gusta mucho la playa", JSON.stringify(u));
  rec("Waiting rule: a sentence ending on «yo» waits longer than a finished one", await p.evaluate(() => window.__vcEot("ayer yo", true) >= 2500 && window.__vcEot("estoy bien hoy", true) < 2000));
  await p.evaluate(() => document.querySelector('[data-act="vc-end"]').click()); await H.wait(1200);
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  await H.close(); const bad = R.filter((x) => !x).length; console.log(bad ? bad + " FAILED of " + R.length : "ALL " + R.length + " PASS"); process.exit(bad ? 1 : 0);
})();
