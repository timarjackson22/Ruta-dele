// v374 — from the S24 call log of 7 Dec 2026 14:11–14:17 (build 202612071725):
// 1. after a network error the phone's offline recogniser refused Spanish (error 13, «language-not-supported») on every session;
//    the call looped «Reconnecting…» every 3 s for minutes (VC.fails was reset each time the mic opened).
// 2. «alguna actividad que te guste» — Profe's own question, heard by the open mic while he spoke and delivered 1.9 s after he
//    stopped — was answered as the learner's turn.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 400))); };
  const H = await open(); const p = H.p;
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const vit = () => p.evaluate(() => [].concat(window.__vitals()).join("\n"));
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();

  // 1. the recogniser refuses Spanish twice → paused with an explanation, no fast loop; it tries again by itself
  const starts0 = await p.evaluate(() => window.__R.log.filter((x) => x[0] === "start").length);
  // like the phone: every session that opens is refused
  for (let k = 0; k < 8 && (await p.evaluate(() => window.__vc.state())) !== "paused"; k++) { await p.waitForFunction(() => window.__R.on, null, { timeout: 5000 }).catch(() => {}); await p.evaluate(() => window.__sttEnd("language-not-supported")); await H.wait(900); }
  const st = await p.evaluate(() => ({ st: window.__vc.state(), hint: (document.getElementById("vc-hint") || {}).textContent || "" }));
  rec("Two refusals of Spanish pause the call with a plain explanation", st.st === "paused" && /speech service isn't working/.test(st.hint), JSON.stringify(st));
  const starts0b = await p.evaluate(() => window.__R.log.filter((x) => x[0] === "start").length);
  await H.wait(6000);
  const starts1 = await p.evaluate(() => window.__R.log.filter((x) => x[0] === "start").length);
  rec("No «Reconnecting…» loop while paused (no new mic starts for 6 s)", starts1 - starts0b === 0, "starts " + starts0b + " → " + starts1);
  await H.wait(14000); await listening();
  rec("After 20 s it tries again by itself and listens", (await p.evaluate(() => window.__vc.state())) === "listening", await p.evaluate(() => window.__vc.state()));
  rec("Session vitals say why it paused", /speech recogniser refuses Spanish/.test(await vit()), "");

  // 2. Profe's own words, heard while he spoke but delivered late, are not a turn
  await p.evaluate(() => { window.__L.replies.push({ text: "Eso suena muy relajante. ¿Hay alguna actividad que te guste hacer cuando estás en casa?" }); window.__tsSet && window.__tsSet("vc_barge", "on"); });
  await H.say("más o menos tranquilo");
  await p.waitForFunction(() => window.__vc.state() === "speaking", null, { timeout: 15000 }).catch(() => {});
  await p.waitForFunction(() => window.__R.on && window.__vc.state() === "speaking", null, { timeout: 15000 }).catch(() => {});
  // the open (interrupt) mic hears Profe's voice: speech starts while he is speaking …
  await p.evaluate(() => window.__astt && window.__astt.ev("speech", "start", window.__R.sid));
  await p.waitForFunction(() => window.__vc.state() !== "speaking", null, { timeout: 20000 }).catch(() => {});
  const nAsk = (await H.reqs()).length;
  // … and the phone delivers it 1.9 s after he stopped
  await H.wait(1900);
  await p.evaluate(() => { window.__astt.ev("final", "alguna actividad que te guste", window.__R.sid); });
  await H.wait(5000);
  const asks = (await H.reqs()).length, v = await vit(); if (process.env.DBG) console.log(v.split("\n").slice(-30).join("\n"));
  rec("Profe's own question heard while he spoke is not answered as the learner's turn", asks === nAsk && !/\(call\) alguna actividad que te guste/.test(v), "AI asked " + (asks - nAsk) + " · " + v.split("\n").filter((l) => /alguna actividad/.test(l)).join(" | "));
  await H.close();

  const ok = R.filter(Boolean).length; console.log(ok === R.length ? "ALL " + R.length + " PASS" : (R.length - ok) + " FAILED of " + R.length);
  process.exit(ok === R.length ? 0 : 1);
})().catch((e) => { console.log("CRASH", e.message); process.exit(1); });
