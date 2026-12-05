// v303 — today's session as one flowing quest: 10 flashcards then stop, role-play, 10 translations, 10 conjugations,
// writing; a Next at the end of every task, Profe's coaching pop-in with a mood, a task progress bar, the quest map.
// Also checks the role-play content: every role-play has 8–10 turns and new situations exist at every level.
const { chromium, devices } = require("playwright"); const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "sVC.js"), "utf8"); const INIT = eval(src.match(/const INIT = (\(\) => \{[\s\S]*?\n\};)/)[1]);
const URL = process.env.URL || "http://localhost:8766/";
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 400))); };
  const b = await chromium.launch(); const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" }); await c.addInitScript(INIT); const p = await c.newPage(); await p.addInitScript(() => { window.__noWin = 1; }); /* v322: the quest-complete celebration only in its own check */ const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(URL + "#hoy"); await p.waitForTimeout(1800);
  // content
  const rp = await p.evaluate(() => { const L = ["a1", "a2", "b1", "b2", "c1", "c2"], R = window.__rpAll ? window.__rpAll() : [];
    return { n: R.length, short: R.filter((r) => r.steps.length < 8 || r.steps.length > 10).map((r) => r.id), per: L.map((l) => R.filter((r) => r.lvl === l).length), cats: [...new Set(R.map((r) => r.cat))] }; });
  rec("Every role-play has 8–10 Profe turns", rp.n >= 150 && !rp.short.length, JSON.stringify(rp));
  rec("More situations at every level (26+ each), incl. sport & leisure", rp.per.every((x) => x >= 26) && rp.cats.includes("sport & leisure"), JSON.stringify(rp.per));
  // the quest map
  const map = await p.evaluate(() => [...document.querySelectorAll(".qmap .qn")].map((l) => l.className.replace("qn ", "") + ":" + ((l.querySelector("b") || {}).textContent || "")));
  rec("Quest map: every task a stop (cards, drill, role-play, 10 translations, 10 conjugations, writing) + finish line, the first is «now»", /now:/.test(map[0]) && map.some((x) => /Role-play/.test(x)) && map.some((x) => /Translate 10/.test(x)) && map.some((x) => /Conjugate 10/.test(x)) && map.some((x) => /Writing/.test(x)) && /goal/.test(map[map.length - 1]), map.join(" | "));
  // v304: the map is really styled (v303's CSS vanished and the phone showed a numbered list of underlined links)
  const sty = await p.evaluate(() => { const ol = document.querySelector(".qmap"), a = document.querySelector(".qmap .qn-a"), ic = document.querySelector(".qmap .qn-ic"), cs = (e) => getComputedStyle(e);
    const icons = [...document.querySelectorAll(".qmap .qn-ic svg")].length, stops = document.querySelectorAll(".qmap .qn").length;
    return { list: cs(ol).listStyleType, ul: cs(a).textDecorationLine, disp: cs(a).display, w: ic.getBoundingClientRect().width, bg: cs(ic).backgroundImage.slice(0, 15), icons, stops, css: !!document.getElementById("hoy-css") }; });
  rec("Quest map is styled: icon tile per stop, no list numbers, no underlines", sty.css && sty.list === "none" && sty.ul === "none" && sty.disp === "flex" && sty.w >= 50 && /gradient/.test(sty.bg) && sty.icons === sty.stops, JSON.stringify(sty));
  await p.screenshot({ path: "/tmp/hoy-map.png", fullPage: false });
  // flashcards: progress bar, stop at 10, coach with mood
  await p.evaluate(() => document.querySelector('.qmap a[data-hoy="cards"]').click()); await p.waitForTimeout(900);
  // v305: one tracker under the top bar (segments per step, the task's n/10, map + Next), Apple-style, not over the header
  const getTrk = () => p.evaluate(() => { const t = document.getElementById("hoytrk"), h = document.querySelector("header, .nb, #nb"), cs = (e) => getComputedStyle(e); if (!t) return null; const nx = t.querySelector(".ht-next"), r = t.getBoundingClientRect();
    return { segs: t.querySelectorAll(".ht-seg i").length, plan: window.__hoyPlan().length, done: t.querySelectorAll(".ht-seg i.c b").length, lbl: (t.querySelector(".ht-l") || {}).textContent, n: (t.querySelector(".ht-n") || {}).dataset ? t.querySelector(".ht-n").dataset.n : "", ul: nx ? cs(nx).textDecorationLine : "x", nbg: nx ? cs(nx).backgroundColor : "", map: !!t.querySelector(".ht-map svg"), top: r.top, pos: cs(t).position, hb: h ? h.getBoundingClientRect().bottom : 0, pill: !!document.querySelector("#hoypill") }; });
  await p.evaluate(() => { window.__said = []; const sp = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = (u) => { window.__said.push(u.text); return sp(u); }; window.__flips = 0; const f = window.__sfx; window.__sfx = (k) => { if (k === "flip") window.__flips++; return f(k); }; });
  let prog = "", trk = null;
  for (let i = 0; i < 14; i++) { const fl = await p.$('[data-act="sr-flip"]'); if (fl) { await fl.click(); await p.waitForTimeout(350); } const r = await p.$('[data-act="sr-rate"][data-e="' + (i === 2 ? 1 : 3) + '"]'); if (!r) break; await r.click(); await p.waitForTimeout(380); const sk = await p.$('[data-act="pc-skip"]'); if (sk) { await sk.click(); await p.waitForTimeout(250); } if (i === 4) { prog = await p.evaluate(() => (window.__hoyHT() || {}).lbl || ""); globalThis.__inTask0 = await p.evaluate(() => !!document.getElementById("hoytrk")); await p.screenshot({ path: "/tmp/hoy-trk.png" }); } }
  rec("Flashcards show their own progress bar (n/10)", /Flashcards · \d+\/10/.test(prog), prog);
  rec("Flashcards stop after 10 with «Step done · Next: Quick drill»", await p.evaluate(() => /Next: Quick drill/.test((document.querySelector(".hoyfin") || {}).textContent || "")));
  await p.waitForTimeout(2500);
  const co = await p.evaluate(() => { const c = document.getElementById("hcoach"); return c ? { cls: c.className, t: c.textContent, face: !!c.querySelector(".hc-face svg"), next: !!c.querySelector(".hc-next") } : null; });
  rec("Profe pops in after the task: video face, mood, what went well, what to work on, Next", co && co.face && /m-(joy|proud|enc|sup)/.test(co.cls) && /Went well/.test(co.t) && /Work on/.test(co.t) && co.next, JSON.stringify(co));
  const snd = await p.evaluate(() => ({ last: window.__sfxN, kind: window.__sfxLast, said: window.__said.join(" | "), flips: window.__flips }));
  rec("Each card flip plays the page-flip sound", snd.flips >= 9, JSON.stringify(snd));
  rec("Profe's pop-in plays a chime, then he speaks (panel closed)", snd.kind === "pop" && /Excelente|Muy bien|Vas por buen|Ánimo/.test(snd.said) && /flashcards|cards/i.test(snd.said), JSON.stringify(snd));
  rec("The coach's mood follows the result (9/10 → proud or joy)", co && /m-(joy|proud)/.test(co.cls), co && co.cls);
  await p.evaluate(() => document.querySelector("#hcoach [data-act='hc-close']").click());
  await p.evaluate(() => { location.hash = "#inicio"; }); await p.waitForTimeout(700); trk = await getTrk(); await p.screenshot({ path: "/tmp/hoy-trk.png" });
  rec("v317: no tracker inside a task (flashcards)", !globalThis.__inTask0, "");
  rec("Today's tracker on a tab page (Home): a segment per step, «Step n of N · <first step not done>», n/10, map + blue Next, just under the top of the page, scrolls with it", trk && trk.segs === trk.plan && /Step \d+ of \d+ · /.test(trk.lbl) && trk.ul === "none" && /10, 132, 255/.test(trk.nbg) && trk.map && trk.top >= trk.hb - 1 && trk.top < trk.hb + 20 && trk.pos === "absolute" && !trk.pill, JSON.stringify(trk));
  // a struggling result gets the supportive mood
  const sup = await p.evaluate(() => { window.__hoyCoach("tr", { ok: 2, n: 10, weak: "ser y estar" }); const c = document.getElementById("hcoach"); const r = { cls: c.className, t: c.textContent }; c.remove(); return r; });
  rec("A hard set (2/10) gets the supportive mood and names the focus", /m-sup/.test(sup.cls) && /ser y estar/.test(sup.t), JSON.stringify(sup));
  // v308: Next on the coach starts the role-play and Profe's first line is NOT cut off by the coach closing
  await p.evaluate(() => { location.hash = "#hoy"; }); await p.waitForTimeout(500);
  const nxs = await p.evaluate(async () => { window.__hoyCoach("drill", { ok: 8, n: 10 }); await new Promise((r) => setTimeout(r, 1500)); const nx = document.querySelector("#hcoach .hc-next"); const t = nx ? nx.textContent : "";
    let cancels = 0; const cn = speechSynthesis.cancel.bind(speechSynthesis); window.__said = []; nx && nx.click(); speechSynthesis.cancel = () => { cancels++; return cn(); };
    await new Promise((r) => setTimeout(r, 2500)); speechSynthesis.cancel = cn; const id = window.__rpCur && window.__rpCur(), sc = id && window.__rpAll().find((r) => r.id === id), s0 = sc && sc.steps[0]; return { t, said: window.__said.join(" | "), cancels, rp: s0 ? JSON.stringify(s0) : "" }; });
  rec("Next on Profe's review starts the role-play and Profe says its first line (not cancelled)", /Role-play/.test(nxs.t) && nxs.said.length > 8 && nxs.rp.includes(nxs.said.split(" | ")[0].slice(0, 10)), JSON.stringify(nxs));
  await p.evaluate(() => { const x = document.querySelector('#tutor [data-act="t-close"]'); if (x) x.click(); }); await p.waitForTimeout(400);
  // translations: a set of 10 in Profe, progress, summary, coach, next = conjugations
  await p.evaluate(() => { location.hash = "#hoy"; }); await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelector('.qmap a[data-hoy="tr"]').click()); await p.waitForTimeout(2200);
  let pg2 = "", lay = null;
  for (let i = 0; i < 12; i++) { const sh = await p.$('#tutor [data-act="ad-show"]'); if (sh) { await sh.evaluate((x) => x.click()); await p.waitForTimeout(300); } if (i === 3) { pg2 = await p.evaluate(() => (window.__hoyHT() || {}).lbl || ""); lay = await p.evaluate(() => { const t = document.getElementById("hoytrk"), tu = document.querySelector(".tutor"), hdr = tu && [...tu.querySelectorAll("button, a")].filter((b) => { const r = b.getBoundingClientRect(); return r.height && r.top < 140 && !b.closest(".tbody, .t-body, #t-body, .pr, .prwrap, [data-act=\"pr-exit\"]") && b.dataset.act !== "pr-exit"; }); const tb = t ? t.getBoundingClientRect().bottom : 0; const cov = (hdr || []).filter((b) => { const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !(e && b.contains(e)); }).map((b) => b.dataset.act || b.textContent.trim().slice(0, 12)); return { trk: !!t, tb, top: tu ? tu.getBoundingClientRect().top : -1, n: (hdr || []).length, cov }; }); await p.screenshot({ path: "/tmp/hoy-slim.png" }); } const f = await p.$('#tutor [data-act="ad-fwd"]'); if (!f) break; await f.evaluate((x) => x.click()); await p.waitForTimeout(450); }
  rec("v317: no tracker inside Profe, and none of his header buttons is covered", lay && !lay.trk && lay.n > 0 && !lay.cov.length, JSON.stringify(lay));
  rec("Translations: progress bar «n/10» while answering", /Translations · \d+\/10/.test(pg2), pg2);
  rec("Translations stop after 10 with a summary", await p.evaluate(() => /Set complete/.test((document.querySelector("#tutor .adfin") || {}).textContent || "")));
  await p.waitForTimeout(2500);
  rec("…then Profe's review pops in with «Next: Conjugate 10 verbs»", await p.evaluate(() => { const c = document.getElementById("hcoach"); return !!c && /Next: Conjugate 10 verbs/.test(c.textContent); }));
  // role-play from the session: progress per turn, coach at the end
  await p.evaluate(() => { const c = document.getElementById("hcoach"); if (c) c.remove(); location.hash = "#hoy"; }); await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelector('.qmap a[data-hoy="rp"]').click()); await p.waitForTimeout(1500);
  let pg3 = "";
  for (let i = 0; i < 24; i++) { const m = await p.evaluate(() => window.__rpModel()); if (!m) break; if (i === 2) pg3 = await p.evaluate(() => (window.__hoyHT() || {}).lbl || "");
    await p.evaluate((m) => { const inp = document.getElementById("pr-input"); inp.value = m; document.getElementById("pr-form").requestSubmit(); }, m); await p.waitForTimeout(700); }
  rec("Role-play: progress bar per turn", /Role-play · \d+\/(9|10)/.test(pg3), pg3);
  await p.waitForTimeout(3500);
  rec("Role-play ends with Profe's review (joyful: every turn right)", await p.evaluate(() => { const c = document.getElementById("hcoach"); return !!c && /m-joy/.test(c.className) && /on your own/.test(c.textContent); }), await p.evaluate(() => { const c = document.getElementById("hcoach"); return c ? c.className + c.textContent.slice(0, 200) : "no coach; " + JSON.stringify(window.__hoyPlan().map((x) => [x.id, x.done])); }));
  await p.evaluate(() => { const c = document.getElementById("hcoach"); if (c) c.remove(); location.hash = "#hoy"; }); await p.waitForTimeout(800);
  const done = await p.evaluate(() => [...document.querySelectorAll(".qmap .qn.done b")].map((x) => x.textContent));
  rec("The map shows done stops with their result", done.length >= 3 && (await p.evaluate(() => document.querySelectorAll(".qmap .qn.done .qn-res").length)) >= 3, JSON.stringify(done));
  // v319 (S24 vitals 5 Dec): going on to the role-play while Profe's review is about to pop in: the role-play's first line
  // is said at once and no review pops in or talks over it
  const ov = await p.evaluate(async () => { const c0 = document.getElementById("hcoach"); if (c0) c0.remove(); const x = document.querySelector('#tutor [data-act="t-close"]'); if (x) x.click(); location.hash = "#hoy"; await new Promise((r) => setTimeout(r, 600));
    const said = []; const sp = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = (u) => { said.push(u.text); return sp(u); };
    const H = window.__pv.S().hoy; delete H.k.drill; window.__hoyDone("drill", { ok: 8, n: 10 }); await new Promise((r) => setTimeout(r, 200));
    const a = document.querySelector('a[data-hpr="rp"]'); a && a.click(); await new Promise((r) => setTimeout(r, 4000));
    speechSynthesis.speak = sp; return { said, coach: !!document.getElementById("hcoach"), a: !!a }; });
  rec("Going on to the role-play before Profe's review pops in: Profe's first line is said, no review talks over it", ov.a && ov.said.length >= 1 && !ov.said.some((x) => /exercises right|Muy bien hecho|Excelente|buen camino|Ánimo/.test(x)) && !ov.coach, JSON.stringify(ov));
  // v322: finishing the whole quest — fanfare, confetti, card and «¡Enhorabuena!» said in Spanish; once a day
  const win = await p.evaluate(async () => { const c0 = document.getElementById("hcoach"); if (c0) c0.remove(); const tx = document.querySelector('#tutor [data-act="t-close"]'); if (tx) tx.click(); location.hash = "#inicio"; await new Promise((r) => setTimeout(r, 900)); try { speechSynthesis.cancel(); } catch (e) {}
    const said = []; const sp = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = (u) => { said.push(u.text); return sp(u); };
    window.__noWin = 0; const S = window.__pv.S(); S.hoy.won = 0; S.hoy.b = Object.assign({}, S.hoy.b, { drills: -1, listen: -1, px: -1, pxd: -1 }); S.act = S.act || {};
    const P = window.__hoyPlan(); const n0 = window.__sfxN || 0;
    P.forEach((x) => { if (!x.done) window.__hoyDone(x.id, { ok: 8, n: 10 }); });
    const left = window.__hoyPlan().filter((x) => !x.done).map((x) => x.id);
    const wc = window.__hoyWinCheck(); const dbg = { wc, won: S.hoy.won, d: S.hoy.d, spk: speechSynthesis.speaking, mic: window.__micOwned && window.__micOwned() };
    for (let i = 0; i < 40 && !document.getElementById("hwin"); i++) await new Promise((r) => setTimeout(r, 300)); await new Promise((r) => setTimeout(r, 2200));
    const w = document.getElementById("hwin"), r = { dbg, left, card: !!w, fx: !!(w && w.querySelector("canvas.hw-fx")) || window.__hwLast != null, sound: window.__sfxLast, es: (w && w.querySelector(".hw-es") || {}).textContent, said: said.slice(), coach: !!document.getElementById("hcoach") };
    await new Promise((r) => setTimeout(r, 2500)); r.fxGone = !(w && w.querySelector("canvas.hw-fx"));
    const b = w && w.querySelector("[data-act='hw-close']"); b && b.click(); await new Promise((r) => setTimeout(r, 300)); r.closed = !document.getElementById("hwin");
    S.hoy.won && window.__hoyWinCheck(); await new Promise((r) => setTimeout(r, 1500)); r.again = !!document.getElementById("hwin");
    speechSynthesis.speak = sp; return r; });
  rec("Quest complete: a fanfare, confetti and a «¡Misión cumplida!» card (not the usual review)", win.card && (win.sound === "win" || win.dbg.mic) && /Misión cumplida/.test(win.es) && !win.coach, JSON.stringify(win));
  rec("Profe says «¡Enhorabuena! Has completado tu sesión de hoy…» aloud; confetti clears; Close closes; only once a day", win.said.some((x) => /Enhorabuena/.test(x) && /sesión de hoy/.test(x)) && win.fxGone && win.closed && !win.again, JSON.stringify(win));
  // v325 (S24: «Step 8 of 9 · Course» still showing after «¡Misión cumplida!»): the banner goes once every step is done and comes
  // back (as a reminder) when a step is left, labelled with the first step NOT done
  const tb = await p.evaluate(async () => { const w = document.getElementById("hwin"); if (w) w.remove(); try { sessionStorage.removeItem("rd-hoy"); } catch (e) {}
    location.hash = "#practicar"; await new Promise((r) => setTimeout(r, 900)); const S = window.__pv.S(), P = window.__hoyPlan(); const allDone = P.every((x) => x.done);
    const gone = !document.getElementById("hoytrk");
    const k = P.find((x) => x.id === "tr") ? "tr" : P[2].id; const keep = S.hoy.k[k]; delete S.hoy.k[k]; S.hoy.visit = "unit"; location.hash = "#inicio"; await new Promise((r) => setTimeout(r, 900));
    const t = document.getElementById("hoytrk"), lbl = t ? (t.querySelector(".ht-l") || {}).textContent : ""; S.hoy.k[k] = keep;
    location.hash = "#practicar"; await new Promise((r) => setTimeout(r, 900)); const gone2 = !document.getElementById("hoytrk");
    return { allDone, gone, back: !!t, lbl, k, gone2 }; });
  rec("Today's banner: gone once all steps are done; back with a step left, labelled with that step (not the last one opened); gone again when done", tb.allDone && tb.gone && tb.back && new RegExp(tb.k === "tr" ? "Translat" : ".").test(tb.lbl) && !/Course|Lessons/.test(tb.lbl) && tb.gone2, JSON.stringify(tb));
  rec("No page errors", !errs.length, errs.join(" | "));
  await b.close(); const bad = R.filter((x) => !x).length; console.log(bad ? bad + " FAILED of " + R.length : "ALL " + R.length + " PASS"); process.exit(bad ? 1 : 0);
})();
