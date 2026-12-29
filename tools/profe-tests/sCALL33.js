// v400 — Tab S9/S24 screenshot + log 10 Dec 10:03–10:06: «Right · ¡Eso es! duelen: the present (now, or usually) (ellos) of doler»
// read as if the whole sentence was right; the panel stayed on screen; «cómo se dice break» gave the whole sentence.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 800))); };
  const H = await open(); const p = H.p; await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => { window.__explEs = 0; window.__store().region = "latam"; });
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  let lastMsg = "";
  const turn = async (t, ms) => { await listening(); const n = (await H.tts()).length; await H.say(t); await H.wait(ms || 9000); const M = await H.msgs(); lastMsg = (M.filter((x) => /^P: /.test(x)).pop() || ""); return (await H.tts()).slice(n); };
  const txt = (a) => lastMsg + " || " + a.map((e) => e.text).join(" | ");
  const set = (it) => p.evaluate((it) => { window.__coach.set(it); const D = window.__coach.trd(); D.tries = 0; D.retry = 0; D.chunk = null; D.help = 0; D.askWord = 0; D.done = 0; }, it);
  const fbNow = () => p.evaluate(() => { const el = document.getElementById("vc-fb"); return el ? { hidden: el.hidden, all: !!el.querySelector(".vc-fball"), html: el.textContent, out: el.classList.contains("vc-fb-out") } : null; });
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  await turn("quiero practicar traduciendo oraciones", 9000);
  const FEET = { src: "My feet hurt.", ans: ["Me duelen los pies."], tags: [] };
  await set(FEET);
  await listening(); let n0 = (await H.tts()).length; await H.say("me duele la pies"); await H.wait(1800);
  let fb = await fbNow();
  rec("Partly right: the panel says «You got right» (not a bare «Right») and «To fix»", fb && !fb.hidden && !fb.all && /You got right/.test(fb.html) && /To fix/.test(fb.html), JSON.stringify(fb));
  await H.wait(8000); let a = (await H.tts()).slice(n0);
  rec("…spoken: «You got these words right» with the words apart («me», «pies»), never «me pies» as one phrase", /You got these/.test(txt(a)) && !/«me pies»/.test(lastMsg) && !/Right:/.test(lastMsg), txt(a));
  await listening(); await H.wait(2600); fb = await fbNow();
  rec("…the panel slides up and away once Profe has moved on (listening)", fb && fb.hidden, JSON.stringify(fb));
  await set(FEET);
  await p.evaluate(() => { window.__coach.trd().tries = 1; }); /* v454: the explanation only comes after a miss */ await listening(); n0 = (await H.tts()).length; await H.say("me duelen los pies"); await H.wait(1800);
  fb = await fbNow();
  rec("All right: a distinct «All correct» row", fb && !fb.hidden && fb.all && /All correct/.test(fb.html), JSON.stringify(fb));
  await H.wait(8000); a = (await H.tts()).slice(n0);
  rec("…said naturally: «All correct», «duelen» is «doler» … plural because «los pies» is plural; no «the present (now, or usually)»", /All correct/.test(txt(a)) && /plural because/.test(txt(a)) && /los pies/.test(txt(a)) && !/now, or usually/.test(txt(a)), txt(a));
  await set({ src: "At break time we used to eat mangoes from the school tree.", ans: ["En el recreo comíamos mangos del árbol del colegio."], tags: [] });
  a = await turn("cómo se dice break");
  rec("«cómo se dice break» gives one word, never the whole sentence", !/comíamos mangos/.test(txt(a)) && /recreo/.test(txt(a)), txt(a));
  await p.evaluate(() => window.__vc.end());
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length);
  await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
