/* v458 (S24 logs 29 Dec 00:47–00:58, role-plays): a finished answer is taken promptly although the phone restarts its listening every 5 s; a tap on
   the mic sends it; words never vanish before they are graded; «gracias a Dios» = «gracias, adiós» where the answer has adiós.
   REAL bridge.js + the simulated recogniser of sSTT. PORT=8777 shows the old behaviour. */
const fs = require("fs"), path = require("path"); const { chromium, devices } = require("playwright");
const URL = "http://localhost:" + (process.env.PORT || 8766) + "/";
const BRIDGE = fs.readFileSync(path.join(__dirname, "../../android/app/src/main/assets/bridge.js"), "utf8"), SRC = fs.readFileSync(path.join(__dirname, "sSTT.js"), "utf8");
const NATIVE = eval("(" + SRC.slice(SRC.indexOf("const NATIVE = ") + 15, SRC.indexOf("\n};\n", SRC.indexOf("const NATIVE = ")) + 2) + ")");
(async () => { const b = await chromium.launch(); const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i).slice(0, 600))); };
  const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" }); await c.addInitScript(NATIVE, { offset: 5, seed: 3 }); await c.addInitScript({ content: BRIDGE }); await c.addInitScript(() => { window.__noWin = 1; });
  const p = await c.newPage(); const er = []; p.on("pageerror", (x) => er.push(x.message)); await p.goto(URL + "#practicar"); await p.waitForTimeout(4000);
  /* the phone in silence: every 5 s «error 7 … reopen … ready again» */
  await p.evaluate(() => { window.__sil = () => { clearInterval(window.__silT); window.__silT = setInterval(() => { const S = window.__nat.cur; if (!S || S.ended) return; const n = (x) => window.__astt.ev("note", x, S.sid); n("reopen after error 7"); setTimeout(() => n("ready again"), 90); }, 2600); };
    window.__turn = async (o) => { const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), out = []; window.__nat.cur = null; const t0 = Date.now(); window.__listen((t) => out.push([t, Date.now()]), { force: 1 }); for (let i = 0; i < 40 && !(window.__nat.cur && window.__nat.cur.ready); i++) await sleep(100); if (o.sil !== false) window.__sil(); await sleep(o.think || 300); if (o.say) window.__hear(o.say); const said = Date.now() + 700; let shown = null;
      if (o.tap) { await sleep(1500); ([...document.querySelectorAll('[data-act="pr-mic"]')].find((e) => e.offsetParent) || document.querySelector('[data-act="pr-mic"]')).click(); } if (o.look) { await sleep(o.look); const e = document.getElementById("t-live"); shown = e ? e.textContent : ""; }
      for (let i = 0; i < (o.max || 200) && !out.length; i++) await sleep(100); clearInterval(window.__silT); return { t: out[0] && out[0][0], ms: out[0] ? out[0][1] - said : null, shown }; }; });
  const step = (id, k) => p.evaluate(([id, k]) => { window.__startRp(id); const sc = window.__rpAll().find((r) => r.id === id); window.__stp = sc.steps[k]; window.__setStep && window.__setStep(k); return sc.steps[k]; }, [id, k]);
  await p.evaluate(() => window.__tOpenHome()); await p.waitForTimeout(600); await step("rp-a1-05", 0); await p.waitForTimeout(500);
  let r = await p.evaluate(() => window.__turn({ say: "no no tengo" })); rec("«no no tengo», phone restarting every few seconds: taken within 4 s (was 97 s)", r.t === "no no tengo" && r.ms <= 4200, JSON.stringify(r));
  r = await p.evaluate(() => window.__turn({ say: "yo quiero comprar una tarjeta de" })); rec("An answer that clearly goes on still gets time, and is taken in the end", /tarjeta de/.test(r.t) && r.ms >= 4500 && r.ms <= 9800, JSON.stringify(r));
  r = await p.evaluate(() => window.__turn({ say: "voy a la estación de", tap: 1 })); rec("A tap on the mic sends what was said, whatever its last word", /estación de/.test(r.t) && r.ms < 3500, JSON.stringify(r));
  r = await p.evaluate(() => window.__turn({ think: 14000, say: "buenos días señor" })); rec("Fourteen seconds to think: the mic is still open", /buenos días/.test(r.t), JSON.stringify(r));
  const q = await p.evaluate(() => { const sc = window.__rpAll().find((r) => r.id === "rp-a1-05"), st = sc.steps[sc.steps.length - 1]; window.__sttLast = null; const H = (t) => { const u = window.__rpHeard(st, t); return [u, window.__rpMiss(st, u).miss]; };
    const out = { a: H("sí lo veo gracias a Dios"), b: H("sí lo veo gracias"), j: window.__spkJoin("gracias a Dios", "Gracias, señora."), v: window.__spkJoin("quiero comprar lo mañana", "Quiero comprarlo mañana"), g: window.__spkJoin("voy a el parque", "Voy al parque") };
    window.__sttLast = { at: Date.now(), segs: [["sí lo veo", "si lo veo"], ["gracias a vos", "gracias adiós"]] }; out.alt = H("sí lo veo gracias a vos"); window.__sttLast = null; return out; });
  rec("«sí lo veo gracias a Dios» = «Sí, lo veo. ¡Gracias, adiós!», written adiós", /adiós/.test(q.a[0]) && q.a[1] === 0, JSON.stringify(q));
  rec("…without a goodbye it is still incomplete; a real «gracias a Dios» stays when the answer has no adiós", q.b[1] === 1 && q.j === "gracias a Dios", JSON.stringify(q));
  rec("Any word split or joined by the phone («comprar lo»), but «a el» for «al» stays a mistake", q.v === "quiero comprarlo mañana" && q.g === "voy a el parque", JSON.stringify(q));
  rec("The phone's other hearing counts when it does the task", /adiós/.test(q.alt[0]) && q.alt[1] === 0, JSON.stringify(q));
  const all = await p.evaluate(() => { let bad = []; window.__rpAll().forEach((s) => s.steps.forEach((st, i) => { const u = window.__rpHeard(st, st.model); if (u.replace(/\s+/g, " ") !== st.model.trim().replace(/\s+/g, " ")) bad.push([s.id, i, st.model, u]); })); return bad; });
  rec("No model answer is changed by it", !all.length, JSON.stringify(all.slice(0, 4)) + all.length);
  // the whole thing in the role-play itself: right answer → prompt; words on screen while Whisper listens back
  const w = await p.evaluate(async () => { const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); let calls = 0; const ok0 = window.__whOk, tn = window.__whTurn; window.__whOk = () => true; window.__whTurn = async () => { calls++; await sleep(1200); return null; };
    window.__startRp("rp-a1-05"); await sleep(400); const m = window.__rpModel(); const a = await window.__turn({ say: m.replace(/[¿?¡!.,]/g, "").toLowerCase() }); const c1 = calls; const b = await window.__turn({ say: "ah pues el gato", look: 4300 }); window.__whOk = ok0; window.__whTurn = tn; return { m, a, c1, b, calls }; });
  rec("The right answer: taken 1.8 s after the last word, no second listen", w.a.t && w.a.ms <= 2600 && w.c1 === 0, JSON.stringify(w));
  rec("An answer that isn't right yet: Whisper listens back, the words stay on the screen", w.calls === 1 && /ah pues el gato/.test(w.b.shown), JSON.stringify(w));
  rec("No page errors", !er.length, er.join(" | "));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await b.close(); process.exit(R.every(Boolean) ? 0 : 1); })();
