// v405 — from the S24 call log of 10 Dec 18:03–18:23 (build 202612102311): the app closed during a call; «Hola profe soy timer»
// (after the first turn was lost) and «My name is to Mark» went to the AI («Mark, it is nice to meet you»); the same «You got these
// words right: hablar, ella. Two things to fix.» on every try; «deberías» explained as «you would owe».
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 500))); };
  const H = await open({ init: () => { window.AndroidApp = { exits: () => JSON.stringify([{ t: Date.now() - 60000, reason: 3, pss: 1843200, importance: 100, desc: "lmk" }]) }; } }); const p = H.p;
  await H.wait(2500); await p.waitForFunction(() => window.__verbsReady, null, { timeout: 25000 }).catch(() => {});
  const v = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem("ruta-vitals") || "[]"); } catch (e) { return []; } });
  const vt = JSON.stringify(v);
  rec("Android's record of the last exit is logged at start («last exit …: low memory (Android closed it) · memory 1800 MB · on screen»)", /last exit [0-9:]+: low memory \(Android closed it\).*1800 MB.*on screen/.test(vt), vt.slice(-600));
  const DR = { src: "You should talk to her.", ans: ["Deberías hablar con ella."] };
  const t = await p.evaluate((it) => { const D = { it: Object.assign({ dir: "en-es" }, it), n: 1, tries: 0 }; const a = window.__trdT.brk("debes hablar a ella", D, window.__ad.checkEs("debes hablar a ella", D.it), 1).text; const b = window.__trdT.brk("debería hablar a ella", D, window.__ad.checkEs("debería hablar a ella", D.it), 2).text; const c = window.__trdT.brk("deberías hablar a ella", D, window.__ad.checkEs("deberías hablar a ella", D.it), 2).text; return { a, b, c }; }, DR);
  rec("First try praises what is right", /right: .*hablar/.test(t.a), t.a);
  rec("…another try at the same sentence doesn't repeat the same praise", !/(right|words right): [^.]*(hablar|ella)/.test(t.b), t.b);
  rec("…new right words are still praised («deberías»)", /right: .*deberías/.test(t.c), t.c);
  rec("«deberías» means «you should», never «owe»", /you should/.test(t.c) && !/owe/.test(t.a + t.b + t.c), JSON.stringify(t));
  await p.evaluate(() => { window.__setName(""); window.__loadVerbs && window.__loadVerbs(); });
  await H.wait(600);
  const said = async (text, ms, alts) => { const n0 = (await H.tts()).length; if (alts) await p.evaluate((a) => { window.__altsNext = a; }, alts); await H.say(text); await H.wait(ms || 6000); return (await H.tts()).slice(n0).map((e) => e.text).join(" "); };
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click());
  for (let i = 0; i < 80 && (await p.evaluate(() => (document.getElementById("vcall") || {}).dataset?.state)) !== "listening"; i++) await H.wait(250);
  await said("la misa no no", 7000);
  const g = await said("Hola profe soy timer", 7000);
  rec("After a lost first turn, «Hola profe soy timer» goes to the name check («¿Te llamas …?»), not the AI", /¿Te llamas Tim[ae]r\?/.test(g) && !/Quieres decir/.test(g), g);
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
