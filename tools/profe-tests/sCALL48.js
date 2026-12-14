// v418 — S24 call 13 Dec 18:43–18:45 (translation practice, Gemma). After Profe's correction («It's «una película» here, not «la película»…»)
// the learner asked about it three times; each turn was taken as a new topic. A follow-up about the last correction must be answered
// about that correction, truthfully, and the same sentence must come back.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 900))); };
  const H = await open(); const p = H.p;
  await H.wait(7500);
  await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => { window.__explEs = 0; window.__store().region = "latam"; });
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const turn = async (t, ms) => { await listening(); const n = (await H.tts()).length; await H.say(t); await H.wait(ms || 9000); await listening(); return (await H.tts()).slice(n); };
  const txt = (a) => a.map((e) => e.text).join(" | ");
  const set = (it) => p.evaluate((it) => { window.__coach.set(it); const D = window.__coach.trd(); D.tries = 0; D.retry = 0; D.chunk = null; D.help = 0; }, it);
  await p.evaluate(() => window.__setName("Timar", true));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7000); await listening();
  await turn("quiero practicar traduciendo oraciones", 9000);
  const FILM = { dir: "en-es", src: "We stayed at home and watched a film.", ans: ["Nos quedamos en casa y vimos una película."] };
  await set(FILM);
  let a = await turn("nos quedamos en casa y vimos la película");
  rec("the correction names una vs la", /una película/.test(txt(a)) && /'a'/.test(txt(a)), txt(a));
  a = await turn("so why is it that we're using una versus using la");
  rec("«why una versus la» is answered about this sentence: 'a film' → una, 'the' → la", /English says '?a film/.test(txt(a)) && /means '?a'? and/.test(txt(a)) && /means '?the/.test(txt(a)) && !/femenin[oa] porque|porque película es/i.test(txt(a)), txt(a));
  rec("…and the same sentence comes back", /watched a film/.test(txt(a)) && !/qu[eé] otra cosa|qu[eé] hora/i.test(txt(a)), txt(a));
  a = await turn("pero profe a la hora El oración dice");
  const st = await p.evaluate(() => { const v = (window.__vlogDump && window.__vlogDump()) || ""; return String(v).slice(-3000); }).catch(() => "");
  rec("«pero profe… la oración dice» is a follow-up, not a new topic", !/qu[eé] hora es|hablando de la hora/i.test(txt(a)) && /watched a film/.test(txt(a)), txt(a));
  const f = await p.evaluate(() => { const D = window.__coach.trd(); D.fb = { said: "nos quedamos en casa y vimos la película", bad: ["It's «una película» here, not «la película»."], at: Date.now(), it: D.it }; return [window.__trdFollow("no no no I'm saying that the sentence the feeling the movie"), window.__trdFollow("nos quedamos en casa y vimos una película"), window.__trdFollow("por qué camino vamos")]; });
  rec("«no no no, I'm saying that the sentence…» goes to the AI with the sentence, the answer and the correction", f[0] && /FOLLOW-UP/.test(f[0].steer || "") && /watched a film/.test(f[0].steer) && /una película/.test(f[0].steer), JSON.stringify(f[0]));
  rec("a right answer is not a follow-up", !f[1], JSON.stringify(f[1]));
  const t3 = await p.evaluate(() => { window.__coach.set({ dir: "en-es", src: "We stayed at home and watched a film.", ans: ["Nos quedamos en casa y vimos una película."] }); return 1; });
  void t3;
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAIL of " + R.length);
  await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
