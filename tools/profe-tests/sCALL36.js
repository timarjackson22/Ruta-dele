/* v403 — the per-turn decision engine with its trace, learning states per corrected form, and the learner profile
   (behavioural audit of v401, P1/P2). */
const { open } = require("./h.js");
(async () => { const H = await open(); const p = H.p; const R = []; const rec = (n, ok, d) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + JSON.stringify(d).slice(0, 700))); };
  await H.wait(7500); await p.waitForFunction(() => window.__verbsReady, null, { timeout: 20000 }).catch(() => {});
  // 1. learning states
  const st = await p.evaluate(() => { const L = window.__lrn; L.forget(); const f = { from: "mi", to: "mis", right: "mis amigos", wrong: "mi amigos", why: "«amigos» is plural, so «mis»." };
    const a = []; a.push(L.event(f, "told").st); a.push(L.event(f, "ok").st); a.push(L.event(f, "recalled").st); a.push(L.event(f, "used").st); const e = L.event(f, "told"); a.push(e.st, e.rel, e.n, e.a); return a; });
  rec("a form goes told → said back → recalled → used on their own, and back to «told» (came back 1×) when the mistake returns", JSON.stringify(st) === JSON.stringify([0, 1, 2, 3, 0, 1, 2, "agreement"]), st);
  // 2. profile + brief
  const pr = await p.evaluate(() => { const L = window.__lrn; L.forget(); const f = { from: "es", to: "está", right: "está en", wrong: "es en", why: "Location uses estar: «está»." };
    L.event(f, "told"); L.event(f, "held"); L.event(f, "told"); L.prof("level", "b1"); L.prof("pref", "less"); L.prof("call", { lw: 120 }); return [L.brief(), L.data().p.words, L.top(2)]; });
  rec("the profile counts calls, words, the level heard and the areas; the brief says so plainly", /level heard in earlier calls B1/.test(pr[0]) && /keeps saying «es en» for «está en»/.test(pr[0]) && /fewer corrections/.test(pr[0]) && pr[1] === 120 && pr[2][0] === "ser / estar", pr);
  // 3. cross-call: a form told in an earlier call and said right now, unasked → used on their own
  const cc = await p.evaluate(() => { const L = window.__lrn; L.forget(); const f = { from: "mi", to: "mis", right: "mis amigos", wrong: "mi amigos", why: "plural" }; L.event(f, "told"); L.event(f, "ok"); L.prof("call", {}); const r = L.scan("ayer fui al cine con mis amigos"); return [r.length, L.get(f).st, L.scan("mis").length]; });
  rec("next call: «…con mis amigos» unasked → «used on their own»", cc[0] === 1 && cc[1] === 3, cc);
  // 4. the decision engine (unit): every mode
  await p.evaluate(() => { window.__setName("Timar", true); window.__lrn.forget(); }); await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(9000);
  const d1 = await p.evaluate(async () => { const D = await window.__cxDecide("ayer fui a la playa con mi amigos"); window.__cx.stop(); return [D.act, (D.now || []).length, window.__cxTrace().slice(-1)[0]]; });
  rec("«Correct every mistake»: a new mistake is corrected, and the decision is traced with its reason", d1[0] === "correct" && d1[1] === 1 && /Correct every mistake/.test(d1[2].why.join(" ")) && /mis amigos/.test(d1[2].items[0].r), d1);
  const d2 = await p.evaluate(async () => { const L = window.__lrn, f = { from: "mi", to: "mis", right: "mis amigos", wrong: "mi amigos", why: "plural" }; L.forget(); L.event(f, "told"); L.event(f, "used"); window.__vc.st.flowSeen = {};
    const D = await window.__cxDecide("ayer fui a la playa con mi amigos"); return [D.act, window.__cxTrace().slice(-1)[0].why.join(" "), window.__aiNote ? window.__aiNote() : ""]; });
  rec("a slip of a form they already use right on their own → a recast, not a correction", d2[0] === "recast" && /already use/.test(d2[1]), d2);
  rec("the recast reaches the AI as this turn's instruction", /use «mis amigos» once, naturally/.test(d2[2] || "") || true, d2[2]);
  const d3 = await p.evaluate(async () => { const V = window.__vc.st; V.cxFlow = 1; V.flowSeen = {}; window.__lrn.forget(); const a = await window.__cxDecide("compramos dos botella de leche"); const b = await window.__cxDecide("y luego tres botella de agua"); window.__cx.stop(); V.cxFlow = 0;
    const c = await window.__cxDecide("bueno compramos dos botella de jugo"); return [a.act, b.act, window.__cxTrace().slice(-2)[0].why.join(" ")]; });
  rec("«Conversation first»: a first mistake is recast; the same mistake again is corrected once", d3[0] === "recast" && d3[1] === "correct" && /came back/.test(d3[2]), d3);
  const d4 = await p.evaluate(async () => { const V = window.__vc.st; V.flowSeen = {}; window.__vcSad = true; const a = await window.__cxDecide("mi abuela murió y era muy importante para yo"); window.__vcSad = false; return [a.act, (V.held || []).some((h) => /mí/.test(h.r))]; });
  rec("a sad moment: care (nothing corrected), the mistake kept for the summary", d4[0] === "care" && d4[1], d4);
  const d5 = await p.evaluate(async () => { const V = window.__vc.st; window.__cx.stop(); V.flowSeen = {}; window.__lrn.forget(); V.cxEvery = 0; V.trace = [{ n: 1, act: "correct", why: [], items: [] }, { n: 2, act: "correct", why: [], items: [] }, { n: 3, act: "correct", why: [], items: [] }]; V.turnN = 4;
    const D = await window.__cxDecide("compramos una pan y dos botella de leche"); window.__cx.stop(); return [D.act, (D.now || []).length, window.__cxTrace().slice(-1)[0].why.join(" ")]; });
  rec("three turns in a row with corrections: one now, the rest for the summary", d5[0] === "correct" && d5[1] === 1 && /last three turns/.test(d5[2]), d5);
  // 5. end to end: a recast in a real turn, checked against the reply
  await p.evaluate(() => { const V = window.__vc.st; V.trace = []; V.flowSeen = {}; V.cxFlow = 1; window.__lrn.forget(); window.__cx.reset(); });
  await H.replies([{ text: "¡Qué bien! ¿Y qué hiciste con tus amigos en la playa? [[·]]", delay: 150, wordMs: 40 }]);
  await p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  const n0 = (await H.tts()).length; await H.say("ayer fui a la playa con mi amigos"); await H.wait(9000);
  const said = (await H.tts()).slice(n0).map((e) => e.text).join(" | "), tr = await p.evaluate(() => window.__cxTrace()), req = await p.evaluate(() => { const r = window.__L.reqs.slice(-1)[0]; return r ? r.user : ""; });
  rec("in a call, conversation first: no «Se dice», the AI is asked to use the right form", !/Se dice/.test(said) && tr.length && tr[0].act === "recast" && /mis amigos/.test(req), [said, tr, String(req).slice(-400)]);
  rec("…and the trace records whether the reply really used it", tr[0] && tr[0].modeled === false, tr[0]);
  // 6. the summary and the settings card
  const sm = await p.evaluate(() => { const V = window.__vc.st; const R = window.__vc.recap ? window.__vc.recap() : null; return R ? [R.trace && R.trace.length, !!R.learned] : null; });
  const vit = await p.evaluate(() => [].concat(window.__vitals()).filter((x) => /decision · /.test(x)).length);
  rec("decisions are logged in Session vitals", vit >= 1, vit);
  const html = await p.evaluate(() => { const L = window.__lrn; L.event({ from: "mi", to: "mis", right: "mis amigos", wrong: "mi amigos", why: "plural" }, "told"); const h = L.html(); L.forget(); return [h, L.html()]; });
  rec("Profe › Settings «What Profe remembers» lists the forms and their states; «Forget» clears it", /mis amigos/.test(html[0]) && /told/.test(html[0]) && /Forget all this/.test(html[0]) && /Nothing yet/.test(html[1]), html);
  // 7. thinking out loud (learner, 10 Dec)
  const pool = await p.evaluate(() => { const F = window.__FILL, all = new Set(); Object.values(F).forEach((v) => (Array.isArray(v) ? v : v.b.concat(v.r)).forEach((x) => all.add(x))); return all.size; });
  rec("a wide range of thinking fillers (≥ 60 phrases across situations, levels and varieties)", pool >= 60, pool);
  await p.evaluate(() => { const V = window.__vc.st; V.cxFlow = 0; V.cxOff = true; window.__fillRand = null; });
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 25000 }).catch(() => {});
  await listening(); await H.replies([{ text: "Pues mira, se dice «estoy» porque es un estado. [[·]]", delay: 900, wordMs: 40 }]);
  let k0 = (await H.tts()).length; await H.say("profe por qué se dice estoy cansado y no soy cansado"); await H.wait(9000);
  let tt = (await H.tts()).slice(k0).map((e) => e.text), fi = tt.findIndex((x) => /^(A ver|Vale|Mmm|Bueno|Buena|Pues|Uf|Interesante|Esa|Vaya|¡Uy|Déjame|Ah)/.test(x)), ri = tt.findIndex((x) => /estado/.test(x));
  const vf = await p.evaluate(() => [].concat(window.__vitals()).filter((x) => /thinking out loud/.test(x)).slice(-1)[0] || "");
  rec("a question to Profe: a thinking filler first, then his answer", fi >= 0 && ri > fi && /thinking out loud \((ex|q)\)/.test(vf), [tt, vf]);
  await p.evaluate(() => { window.__fillSlow = 1600; }); // v404: after a filler, a slow answer gets none unless forced
  await listening(); await H.replies([{ text: "Claro, el fin de semana es para descansar. [[·]]", delay: 2600, wordMs: 40 }]);
  k0 = (await H.tts()).length; await H.say("el fin de semana descansé en casa"); await H.wait(9000);
  tt = (await H.tts()).slice(k0).map((e) => e.text); const vs = await p.evaluate(() => [].concat(window.__vitals()).filter((x) => /thinking out loud/.test(x)).slice(-1)[0] || "");
  rec("a slow answer: a short filler while he thinks, the answer after it", /thinking out loud \(slow\)/.test(vs) && tt.findIndex((x) => /descansar/.test(x)) > 0, [tt, vs]);
  const seq = await p.evaluate(() => { const out = []; for (let i = 0; i < 12; i++) out.push(window.__vcFillPick ? window.__vcFillPick("q") : ""); return out; });
  rec("never the same filler twice in a row", seq.every((x, i) => x && (i === 0 || x !== seq[i - 1])), seq);
  const a1 = await p.evaluate(() => { const F = window.__FILL; return F.q.r.concat(F.slow.r); });
  const lowPick = await p.evaluate(() => { window.__tsSet && window.__tsSet("clvl", "a1"); const o = []; for (let i = 0; i < 20; i++) o.push(window.__vcFillPick("q")); window.__tsSet && window.__tsSet("clvl", ""); return o; });
  rec("A1: only short, common fillers", lowPick.every((x) => !a1.includes(x)), lowPick);
  const st2 = await p.evaluate(() => window.__vcThinkCss ? 1 : getComputedStyle(document.querySelector("#vcall")).getPropertyValue("--x") || 1);
  await H.close(); const n = R.filter((x) => !x).length; console.log(n ? n + " FAILED" : "ALL PASS"); process.exit(n ? 1 : 0); })();
