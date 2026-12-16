// v438 — second listen: when the phone is unsure of a turn (or lost part of it), Gemini hears the learner's own audio clip
//  1. an unsure turn is sent to Gemini (clip + Profe's last line, never the expected answer) and Gemini's words become the turn — no «¿Dijiste…?»
//  2. Gemini unsure / failing → Profe asks «¿Dijiste…?» as before
//  3. setting off, or no Gemini key, or no audio kept → no request at all
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 500))); };
  const H = await open(); const p = H.p; await H.wait(7500);
  await p.evaluate(() => { window.__setName("Timar", true); window.__tsSet("gemKey", "test-key"); window.__G = []; window.__GR = { text: "yo comí pescado frito en la playa", sure: 0.92 };
    AndroidSTT.clip = (ms) => { window.__G.push(["clip", ms]); return window.__noClip ? "" : "U".repeat(40000); };
    window.__gemAudio = async (b64, mime, prompt) => { window.__G.push(["gem", prompt]); if (window.__GR === "fail") throw { message: "x" }; return JSON.stringify(window.__GR); }; });
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening", null, { timeout: 25000 });
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await listening(); await H.wait(1700);
  const said = async (t, ms) => { const n0 = await p.evaluate(() => window.__L.reqs.length); await H.say(t); await H.wait(ms || 7000); return p.evaluate((n0) => ({ ai: window.__L.reqs.slice(n0).map((r) => r.user).join(" | "), v: window.__vitals().slice(-40).join("\n"), G: window.__G.slice() }), n0); };
  let r = await said("yo comí plifrandos fritos en la playa", 8000);
  const gem = r.G.filter((x) => x[0] === "gem");
  rec("the unsure turn is sent to Gemini with Profe's last line as context", gem.length === 1 && /teacher had just said/.test(gem[0][1]) && /plifrandos/.test(gem[0][1]), JSON.stringify(r.G).slice(0, 300));
  rec("Gemini's words become the turn (the AI gets «pescado»), no «¿Dijiste…?»", /pescado frito/.test(r.ai) && !/not sure what was said/.test(r.v), r.ai + "\n" + r.v.slice(-600));
  rec("the second listen is logged", /second listen \(\d+ ms\): «yo comí pescado/.test(r.v), r.v.slice(-600));
  await listening(); await H.wait(1700);
  await p.evaluate(() => { window.__G = []; window.__GR = { text: "algo", sure: 0.2 }; });
  r = await said("ayer vimos unos p****** muy grandes", 8000);
  rec("Gemini unsure → Profe checks «¿Dijiste…?» as before", r.G.some((x) => x[0] === "gem") && /not sure what was said/.test(r.v), JSON.stringify(r.G).slice(0, 200) + "\n" + r.v.split("\n").filter((l) => /call|stt/.test(l)).slice(-14).join("\n"));
  await listening(); await H.wait(1700);
  await p.evaluate(() => { window.__G = []; window.__tsSet("vc_second", "off"); });
  r = await said("sí", 5000); // answers the «¿Dijiste…?»
  await listening(); await H.wait(1700);
  r = await said("mañana vamos a comprar c****** nuevas", 8000);
  rec("setting off → no clip, no Gemini", !r.G.length && /not sure what was said/.test(r.v), JSON.stringify(r.G));
  await p.evaluate(() => { window.__tsSet("vc_second", "on"); window.__noClip = 1; window.__G = []; });
  const nc = await p.evaluate(() => window.__vcSecond(3000, "x", "test"));
  rec("no audio kept → no Gemini request", nc === null && !(await p.evaluate(() => window.__G.some((x) => x[0] === "gem"))), JSON.stringify(nc));
  // the panel mic (role-plays, practice): speech heard, no words → a second listen gives the answer
  await p.evaluate(() => { window.__noClip = 0; window.__G = []; window.__GR = { text: "quiero un café con leche", sure: 0.9 }; try { document.querySelector('[data-act="vc-end"]') && document.querySelector('[data-act="vc-end"]').click(); } catch (e) {} });
  await H.wait(2500);
  r = await p.evaluate(async () => { window.__got = null; const W = (ms) => new Promise((r) => setTimeout(r, ms));
    window.__listen((t) => { window.__got = t; });
    for (let k = 0; k < 3 && !window.__got; k++) { await W(1200); window.__astt.ev("speech", "start", window.__R.sid); await W(1300); window.__astt.ev("speech", "end", window.__R.sid); await W(200); window.__sttEnd(); }
    await W(3000); return { got: window.__got, G: window.__G.map((x) => x[0]), on: !!window.__vcOn, log: (window.__vitals ? "" : "") }; });
  rec("panel mic: speech with no words → Gemini's words are the answer", r.got === "quiero un café con leche" && r.G.includes("gem"), JSON.stringify(r));
  await p.evaluate(() => { window.__tsSet("gemKey", ""); });
  rec("no Gemini key → second listen is off", !(await p.evaluate(() => window.__vcSecondOk())));
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
