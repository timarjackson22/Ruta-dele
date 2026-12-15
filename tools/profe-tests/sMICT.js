// v431 — learner 15 Dec: «The time it takes for my mic to open after Profe speaks is too long; a lot of the time my first words
// get truncated». Tab S9 FE log: 1.2–1.5 s from Profe's last word to the mic (the call waited 1.2 s of quiet + 1 s after the last
// sentence; the mic guard 250 ms more). Checks, with the phone's voice and recogniser mocked (h.js):
//  1. in a call, after a streamed reply, the mic is asked for within 0.6 s of Profe's last sentence (it was ~1.3 s)
//  2. it never opens while he speaks, and every sentence of the reply is said
//  3. the page asks the phone to keep the mic's audio (AndroidSTT.prime) when Profe goes quiet, before the mic opens
//  4. in a role-play the mic is asked for within 0.4 s of Profe's line
//  5. with app-owned audio («capturing» from the phone) every practice's «speak now» comes at once, not when the recogniser opens
const { open, overlapMic } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 300))); };
  const H = await open(); const p = H.p; await p.evaluate(() => window.__setName("Timar", true));
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 30000 });
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  const gaps = [], primeFirst = [];
  for (const txt of ["¡Qué bien! El mercado es muy divertido. ¿Qué compraste? [[·]]", "Vale, entiendo. ¿Y después qué hiciste? [[·]]"]) {
    await H.replies([{ text: txt, delay: 200, wordMs: 80 }]);
    const n0 = (await H.tts()).length, l0 = await p.evaluate(() => window.__R.log.length);
    await H.say("ayer fui al mercado con mi hermana"); await H.wait(9000); await listening();
    const tts = (await H.tts()).slice(n0).filter((e) => e.t1), end = Math.max(...tts.map((e) => e.t1));
    const log = await p.evaluate((l0) => window.__R.log.slice(l0), l0);
    const st = log.find((x) => x[0] === "start" && x[1] > end), pr = log.find((x) => x[0] === "prime" && x[1] >= end - 50);
    gaps.push(st ? Math.round(st[1] - end) : -1); primeFirst.push(!!(pr && st && pr[1] <= st[1]));
  }
  rec("In a call the mic is asked for within 0.6 s of Profe's last sentence (gaps " + gaps.join(", ") + " ms)", gaps.every((g) => g >= 0 && g < 600), gaps);
  const ov = overlapMic(await H.tts(), await H.stt());
  rec("The mic is never open while Profe speaks", !ov.length, ov.slice(0, 3).join(" | "));
  rec("The phone is asked to keep the mic's audio as Profe goes quiet, before the mic starts", primeFirst.every(Boolean), primeFirst);
  await H.say("termina la llamada"); await H.wait(4000);
  // role-play in Profe's panel
  await p.evaluate(() => { const vc = document.querySelector('[data-act="vc-end"]'); if (vc) vc.click(); });
  await H.wait(1500);
  const l1 = await p.evaluate(() => window.__R.log.length), n1 = (await H.tts()).length;
  await p.evaluate(() => { window.__tOpenHome ? window.__tOpenHome() : document.querySelector('[data-act="t-open"]').click(); window.__startRp(window.__rpAll ? window.__rpAll()[0].id : "a1-cafe"); });
  await H.wait(6000);
  const tt = (await H.tts()).slice(n1).filter((e) => e.t1), lg = await p.evaluate((l) => window.__R.log.slice(l), l1);
  const firstEnd = tt.length ? tt[tt.length - 1].t1 : 0, st1 = lg.find((x) => x[0] === "start" && x[1] > firstEnd);
  const g1 = st1 ? Math.round(st1[1] - firstEnd) : -1;
  rec("In a role-play the mic is asked for within 0.4 s of Profe's line (" + g1 + " ms)", g1 >= 0 && g1 < 400, JSON.stringify(tt.map((e) => [e.text.slice(0, 30), e.t1])) + " " + JSON.stringify(lg));
  // the phone's recogniser takes 700 ms to open; the new app keeps the audio from the start («capturing»): «speak now» at once, one start only
  const cap = async (on) => p.evaluate(async (on) => { const R = window.__R; R.readyDelay = 700; R.capture = on; const r = new window.__SRG(); r.lang = "es-US"; r.continuous = true; r.interimResults = true;
    let t0 = performance.now(), st = []; r.onstart = () => st.push(Math.round(performance.now() - t0)); r.start(); await new Promise((z) => setTimeout(z, 1300)); try { r.abort(); } catch (e) {} R.readyDelay = 0; R.capture = false; return st; }, on);
  const c1 = await cap(true), c0 = await cap(false);
  rec("With app-owned audio «speak now» comes at once (" + c1.join(",") + " ms), once; without it when the recogniser opens (" + c0.join(",") + " ms)", c1.length === 1 && c1[0] < 300 && c0.length === 1 && c0[0] >= 650, JSON.stringify([c1, c0]));
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  const ok = R.filter(Boolean).length; console.log(ok === R.length ? "ALL " + R.length + " PASS" : (R.length - ok) + " FAILED of " + R.length);
  await H.close(); process.exit(ok === R.length ? 0 : 1);
})().catch((e) => { console.log("CRASH", e.message); process.exit(1); });
