// v426 — who reads which piece, in context (S24 14 Dec: «the first 9 reads as English but it should be Spanish… check all
// lessons and the libraries»). Builds the read-aloud script of every lesson, guide and Library reading page (__raScript) and flags:
//   num   — a number or symbol read in English between / next to Spanish pieces («Hoy es lunes, 9 de noviembre»)
//   esInEn— a piece read in English that holds only Spanish words («plural: Son» before «las dos»)
//   enInEs— a piece of 2+ words read in Spanish that holds only English words
// Usage: node sLANG.js [routes…]   (report /tmp/lang.json). OLD=1 skips the context pass (window.__raNoCtx) to measure before.
const { chromium, devices } = require("playwright"); const fs = require("fs");
const URL = process.env.URL || "http://localhost:8766/";
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 1200))); };
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage(); const er = []; p.on("pageerror", (e) => er.push(e.message));
  if (process.env.OLD) await p.addInitScript(() => { window.__raNoCtx = 1; });
  await p.goto(URL + "#inicio"); await p.waitForTimeout(1500);
  let routes = process.argv.slice(2);
  if (!routes.length) { await p.evaluate(() => { location.hash = "#guias"; }); await p.waitForTimeout(800);
    const guides = await p.evaluate(() => [...new Set([...document.querySelectorAll("a[href^='#guia-']")].map((a) => a.getAttribute("href").slice(1)))]);
    ["a1", "a2", "b1", "b2", "c1", "c2"].forEach((l) => { for (let k = 1; k <= 12; k++) routes.push(l + "-u" + k); }); routes.push(...guides);
    routes.push("frases", "sinonimos", "wordbuilder", "visual/cara", "verbos", "verbo-ser", "verbo-tener", "verbo-ir", "a1-exam", "b1-exam", "c1-exam"); }
  const rep = {}; const by = { num: 0, esInEn: 0, enInEs: 0 }; const sample = [];
  for (const r of routes) { await p.evaluate((r) => { location.hash = "#" + r; }, r); await p.waitForTimeout(650);
    const s = await p.evaluate(() => { const t = (document.getElementById("app") || {}).innerText || ""; if (t.length < 300 || !window.__raScript) return null;
      let sc; try { sc = window.__raScript(); } catch (e) { return { err: e.message }; } const L = window.__raLex(), iss = [];
      const wd = (t) => (t.toLowerCase().match(/[a-záéíóúüñ]+/g) || []);
      const esOnly = (w) => /[áéíóúñü]/.test(w) || (L.es.has(w) && !L.en.has(w) && !L.common.has(w));
      const enOnly = (w) => L.en.has(w) && !L.es.has(w) && !/[áéíóúñü]/.test(w);
      sc.forEach((it) => it.segs.forEach((g, i) => { if (g.hd) return; const pv = it.segs[i - 1], nx = it.segs[i + 1], ws = wd(g.t);
        if (!g.es && !ws.length && /\d/.test(g.t) && (pv ? pv.es : true) && (nx ? nx.es : true) && (pv || nx)) iss.push({ type: "num", t: (pv ? pv.t + " ‖ " : "") + g.t + (nx ? " ‖ " + nx.t : "") });
        else if (!g.es && !g.en && ws.length && ws.length <= 4 && ws.every(esOnly) && ((pv && pv.es) || (nx && nx.es))) iss.push({ type: "esInEn", t: g.t });
        else if (g.es && ws.length >= 2 && ws.every(enOnly)) iss.push({ type: "enInEs", t: g.t }); }));
      return { iss, n: sc.length }; });
    if (!s) continue; if (s.err) { rec("script builds on " + r, false, s.err); continue; }
    rep[r] = s; s.iss.forEach((x) => { by[x.type]++; if (sample.length < 60) sample.push(r + " " + x.type + " «" + x.t + "»"); }); }
  fs.writeFileSync("/tmp/lang.json", JSON.stringify(rep, null, 1));
  console.log("routes " + Object.keys(rep).length + " · " + JSON.stringify(by)); sample.forEach((x) => console.log("  " + x));
  // the two screenshots
  const find = async (route, re) => { await p.evaluate((r) => { location.hash = "#" + r; }, route); await p.waitForTimeout(900);
    return p.evaluate((re) => { const rx = new RegExp(re); for (const it of window.__raScript()) if (it.segs.some((g) => rx.test(g.t))) return it.segs.map((g) => (g.es ? "ES:" : "EN:") + g.t).join(" | "); return ""; }, re); };
  const d = await find(process.env.DATE_R || "a1-u3", "Hoy es lunes, 9");
  rec("«Hoy es lunes, 9 de noviembre»: the 9 is read in Spanish", /ES:Hoy es lunes, 9 de noviembre/.test(d), d);
  const h = await find(process.env.HOUR_R || "a1-u3", "Every other hour");
  rec("«Every other hour is plural: Son las dos, Son las tres…»: «Son» is read in Spanish", /EN:[^|]*plural: \| ES:Son las dos, Son las tres/.test(h), h);
  rec("No numbers read in the wrong voice anywhere", by.num === 0, by.num);
  rec("No piece of only Spanish words read in English next to Spanish", by.esInEn === 0, by.esInEn);
  // flow: the next piece of a block is handed over when the current one starts (queued), never spoken twice; spoken script
  const flow = await p.evaluate(async () => { location.hash = "#a1-u3"; await new Promise((r) => setTimeout(r, 1200));
    window.__raQTest = 1; const log = [], Q = []; let busy = null;
    const SS = window.speechSynthesis; const run = () => { if (busy || !Q.length) return; busy = Q.shift(); const u = busy; setTimeout(() => { u.onstart && u.onstart({}); setTimeout(() => { busy = null; u.onend && u.onend({}); run(); }, 40); }, 5); };
    SS.speak = function (u) { log.push({ t: u.text, q: !!u.__q, at: performance.now(), busy: !!busy }); Q.push(u); run(); }; SS.cancel = function () { Q.length = 0; busy = null; };
    const blk = [...document.querySelectorAll("#app p")].find((e) => /Hoy es lunes, 9/.test(e.textContent)); blk.scrollIntoView();
    const b = document.querySelector('[data-act="ra-start"]'); b && b.click(); await new Promise((r) => setTimeout(r, 2500)); try { window.__ra().on = false; window.__ra().gen++; } catch (e) {}
    const texts = log.map((x) => x.t); return { n: log.length, queued: log.filter((x) => x.q).length, dup: texts.length - new Set(texts).size, sample: texts.slice(0, 8), sp: window.__raSpeak("Es la una (It's one o'clock). Every other hour is plural:"), gapH: window.__raGap({ el: document.createElement("h3") }, [{ t: "x" }]), gapTD: window.__raGap({ el: document.createElement("td") }, [{ t: "x" }]) }; });
  rec("Read-aloud hands the next piece to the phone as the current one starts (no gap at a change of voice)", flow.n >= 4 && flow.queued >= 2, JSON.stringify(flow));
  rec("…and never says a piece twice", flow.dup <= 1, JSON.stringify(flow.sample));
  rec("Spoken script: brackets become a pause, a trailing colon a full stop", flow.sp === "Es la una, It's one o'clock. Every other hour is plural.", flow.sp);
  rec("Pauses fit what ended: a heading longer than a table cell", flow.gapH > flow.gapTD && flow.gapTD >= 200, flow.gapH + " / " + flow.gapTD);
  rec("No page errors", !er.length, er.join(" | "));
  console.log(R.filter(Boolean).length + "/" + R.length); await b.close(); process.exit(0);
})();
