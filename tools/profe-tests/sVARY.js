// v414 — learner, 12 Dec 10:49: «it says "next one"… I need something more natural like "try this one", or other varieties… as a
// general rule it needs to appear flexible and natural». Translation practice in a call: every new sentence is introduced
// differently (no two the same in a row, never «Next one»), the English sentence still goes to the English voice, the AI briefs
// ask for varied wording, and the varied lines stay within the phone AI's prompt budget.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 500))); };
  const H = await open(); const p = H.p; await p.evaluate(() => { window.__setName("Timar", true); window.__varyOff = 0; });
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 });
  const said = async (fn, ms) => { const n = (await H.tts()).length; await fn(); await H.wait(ms || 8000); return (await H.tts()).slice(n).map((e) => e.text).join(" "); };
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(6000); await listening();
  await said(() => H.say("yo quiero practicar traduciendo oraciones"), 9000);
  const leads = [], voiceOk = [];
  const nz = (x) => String(x || "").toLowerCase().replace(/[^a-z' ]+/g, " ").replace(/\s+/g, " ").trim();
  for (let k = 0; k < 4; k++) {
    await listening(); await H.wait(1700);
    const it = await p.evaluate(() => { const D = window.__trd(); return D && D.it ? { src: D.it.src, ans: D.it.ans[0] } : null; });
    if (!it) break;
    const n = (await H.tts()).length;
    const s = await said(() => H.say(it.ans), 9000);
    const it2 = await p.evaluate(() => { const D = window.__trd(); return D && D.it ? { src: D.it.src } : null; });
    if (!it2) break;
    const i = s.indexOf(it2.src.slice(0, 12)); const before = (i > 0 ? s.slice(0, i) : s).trim();
    const lead = (before.match(/(Try this one|Here's another one|Let's try this one|OK, how about this one|Now have a go at this|Your turn with this one|Here's the next one|Let's see this one|Ahora, traduce al español|Vamos con esta|A ver esta|Prueba con esta|Te toca|Otra más|Ahora esta|Ahora:)/g) || []).pop() || "(none) " + before.slice(-60);
    leads.push(lead);
    const tts = (await H.tts()).slice(n); const en = tts.find((e) => nz(e.text).includes(nz(it2.src.replace(/\s*\([^)]*\)/g, ""))));
    voiceOk.push(!!(en && /^en/.test(en.lang || "")));
  }
  rec("Four new sentences were introduced", leads.length >= 4, JSON.stringify(leads));
  let rep = 0; for (let i = 1; i < leads.length; i++) if (leads[i] === leads[i - 1]) rep++;
  rec("…each one differently from the one before, never «Next one», at least 3 different openers", rep === 0 && !leads.some((l) => /none|Next one/.test(l)) && new Set(leads).size >= 3, JSON.stringify(leads));
  rec("…and the English sentence is still said by the English voice", voiceOk.length && voiceOk.every(Boolean), JSON.stringify(voiceOk));
  const v = await p.evaluate(() => { window.__varyOff = 0; const out = {}; for (const k of ["again", "sayIt", "chunkEn", "nextAsk"]) { const a = []; for (let i = 0; i < 10; i++) a.push(window.__vary(k, window.__VY[k])); out[k] = a; } return out; });
  const okV = Object.values(v).every((a) => a.every((x, i) => i === 0 || x !== a[i - 1]) && new Set(a).size >= 3);
  rec("«Try again», «Now you say it», piece-by-piece and verb prompts vary too (no repeat in a row)", okV, JSON.stringify(v));
  const br = await p.evaluate(() => { try { return { full: /vary how you introduce/.test(window.__rulesTest ? window.__rulesTest() : document.documentElement.innerHTML), core: /Vary your wording/.test(document.documentElement.innerHTML) }; } catch (e) { return { e: String(e) }; } });
  rec("The AI briefs ask for varied wording", br.full && br.core, JSON.stringify(br));
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
