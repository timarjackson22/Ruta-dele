  /* ==STAGE== v455 (learner 28 Dec 21:49: «a lot of words, corrections, suggestions… not properly coordinated and not syncing up with
     the voice… the English on/off needs to actually be playing its role»). One way to present every Profe exercise (tools/STAGE_SPEC.md):
     - ONE feedback card per answer, with ONE thing to fix; the rest is folded under «Why?»;
     - everything Profe says has one place on the screen, and it lights up (word by word) when he says it: a «beat» = {id, t, es, en}.
       psSay(beats, done) speaks them through speakMixed; psL(id, …) draws the line; the driver below follows the voice;
     - the English switch (TS.noEnLine) rules the English of what he says (under his Spanish) and the English explanations, everywhere. */
  var PS = { n: 0, st: {}, run: null, pace: { es: 56, en: 52 } };
  const psOn = () => !TS.noEnLine;
  const psNorm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "");
  const psEmo = (t) => String(t || "").replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "").replace(/\s{2,}/g, " ").trim();
  const PS_ES = { retry: "Inténtalo otra vez.", clue: "Te doy una pista.", clue2: "Te doy otra pista.", ans: "Se dice:", listen: "Escucha:" };
  const PS_EN = { "inténtalo otra vez": "Try again.", "te doy una pista": "Here’s a clue.", "te doy otra pista": "Here’s another clue.", "se dice": "You say:", "escucha": "Listen:", "la respuesta": "The answer:", "por ejemplo": "For example:", "¡casi!": "Almost!", "revisa los acentos": "Check the accents.", "¡terminamos la serie!": "That’s the set done!", "¡terminado por hoy!": "Done for today!", "¡buen trabajo!": "Good work!", "¡bien usado!": "Well used!", "dijiste": "You said:", "¡perfecto! no hay errores": "Perfect! No mistakes.", "¿probamos algo nuevo?": "Shall we try something new?", "muy bien. cuando quiera, empiece": "Very good. Start whenever you like.", "gracias. ahora le voy a hacer unas preguntas": "Thank you. Now I’m going to ask you some questions." };
  const psKey = (t) => psEmo(t).toLowerCase().replace(/[.:«»\s]+$/g, "").replace(/\s+/g, " ").trim();
  let PSM = null;
  function psKnown(t) { // the English the app already has for something Profe says (his own lines, the role-plays, the oral tasks)
    if (!PSM) { PSM = new Map(); const add = (es, en) => { if (es && en && !PSM.has(psKey(es))) PSM.set(psKey(es), String(en)); };
      Object.keys(PS_EN).forEach((k) => add(k, PS_EN[k])); ["first", "again", "retry", "reveal"].forEach((k) => TEACH[k].forEach(([a, b]) => add(a, b)));
      try { VOICE.roleplays.forEach((r) => { r.steps.forEach((s) => { add(s.say[0], s.say[1]); add(s.ok[0], s.ok[1]); }); add(r.end[0], r.end[1]); }); VOICE.speaking.forEach((r) => add(r.prompt[0], r.prompt[1])); } catch (e) {} }
    return PSM.get(psKey(t)) || ""; }
  const psRetry = (pes) => [psEmo(pes), { "¡Casi!": "Almost!", "¡Muy cerca!": "So close!", "Casi, casi…": "Nearly there!" }[psEmo(pes)] || "Almost!"];
  const PSTR = new Map();
  /* the English of any Spanish sentence: known → cached → the phone's translator (free, offline) / the free online one */
  function psEnglish(t, cb) { t = String(t || "").trim(); const k = psKnown(t) || PSTR.get(psKey(t)); if (k) { cb(k); return true; }
    if (!/\p{L}{2}/u.test(t) || !window.__trFrag) return false;
    Promise.resolve().then(() => window.__trFrag(t)).then((r) => { r = String(r || "").trim(); if (!r || psNorm(r) === psNorm(t)) return; if (PSTR.size > 400) PSTR.clear(); PSTR.set(psKey(t), r); cb(r); }).catch(() => {}); return false; }
  window.__psEnglish = psEnglish; window.__psOn = psOn;

  /* the switch, wherever it is drawn (Profe's panel, Settings, the call) */
  function psToggle() { TS.noEnLine = !TS.noEnLine; tsave(); try { window.__vlog("you", "English " + (TS.noEnLine ? "off" : "on")); } catch (e) {} try { if (window.__vcEnUI) window.__vcEnUI(); } catch (e) {} try { if (!window.__vcOn) coachToast(TS.noEnLine ? "English off: Profe’s words in Spanish only" : "English on: what Profe says appears in English too"); } catch (e) {} }
  window.__psToggle = psToggle;
  // ---- drawing ----
  /* one line that Profe says. html = the text already marked up (the answer with the learner's slips in bold) */
  function psL(id, t, en, o) { o = o || {}; const s = PS.st[id], show = psOn() && en;
    return '<p class="psl' + (o.cls ? " " + o.cls : "") + (s ? " ps-" + s : "") + '" data-ps="' + id + '"><span class="ps-t"' + (o.enl ? ' lang="en"' : ' lang="es"') + ">" + (o.html || esc(t)) + "</span>" + (o.after || "") + (show ? '<span class="ps-en" lang="en">' + esc(en) + "</span>" : "") + "</p>"; }
  const psCls = (id) => { const s = PS.st[id]; return ' data-ps="' + id + '"' + (s ? ' class="ps-' + s + '"' : ""); };
  const psShape = (l) => '<p class="adshape" data-ps="c"' + '><span aria-hidden="true">🧩</span> ' + esc(String(l).replace(/^🧩\s*/, "").replace(/\*\*/g, "")).replace(/_+/g, (m) => '<i aria-label="' + m.length + ' letters">' + "_".repeat(m.length) + "</i>") + "</p>";
  const psTxt = (l) => esc(l).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  /* the header every exercise shares: the way out, how far you are, nothing else */
  function psTop(k, n, note) { const pc = n ? Math.round(100 * Math.min(1, k / n)) : 0;
    return '<div class="row adexit pstop"><button class="btn small" data-act="pr-exit">‹ All practice</button>' + (n ? '<span class="psbar" role="progressbar" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + Math.min(k, n) + '" aria-label="Progress"><i style="width:' + pc + '%"></i></span>' : '<span class="psbar0"></span>') + '<span class="small muted adstat">' + esc(note || (n ? Math.min(k + 1, n) + " of " + n : "")) + "</span></div>"; }
  /* the one feedback card. o = {ok, praise [es,en], left, said, good, fix, clue, ans, ansHtml, ansSay, ansEn, note, why[], look, lead, act} */
  /* v462 (learner 29 Dec 10:25: «a lot of times the «your turn» clue is not visible, especially when the corrections are being done. Need it to
     be visible so I know what I am responding to»): the task sits in a strip of its own right above the answer box. It never scrolls and
     no card replaces it. After a miss it also shows the line of Profe's you are answering. Other exercises: the question comes into the
     same strip whenever its card has scrolled out of sight (psTurnSync) */
  function psTurn(st, again) { const on = psOn(); return '<div class="psturn" role="note"><p class="psk">' + (on ? "Your turn" : "Te toca") + (again ? " · " + (on ? "say it again" : "dilo otra vez") : "") + (st.d ? rpLevel(st) : "") + '</p><p class="pst-t">' + esc(st.hint) + "</p>" + (again ? '<p class="pst-q"><span>Profe:</span> <span lang="es">' + esc(st.say[0]) + "</span></p>" : "") + "</div>"; }
  function psTurnSync() { const T = document.getElementById("tutor"), f = T && T.querySelector("#pr-form"), sc = T && T.querySelector(".tscroll.psw"); if (!f || !sc || T.querySelector(".psturn:not(.pst-auto)")) return;
    const q = sc.querySelector(".psq, .sycard, .wbq"); let el = T.querySelector(".pst-auto"); if (!q) { if (el) el.remove(); return; }
    const top = sc.querySelector(".pstop"), r = q.getBoundingClientRect(), a = Math.max(sc.getBoundingClientRect().top, top ? top.getBoundingClientRect().bottom : 0), t = q.querySelector(".prsay .ps-t, .prsay, .syword") || q, tr = t.getBoundingClientRect(), out = r.height > 0 && (tr.top < a - 6 || tr.bottom > sc.getBoundingClientRect().bottom + 6);
    if (!out) { if (el) el.hidden = true; return; } const s = t.textContent.trim(), d = (q.querySelector(".adfocus, .small") || {}).textContent || ""; if (!s) return;
    if (!el) { el = document.createElement("div"); el.className = "psturn pst-auto"; el.innerHTML = '<p class="psk"></p><p class="pst-t"></p>'; const nav = T.querySelector(".adnav") || T.querySelector("#t-live") || f; nav.parentNode.insertBefore(el, nav); }
    if (el.children[0].textContent !== d) el.children[0].textContent = d; if (el.children[1].textContent !== s) el.children[1].textContent = s; el.hidden = false; }
  { let raf = 0; document.addEventListener("scroll", (e) => { if (raf || !e.target || !e.target.classList || !e.target.classList.contains("psw")) return; raf = requestAnimationFrame(() => { raf = 0; try { psTurnSync(); } catch (x) {} }); }, true); }
  function psFb(o) {
    const why = (o.why || []).filter(Boolean), fixIn = o.fix && psOn(), fes = !fixIn && o.fixEs; if (o.fix && !fixIn && !fes) why.unshift(o.fix); if (fes) why.length = 0; /* v460: English off = the hint in Spanish, not an empty card */
    const dots = o.left ? '<span class="pstries" aria-label="' + o.left + (o.left === 1 ? " try left" : " tries left") + '">' + (o.left === 1 ? "Last try" : o.left + " tries left") + "</span>" : "";
    return '<section class="prbox psfb ' + (o.ok ? "ok" : "bad") + (o.show ? " show" : "") + '"><div class="psh"><i class="psi" aria-hidden="true">' + (o.ok ? "✓" : o.show ? "→" : "↻") + "</i>" + psL("v", psEmo(o.praise[0]), o.praise[1]) + dots + "</div>" +
      (o.said ? '<p class="pssaid"><span class="psk">You said</span> <span>«' + esc(o.said) + "»</span></p>" : "") +
      ((g) => (g ? psL("g", "", "", { html: '<i aria-hidden="true">✓</i> ' + psTxt(g), enl: g !== o.goodEs, cls: "psgood" }) : ""))(psOn() ? o.good : o.goodEs || "") +
      (fixIn ? psL("x", "", "", { html: psTxt(o.fix), enl: 1, cls: "psfix" }) : fes ? psL("x", "", "", { html: psTxt(o.fixEs), cls: "psfix" }) : "") +
      (o.ans ? psL("a", o.ans, o.ansEn || "", { html: o.ansHtml, cls: "psans adans", after: o.ansSay === false ? "" : " " + sayBtn(o.ans), enl: o.ansSay === false }) : "") +
      (o.note ? '<p class="small prwhy">' + psTxt(o.note) + "</p>" : "") +
      (o.clue ? psShape(o.clue) : "") +
      (o.lead ? psL("t", o.lead, psKnown(o.lead), { cls: "pslead" }) : "") + (o.html || "") +
      (o.look ? '<p class="muted small pslook">Checking once more…</p>' : "") +
      (why.length ? '<details class="psmore" data-ps="end"' + (PS.open ? " open" : "") + "><summary>Why?</summary>" + why.map((l) => "<p>" + psTxt(l) + "</p>").join("") + "</details>" : "") + "</section>"; }
  /* v460: what Profe says of a card after a miss: what is right, then the hint — in the language the learner chose */
  function psTeach(F) { const on = psOn(), sp = on && TS.speakEn !== false, g = on ? F.good : F.goodEs, x = on ? F.fix : F.fixEs, ok = (t) => t && t.length <= 130 && (on ? sp : true), out = [];
    if (ok(g)) out.push({ id: "g", t: g, es: !on }); if (ok(x)) out.push({ id: "x", t: x, es: !on }); const w = []; if (g && !ok(g)) w.push("g"); if (!ok(x)) w.push("x"); if (w.length) out.push({ hold: 1, id: w[w.length - 1], with: w }); return out; }
  document.addEventListener("toggle", (e) => { if (e.target && e.target.classList && e.target.classList.contains("psmore")) PS.open = e.target.open; }, true);

  // ---- speaking and following the voice ----
  /* English that quotes Spanish: the quotes go to the Spanish voice */
  const psParts = (t, es) => es ? [[t, true]] : String(t).replace(/\*\*/g, "").split(/(«[^»]+»)/).filter((x) => /[\p{L}\d]/u.test(x)).map((x) => { if (x[0] !== "«") return [x.trim(), false]; const q = x.slice(1, -1); let en = false; try { const X = window.__raLex && window.__raLex(), ws = q.toLowerCase().match(/[\p{L}']+/gu) || []; en = !!(X && X.en && ws.length && ws.every((w) => X.en.has(w) && !(X.es && X.es.has(w)))); } catch (e) {} return [q, !en]; });
  function psSay(beats, done) {
    beats = beats.filter((b) => b && (b.t || b.hold)); const run = { id: ++PS.n, beats, t: Date.now() }; psAll(); PS.st = {}; PS.run = run;
    try { if (listening) stopListening(); } catch (e) {} /* a typed answer: the mic never stays open while Profe talks */
    if (beats.length > 1) { const z = beats[beats.length - 1]; z.with = (z.with || []).concat("end"); }
    beats.forEach((b, i) => { b.i = i; if (b.id && !b.q) PS.st[b.id] = i ? "wait" : "now"; (b.with || []).forEach((w) => { PS.st[w] = i ? "wait" : "said"; }); });
    psPaint(); const parts = beats.filter((b) => b.t).flatMap((b) => psParts(b.t, b.es !== false));
    PS.next = run; speakMixed(parts, () => { if (PS.run === run) psAll(); if (done) done(); }); PS.next = null;
    clearInterval(PS.iv); PS.iv = setInterval(psTick, 70);
  }
  /* everything on the card is shown (the voice finished, was stopped, or can't be followed) */
  function psAll() { const r = PS.run; PS.run = null; clearInterval(PS.iv); Object.keys(PS.st).forEach((k) => { PS.st[k] = "said"; }); if (r) psPaint(); }
  function psPaint() { document.querySelectorAll("#tutor [data-ps]").forEach((el) => { const s = PS.st[el.dataset.ps]; ["wait", "now", "said"].forEach((c) => el.classList.toggle("ps-" + c, s === c)); if (s !== "now") el.querySelectorAll(".ps-t .on").forEach((w) => w.classList.remove("on")); }); }
  const psUnits = (t) => { const out = []; let extra = 0; for (const c of String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")) { if (/[a-z0-9]/.test(c)) { out.push(1 + extra); extra = 0; } else if (/[.!?…]/.test(c)) extra = 4; else if (/[,;:]/.test(c)) extra = 1.5; } return out; };
  /* called by speakMixed with the pieces it will really say: where each beat starts in them */
  function psPlan(segs) { const r = PS.next; if (!r) return null; let full = "", at = []; segs.forEach((s) => { at.push(full.length); full += psNorm(s.t); }); let cur = 0;
    r.beats.forEach((b) => { if (!b.t) { b.at = cur; return; } const n = psNorm(b.t); let k = full.indexOf(n, cur); if (k < 0) k = full.indexOf(n.slice(0, 12), cur); if (k < 0) { b.at = cur; b.len = 0; return; } b.at = k; b.len = n.length; cur = k + n.length; });
    r.at = at; r.segs = segs; r.full = full.length; return r; }
  function psHook(r, u, i) { if (!r) return; const U = psUnits(r.segs[i].t); let sum = 0; const cum = U.map((x) => (sum += x)), lg = r.segs[i].es ? "es" : "en", s0 = u.onstart, e0 = u.onend;
    u.onstart = function (e) { try { r.cur = { i, t0: performance.now(), cum, sum, rate: u.rate || 1, lg }; psTick(); } catch (x) {} if (s0) return s0.call(this, e); };
    u.onend = function (e) { try { const c = r.cur; if (c && c.i === i) { const d = performance.now() - c.t0; if (sum > 8 && d > 200) { const p = (d - 60) * c.rate / sum; if (p > 18 && p < 160) PS.pace[lg] = PS.pace[lg] * 0.5 + p * 0.5; } c.end = 1; psTick(); } } catch (x) {} if (e0) return e0.call(this, e); }; }
  function psTick() { const r = PS.run; if (!r) return clearInterval(PS.iv); const c = r.cur;
    if (!c) { if (Date.now() - r.t > 6000) psAll(); return; }
    let sp = true; try { sp = speechSynthesis.speaking || speechSynthesis.pending; } catch (e) {} if (sp) r.quiet = 0; else if ((r.quiet = (r.quiet || 0) + 1) > 24) return psAll();
    let n = 0; if (c.end) n = c.cum.length; else { const un = (performance.now() - c.t0 - 40) * c.rate / PS.pace[c.lg]; while (n < c.cum.length - 1 && c.cum[n] < un) n++; }
    const pos = (r.at[c.i] || 0) + n; let ch = false;
    r.beats.forEach((b, i) => { const nx = r.beats[i + 1], s = pos < b.at || (i && pos === b.at && r.at[c.i] !== b.at) ? "wait" : nx && nx.at != null && (pos > nx.at || (pos === nx.at && r.at[c.i] === nx.at)) ? "said" : "now"; const RK = { wait: 0, now: 1, said: 2 }, set = (id, v) => { if (id && PS.st[id] !== v && !(RK[v] < RK[PS.st[id]])) { PS.st[id] = v; ch = true; } }; if (b.q) { if (s === "now") set(b.id, "now"); else if (s === "said") set(b.id, "said"); } else set(b.id, s); if (s !== "wait") (b.with || []).forEach((w) => set(w, "said")); });
    if (ch) psPaint();
    const b = r.beats.filter((x) => x.id && PS.st[x.id] === "now").pop(); if (b && b.len) psWord(b, pos - b.at); }
  /* the word being said, inside its line */
  function psWord(b, k) { const el = document.querySelector('#tutor [data-ps="' + b.id + '"].psl .ps-t, #tutor [data-ps="' + b.id + '"] .ps-t'); if (!el) return;
    if (!el.querySelector(".w")) { const T = []; const wk = document.createTreeWalker(el, 4); while (wk.nextNode()) T.push(wk.currentNode); T.forEach((nd) => { const f = document.createDocumentFragment(); nd.nodeValue.split(/(\s+)/).forEach((x) => { if (!x) return; if (/^\s+$/.test(x)) f.append(x); else { const s = document.createElement("span"); s.className = "w"; s.textContent = x; f.append(s); } }); nd.replaceWith(f); }); }
    const W = [...el.querySelectorAll(".w")], full = psNorm(b.t), base = psNorm(el.textContent), off = Math.max(0, full.indexOf(base)); let a = off;
    W.forEach((w) => { const n = psNorm(w.textContent).length; w.classList.toggle("on", a <= k || !n); a += n; }); }
  window.__ps = { st: () => Object.assign({}, PS.st), all: psAll, on: psOn, pace: () => PS.pace, run: () => !!PS.run, say: (b, d) => psSay(b, d) };
  /* a tap on the card shows the rest at once */
  document.addEventListener("click", (e) => { if (PS.run && e.target.closest && e.target.closest("#tutor .psfb, #tutor .psbub")) psAll(); });
  /* ==/STAGE== */
