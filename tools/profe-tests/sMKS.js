// v345 (S24: «the mock exam should test knowledge, like now, and also the skills with short-form versions of the question
// types the real exam at that level has — speaking, writing, listening, reading»).
const { chromium, devices } = require("playwright");
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" });
  await ctx.addInitScript(() => { window.__uttN = 0; const o = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = (u) => { window.__uttN++; try { o(u); } catch (e) {} }; });
  // v346: an Android-like voice (every speak() flushes what is playing, QUEUE_FLUSH) — several queued lines used to leave only the last
  const actx = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" });
  await actx.addInitScript(() => { let cur = null, t = null; window.__played = [];
    const S = { speaking: false, pending: false, paused: false, onvoiceschanged: null, getVoices: () => [], addEventListener() {}, removeEventListener() {}, pause() {}, resume() {},
      speak(u) { if (cur) { clearTimeout(t); const p = cur; cur = null; try { p.onerror && p.onerror({ error: "interrupted" }); } catch (e) {} } cur = u; S.speaking = true; try { u.onstart && u.onstart({}); } catch (e) {}
        t = setTimeout(() => { if (cur !== u) return; cur = null; S.speaking = false; window.__played.push(u.text); try { u.onend && u.onend({}); } catch (e) {} }, 200); },
      cancel() { if (cur) { clearTimeout(t); const p = cur; cur = null; S.speaking = false; try { p.onerror && p.onerror({ error: "interrupted" }); } catch (e) {} } } };
    Object.defineProperty(window, "speechSynthesis", { value: S, configurable: true }); });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  const R = []; const rec = (n, ok, i) => { R.push(ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + i)); };
  const go = async (h) => { await p.evaluate((h) => { location.hash = h; }, h); await p.waitForTimeout(1300); };
  // v350: one question per page — open the page of item i (question qi)
  const pgOf = (pg, i, qi) => pg.evaluate(([i, qi]) => { const P = __mp.pages(__mp.st().lv), k = P.findIndex((x) => x.i === i && (qi == null || x.qi === qi)); __mp.go(k); return k; }, [i, qi == null ? null : qi]);
  const at = async (i, qi) => { await pgOf(p, i, qi); await p.waitForTimeout(250); };
  await p.goto("http://localhost:8766/#inicio"); await p.waitForTimeout(1200);
  const lv = ["a1", "a2", "b1", "b2", "c1", "c2"], all = [];
  for (const l of lv) { await go("#" + l + "-mock");
    all.push(await p.evaluate((l) => { const L = COURSE.find((c) => c.id === l), items = window.__mk.data()[l], P = __mp.pages(l), ins = [];
      const heads = [...document.querySelectorAll(".mkp-parts li span")].slice(1).map((x) => x.textContent.replace(/^Prueba \d+ · /, ""));
      items.forEach((it, i) => { __mp.go(P.findIndex((x) => x.i === i)); const e = document.querySelector(".mkp .mk-ins"); ins.push(e ? e.textContent : ""); }); __mp.go(-1);
      return { l, part1: P.filter((x) => x.t === "k").length, tests: L.exam.tests.map((t) => t.n), heads, kinds: [...new Set(items.map((it) => it.k))].sort().join(","), cards: new Set(P.filter((x) => x.t !== "k").map((x) => x.i)).size, n: items.length,
        perPage: P.length === 10 + items.reduce((a, it) => a + (it.q ? it.q.length : 1), 0), eaten: ins.some((x) => /\?\./.test(x)) }; }, l)); }
  rec("every level keeps its 10 knowledge questions (Part 1)", all.every((x) => x.part1 === 10), JSON.stringify(all.map((x) => x.part1)));
  rec("Part 2 has a short task for every prueba of that level's DELE, under its official name", all.every((x) => x.heads.join("|") === x.tests.join("|") && x.cards === x.n && x.perPage), JSON.stringify(all.map((x) => [x.l, x.heads.length, x.tests.length])));
  rec("every level tests reading, listening, writing and speaking", all.every((x) => x.kinds === "listen,read,speak,write"), JSON.stringify(all.map((x) => x.kinds)));
  rec("instructions keep their quoted questions intact (no «…» eaten by the page)", all.every((x) => !x.eaten), "");
  await p.evaluate(() => window.__gradeReady()); const models = await p.evaluate(() => { const D = window.__mk.data(), bad = []; for (const l in D) D[l].forEach((it, i) => { if (!it.model) return; const r = window.__mk.check(l, i, it.model); if (!r || r.score !== 25) bad.push(l + "#" + i + " " + (r && r.score)); }); return bad; });
  rec("every model answer gets 25 / 25 on the four DELE criteria", !models.length, models.join(" | "));
  await p.evaluate(() => { localStorage.clear(); }); await p.reload(); await p.waitForTimeout(1200); await go("#a2-mock");
  await at(0, 0); const one = await p.evaluate(() => ({ qs: document.querySelectorAll(".mkp .mk-q > li").length, nav: !!document.querySelector(".mkp-nav"), tab: getComputedStyle(document.querySelector(".tabbar")).display }));
  await p.evaluate(() => document.querySelector('[data-act="mk-opt"][data-i="0"][data-q="0"][data-o="1"]').click()); await p.waitForTimeout(150); const r0 = await p.evaluate(() => document.querySelectorAll('[data-mkc="0"] .mk-opt.right').length);
  await at(0, 1); await p.evaluate(() => document.querySelector('[data-act="mk-opt"][data-i="0"][data-q="1"][data-o="0"]').click()); await p.waitForTimeout(150);
  const mc = await p.evaluate(() => { const c = document.querySelector('[data-mkc="0"]'); return { right: c.querySelectorAll(".mk-opt.right").length, wrong: c.querySelectorAll(".mk-opt.wrong").length }; });
  await p.evaluate(() => __mp.go(__mp.st().n)); await p.waitForTimeout(300); mc.sum = await p.evaluate(() => document.querySelector(".mkp-end .mk-sum").innerText); mc.one = one; mc.r0 = r0;
  rec("one question per page (with its text), a fixed Back / Next bar, no tab bar; reading answers marked at once and counted on the results page", one.qs === 1 && one.nav && one.tab === "none" && r0 === 1 && mc.right === 1 && mc.wrong === 1 && /Comprensión de lectura\s*1 \/ 3/.test(mc.sum), JSON.stringify(mc));
  await at(1, 0); const ls = await p.evaluate(async () => { const n0 = window.__uttN; document.querySelector('[data-act="mk-play"][data-i="1"]').click(); await new Promise((r) => setTimeout(r, 300)); const tr0 = !!document.querySelector('[data-mkc="1"] details');
    document.querySelector('[data-act="mk-opt"][data-i="1"][data-q="0"][data-o="1"]').click(); await new Promise((r) => setTimeout(r, 100)); return { spoke: window.__uttN - n0, tr0 }; });
  await at(1, 1); await p.evaluate(() => document.querySelector('[data-act="mk-opt"][data-i="1"][data-q="1"][data-o="1"]').click()); await p.waitForTimeout(200);
  ls.tr1 = await p.evaluate(() => /Transcript/.test(document.querySelector('[data-mkc="1"]').textContent));
  rec("listening plays the recording (Spanish voices) and shows the transcript only after answering", ls.spoke >= 1 && !ls.tr0 && ls.tr1, JSON.stringify(ls));
  await at(3); const wr = await p.evaluate(async () => { const ta = document.querySelector('[data-mk="3"]'); ta.value = "Hola. Fui a la playa."; ta.dispatchEvent(new Event("input", { bubbles: true })); const wc = document.querySelector('[data-wc="3"]').textContent;
    document.querySelector('[data-act="mk-check"][data-i="3"]').click(); await new Promise((r) => setTimeout(r, 1500)); const c = document.querySelector('[data-mkc="3"]');
    return { wc, band: c.querySelector(".mk-band").textContent, no: c.querySelectorAll(".mk-pt.no").length, model: !!c.querySelector(".mk-model") }; });
  rec("writing: live word count; a too-short answer gets its missing points named, a mark and the model answer", /^5 words/.test(wr.wc) && /^\d+ \/ 25 · (Below pass|Needs work)/.test(wr.band) && wr.no >= 2 && wr.model, JSON.stringify(wr));
  await at(4); const sp = await p.evaluate(() => { const c = document.querySelector('[data-mkc="4"]'); return { mic: !!c.querySelector('[data-act="mk-mic"]'), cues: c.querySelectorAll(".mk-cues li").length, scene: !!c.querySelector(".mk-scene"), ta: !!c.querySelector(".mk-ta") }; });
  rec("speaking: cues, a photo description, a mic button and a box to type what you would say", sp.mic && sp.cues >= 3 && sp.scene && sp.ta, JSON.stringify(sp));
  await p.reload(); await p.waitForTimeout(1500); await go("#a2-mock");
  const intro = await p.evaluate(() => (document.querySelector(".mkp-in") || {}).innerText || "");
  await at(0, 1); const kr = await p.evaluate(() => document.querySelectorAll('[data-mkc="0"] .mk-opt.right').length); await at(3); const kb = await p.evaluate(() => (document.querySelector('[data-mkc="3"] .mk-band') || {}).textContent || "");
  const kept = { right: kr, band: kb, cont: /Continue · question/.test(intro) };
  rec("answers and marks are kept when you come back; the overview offers «Continue»", kept.right === 1 && /\/ 25/.test(kept.band) && kept.cont, JSON.stringify(kept));
  await p.setViewportSize({ width: 360, height: 760 }); const fit = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  rec("nothing runs off the side on a 360 px phone", fit, "");
  const cj = await p.evaluate(() => { const K = window.__sk, bad = []; let n = 0; COURSE.forEach((c) => c.units.forEach((u, i) => { const id = c.id + "-u" + (i + 1), T = K.topic(id); if (!T) return; T.secs.forEach((_, si) => [1, 2, 3].forEach((sd) => K.bank(id, si, sd).forEach((d) => { if (d.type !== "conj") return; n++; if (!d.tn || /\(|Uds?\./.test(d.verb + d.person)) bad.push(id + " " + d.verb + " · " + d.person); }))); })); return { n, bad }; });
  rec("every conjugation drill names its tense / mood, with the verb alone and the person in full (S24: «tener (-go + e→ie) · ellos / Uds.»)", cj.n > 20 && !cj.bad.length, JSON.stringify(cj).slice(0, 300));
  { const ap = await actx.newPage(); await ap.goto("http://localhost:8766/#inicio"); await ap.waitForTimeout(1000); const out = [];
    for (const l of ["a1", "a2", "b1", "b2", "c1", "c2"]) { await ap.evaluate((l) => { location.hash = "#" + l + "-mock"; }, l); await ap.waitForTimeout(1200);
      out.push(await ap.evaluate(async (l) => { const items = window.__mk.data()[l], res = []; for (let i = 0; i < items.length; i++) { if (items[i].k !== "listen") continue; window.__played = [];
        __mp.go(__mp.pages(l).findIndex((x) => x.i === i)); document.querySelector('[data-act="mk-play"][data-i="' + i + '"]').click(); const n = items[i].audio.length; for (let w = 0; w < 60 && window.__played.length < n; w++) await new Promise((z) => setTimeout(z, 100)); await new Promise((z) => setTimeout(z, 300));
        res.push(l + "#" + i + " " + window.__played.length + "/" + n); } return res; }, l)); }
    const flat = out.flat(), bad = flat.filter((x) => { const m = / (\d+)\/(\d+)$/.exec(x); return m[1] !== m[2]; });
    await ap.evaluate(() => { location.hash = "#a1-u2"; }); await ap.waitForTimeout(1500);
    const dl = await ap.evaluate(async () => { const b = document.querySelector('[data-act="play-dlg"]'); if (!b) return "no dialogue"; window.__played = []; b.click(); await new Promise((z) => setTimeout(z, 4000)); const L = COURSE.find((c) => c.id === "a1").units[1]; const D = [L.d].concat(L.dd || []).filter((x) => x && x.l && x.l.length)[+(b.dataset.k || 0)]; return window.__played.length + "/" + D.l.length; });
    rec("every listening recording plays to the end on an Android-like voice (every line, not just the last), and so do lesson dialogues", flat.length >= 8 && !bad.length && /^(\d+)\/\1$/.test(dl), JSON.stringify({ bad, dl, n: flat.length })); }
  rec("no page errors", !errs.length, errs.join(" | "));
  const ok = R.every(Boolean); console.log(ok ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED"); await b.close(); process.exit(ok ? 0 : 1); })();
