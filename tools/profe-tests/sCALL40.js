// v408 — Tab S9 FE log of 11 Dec 09:55–10:17 (build 202612110357): the page was closed by Android for memory as the 4th call in five
// minutes opened (every call left its graphics context and two 1024-px textures behind); a background AI job ran into the next call;
// «sobre | yo quiero» corrected to «sobre mí»; «estuve means I was; we need the word for I was»; «amigo sí» not taken as yes.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 500))); };
  const H = await open({ init: () => { window.__glc = { lose: 0, del: 0 }; try { const P = WebGLRenderingContext.prototype, dt = P.deleteTexture, ge = P.getExtension;
    P.deleteTexture = function (t) { window.__glc.del++; return dt.call(this, t); };
    P.getExtension = function (n) { const x = ge.call(this, n); if (x && n === "WEBGL_lose_context" && !x.__w) { const l = x.loseContext; x.loseContext = function () { window.__glc.lose++; return l.call(x); }; x.__w = 1; } return x; }; } catch (e) {} } });
  const p = H.p; await p.evaluate(() => { window.__loadVerbs && window.__loadVerbs(); window.__setName(""); }); await H.wait(2000);
  const q = await p.evaluate(() => window.__qf("No yo quiero hablar sobre yo quiero hablar sobre el verbo tarda"));
  rec("«…hablar sobre | yo quiero…» (a fresh start) is not corrected to «sobre mí»", !/m[ií] quiero/.test(JSON.stringify(q)), JSON.stringify(q));
  const q2 = await p.evaluate(() => window.__qf("es para yo"));
  rec("…«para yo» at the end is still «para mí»", /m[ií]/.test(JSON.stringify(q2)), JSON.stringify(q2));
  const b = await p.evaluate(() => { const it = { dir: "en-es", src: "What was your first flat like?", ans: ["¿Cómo era tu primer apartamento?"] }; const D = { it, n: 1, tries: 0 }; const t = "cómo estuve tu primer apartamento"; return window.__trdT.brk(t, D, window.__ad.checkEs(t, it), 2).text; });
  rec("Same meaning, other verb: «estuve also means 'I was', but it is «estar»; here we need «ser»»", /(also means|where something is or how it is now)/.test(b) && /estar/.test(b) && /ser/.test(b) && !/we need the word for I was/i.test(b), b);
  rec("A call can stop a background AI job (__natStopBg)", await p.evaluate(() => typeof window.__natStopBg === "function"));
  const said = async (text, ms) => { const n0 = (await H.tts()).length; await H.say(text); await H.wait(ms || 6000); return (await H.tts()).slice(n0).map((e) => e.text).join(" "); };
  const openCall = async () => { await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); for (let i = 0; i < 80 && (await p.evaluate(() => (document.getElementById("vcall") || {}).dataset?.state)) !== "listening"; i++) await H.wait(250); };
  const endCall = async () => { await p.evaluate(() => { const b = document.querySelector('[data-act="vc-end"]'); b && b.click(); }); await H.wait(1500); };
  await openCall();
  const a1 = await said("Hola profe soy timer", 6000);
  const a2 = await said("amigo sí", 6000);
  rec("«amigo sí» answers «¿Te llamas Timar?» as yes", /Te llamas Tim[ae]r/.test(a1) && /Mucho gusto/.test(a2), a1 + " || " + a2);
  const photo = await p.evaluate(() => !!(window.__vcPhoto && window.__vcPhoto.on && window.__vcPhoto.on()));
  await endCall(); await openCall(); await endCall();
  const g = await p.evaluate(() => window.__glc);
  rec("Ending a call frees Profe's photo graphics (textures deleted, context released)", !photo || (g.lose >= 2 && g.del >= 2), JSON.stringify(g) + " photo " + photo);
  rec("No page errors", !H.errs.length, H.errs.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})();
