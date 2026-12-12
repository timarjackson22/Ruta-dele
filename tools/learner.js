  /* ==LEARNER== v403 — what Profe learns about the learner (behavioural audit of v401, P1/P2):
     1. Learning states per corrected form, kept across calls: told (0) → said back right (1, imitated) → right when Profe's
        question asked for it (2, recalled) → right on their own, unprompted (3, used). A mistake made again sends it back to 0.
     2. A learner profile: calls, words spoken, the level Profe heard, mistakes by area, how they like to be corrected, hard moments.
     Both are saved on this phone only («ruta-learner»), shown in Profe › Settings › «What Profe remembers», and can be forgotten.
     The call's decision engine (tools/vcall.js cxDecide) reads them; the call brief gets a one-line summary (lrnBrief). */
  const LRN_KEY = "ruta-learner", LRN_ST = ["told", "said back", "recalled", "used on their own"];
  const LRN = (() => { let o = null; try { o = JSON.parse(localStorage.getItem(LRN_KEY) || "null"); } catch (e) {} o = o && typeof o === "object" ? o : {}; o.f = o.f || {}; o.p = o.p || {}; return o; })();
  function lrnSave() { try { const K = Object.keys(LRN.f); if (K.length > 200) K.sort((a, b) => (LRN.f[a].last || 0) - (LRN.f[b].last || 0)).slice(0, K.length - 200).forEach((k) => delete LRN.f[k]); } catch (e) {}
    try { (window.lsSet || ((k, v) => localStorage.setItem(k, v)))(LRN_KEY, JSON.stringify(LRN)); } catch (e) {} }
  const lrnN = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zñ0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  // one form = the wrong words → the right words («mi» → «mis»), the same mistake in any sentence
  function lrnKey(f) { if (!f) return ""; const fr = lrnN(f.from || f.w || f.wrong), to = lrnN(/leave it out|remove/i.test(f.to || "") ? "" : (f.to || f.r || f.right)); return fr || to ? fr + "→" + to : ""; }
  const LRN_AREAS = [["agreement", /feminine|masculine|agree|plural|singular|gender|article/i], ["verbs", /tense|preterite|imperfect|subjunctive|conjugat|verb|«yo»|past|infinitive|form of/i],
    ["ser / estar", /\bser\b|\bestar\b|ser or estar/i], ["gustar", /gust|encant|interes|likes|liked/i], ["prepositions", /\bpor\b|\bpara\b|preposition|\bde\b|\ba\b.*\bmí\b|conmigo/i], ["pronouns", /pronoun|\bme\b|\bte\b|\bse\b|\ble\b/i]];
  function lrnArea(f) { const w = String((f && (f.why || f.en)) || "") + " " + String((f && (f.es || "")) || ""); for (const [a, re] of LRN_AREAS) if (re.test(w)) return a; return "other"; }
  const lrnCall = () => LRN.p.calls || 0, LRN_LOG = [];
  // kind: "told" (Profe corrected it), "held" (noticed, kept for the summary), "recast" (Profe used the right form in his reply),
  // "ok" (said back right), "recalled" (right when asked), "used" (right on their own)
  function lrnEvent(f, kind, k0) { const k = k0 || lrnKey(f); if (!k) return null; const now = Date.now();
    let e = LRN.f[k]; const isErr = kind === "told" || kind === "held" || kind === "recast";
    const cw = String(f.wrong || f.w || f.from || "").slice(0, 40), cr = String(f.right || f.r || f.to || "").slice(0, 60);
    if (e && cr && cw && cr.split(" ").length >= 2 && cr.length < e.r.length) { e.w = cw; e.r = cr; } // keep the shortest example of the form
    if (!e) e = LRN.f[k] = { w: cw, r: cr, a: lrnArea(f), st: -1, n: 0, ok: 0, rel: 0, c0: lrnCall(), c: lrnCall(), t0: now, last: now, h: [] };
    if (isErr) { if (e.st >= 1) e.rel++; e.n++; e.st = 0; LRN.p.ar = LRN.p.ar || {}; const A = (LRN.p.ar[e.a] = LRN.p.ar[e.a] || [0, 0]); A[0]++; }
    else { e.ok++; const to = kind === "ok" ? 1 : kind === "recalled" ? 2 : kind === "used" ? 3 : e.st; if (to > e.st) e.st = to; LRN.p.ar = LRN.p.ar || {}; const A = (LRN.p.ar[e.a] = LRN.p.ar[e.a] || [0, 0]); A[1]++; }
    e.h.push([kind, now]); if (e.h.length > 8) e.h.shift(); LRN_LOG.push({ k, w: e.w, r: e.r, kind, st: e.st, at: now }); if (LRN_LOG.length > 60) LRN_LOG.shift(); e.last = now; e.c = lrnCall(); lrnSave();
    try { window.__vlog("learn", "«" + e.w + "» → «" + e.r + "»: " + kind + " · now " + (LRN_ST[e.st] || "noticed") + (e.rel ? " (came back " + e.rel + "×)" : "")); } catch (x) {}
    return e; }
  function lrnGet(f) { return LRN.f[lrnKey(f)] || null; }
  // a turn of the learner's: a form told in an EARLIER call and now said right without being asked is «used on their own»
  function lrnScan(text) { const said = lrnN(text); if (!said) return []; const w = " " + said + " ", out = [];
    Object.keys(LRN.f).forEach((k) => { const e = LRN.f[k]; if (e.st < 0 || e.st >= 3 || e.c >= lrnCall()) return; const [fr, to] = k.split("→");
      if (!to || to.split(" ").length < 1) return; const rr = lrnN(e.r); if (!rr || rr.split(" ").length < 2) return; // a bare «mis» is everywhere: the corrected chunk must be there
      if (w.includes(" " + rr + " ") && !(fr && w.includes(" " + lrnN(e.w) + " "))) out.push(lrnEvent(e, "used", k)); });
    return out.filter(Boolean); }
  // the profile
  function lrnProf(k, v) { const P = LRN.p; if (k === "call") { P.calls = (P.calls || 0) + 1; P.words = (P.words || 0) + (v && v.lw || 0); P.lastCall = Date.now(); }
    else if (k === "level") { P.lv = String(v || "").toUpperCase(); P.lvAt = Date.now(); }
    else if (k === "pref") { P.pref = P.pref || {}; P.pref[v] = (P.pref[v] || 0) + 1; P.prefLast = v; }
    else if (k === "mood") { P.mood = P.mood || {}; P.mood[v] = (P.mood[v] || 0) + 1; }
    lrnSave(); }
  function lrnTop(n) { const ar = LRN.p.ar || {}; return Object.keys(ar).filter((a) => a !== "other" && ar[a][0] >= 2).sort((a, b) => ar[b][0] - ar[a][0]).slice(0, n || 2); }
  function lrnStuck() { return Object.values(LRN.f).filter((e) => e.st >= 0 && e.st < 3 && (e.n >= 3 || e.rel >= 1)).sort((a, b) => b.n - a.n); }
  function lrnUsed() { return Object.values(LRN.f).filter((e) => e.st === 3).sort((a, b) => b.last - a.last); }
  // one line for the call brief (its first turns): only facts the app measured
  function lrnBrief() { const P = LRN.p, L = []; if (!P.calls) return "";
    if (P.lv) L.push("level heard in earlier calls " + P.lv);
    const top = lrnTop(2); if (top.length) L.push("most mistakes in: " + top.join(", "));
    const st = lrnStuck().slice(0, 2); if (st.length) L.push("keeps saying " + st.map((e) => "«" + e.w + "» for «" + e.r + "»").join(" and "));
    const u = lrnUsed().filter((e) => { try { const f = window.__qf && window.__qf(e.r); return !(f && f.length); } catch (x) { return true; } }).slice(0, 2); /* v414: never quote a corrected chunk that still holds a mistake («Yo prefiero hablan toros») */ if (u.length) L.push("now uses right on their own: " + u.map((e) => "«" + e.r + "»").join(", "));
    if (P.pref && P.prefLast) L.push(P.prefLast === "less" ? "asked for fewer corrections last time" : P.prefLast === "off" ? "asked for no corrections last time" : "asked to be corrected last time");
    return L.length ? "Learner profile (from " + P.calls + " earlier call" + (P.calls > 1 ? "s" : "") + "): " + L.join("; ") + "." : ""; }
  // Profe › Settings › «What Profe remembers»
  function lrnHTML() { const P = LRN.p, esc2 = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    if (!P.calls && !Object.keys(LRN.f).length) return '<p class="small muted">Nothing yet. After a video call, Profe keeps what he noticed here: your level, the mistakes that come back, and the ones you now get right on your own.</p>';
    const ar = LRN.p.ar || {}, areas = Object.keys(ar).filter((a) => ar[a][0] + ar[a][1] > 0).sort((a, b) => ar[b][0] - ar[a][0]);
    const forms = Object.values(LRN.f).filter((e) => e.st >= 0).sort((a, b) => b.last - a.last).slice(0, 10);
    return '<div class="lrn-card"><p class="small"><b>' + (P.calls || 0) + "</b> call" + ((P.calls || 0) === 1 ? "" : "s") + " · <b>" + (P.words || 0) + "</b> words you said" + (P.lv ? " · level heard <b>" + esc2(P.lv) + "</b>" : "") + "</p>" +
      (areas.length ? '<p class="small">' + areas.map((a) => esc2(a) + ": " + ar[a][0] + " to fix, " + ar[a][1] + " right").join(" · ") + "</p>" : "") +
      (forms.length ? '<ul class="lrn-list">' + forms.map((e) => "<li><s>" + esc2(e.w) + "</s> → <b>" + esc2(e.r) + '</b> <span class="lrn-st lrn-s' + e.st + '">' + esc2(LRN_ST[e.st]) + "</span>" + (e.rel ? ' <span class="small muted">came back ' + e.rel + "×</span>" : "") + "</li>").join("") + "</ul>" : "") +
      '<p class="small muted">Kept on this phone only. <button class="btn small" data-act="pv-lrnforget">Forget all this</button></p></div>'; }
  function lrnForget() { LRN.f = {}; LRN.p = {}; lrnSave(); try { window.__vlog("learn", "the learner asked Profe to forget what he had noticed"); } catch (e) {} }
  document.addEventListener("click", (ev) => { const b = ev.target.closest && ev.target.closest('[data-act="pv-lrnforget"]'); if (!b) return; lrnForget(); const box = document.getElementById("pv-lrn"); if (box) box.innerHTML = lrnHTML(); });
  window.__lrn = { key: lrnKey, area: lrnArea, event: lrnEvent, get: lrnGet, scan: lrnScan, prof: lrnProf, brief: lrnBrief, html: lrnHTML, forget: lrnForget, log: (since) => LRN_LOG.filter((x) => x.at >= (since || 0)), stuck: lrnStuck, used: lrnUsed, top: lrnTop, data: () => LRN, ST: LRN_ST };
  /* ==/LEARNER== */
