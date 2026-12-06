  /* ==MOCKSK== v345 (S24: «the mock exam should test knowledge, like now, but also the skills, with short-form versions of the
     question types the real exam at that level has — speaking, writing, listening, reading»). The level's mock test keeps its
     10 knowledge questions (Part 1) and adds Part 2: one short sample of each DELE prueba, modelled on the real task at that
     level (MOCK_SK in tools/mockskills_data.js), grouped under the prueba's official name (L.exam.tests[p].n).
     Reading / listening: multiple choice, marked at once (listening plays with two voices; transcript after answering).
     Writing / speaking: words in range, the task's content points found, checker notes, a 0–3 mark and a model answer;
     with an AI brain, «Examiner's feedback» (DELE criteria, one-line JSON). Results kept in S.mk[level][i]. */
  const MK = { lv: null, st: {}, rec: null };
  const mkWords = (t) => (String(t || "").match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+(?:'[a-z]+)?|\d+/g) || []).length;
  const mkSave = (lv, i, v) => { S.mk = S.mk || {}; (S.mk[lv] = S.mk[lv] || {})[i] = v; try { save(); } catch (e) {} };
  function mkVoice(k) { try { return (V2 && (V2[k % 2] || V2[0])) || null; } catch (e) { return null; } }
  function mkPlay(lines, btn) { // v346: one line after another (the Android app keeps only the last of several queued lines)
    try { speechSynthesis.cancel(); } catch (e) {}
    try { hfStopOthers(); } catch (e) {}
    const who = []; if (btn) btn.classList.add("on");
    const us = lines.map(([sp, t]) => { let k = who.indexOf(sp); if (k < 0) { who.push(sp); k = who.length - 1; } return utter(t, "es", 0.92, mkVoice(k)); });
    const off = () => { const b = document.querySelector(".mk-play.on"); if (b) b.classList.remove("on"); if (btn) btn.classList.remove("on"); };
    setTimeout(() => speakSeq(us, off), 60); }
  function mkMC(lv, i, it) { const st = MK.st[i] || (MK.st[i] = { a: {} });
    return '<ol class="mk-q">' + it.q.map((q, qi) => { const a = st.a[qi];
      return '<li><p class="mk-qt">' + esc(q[0]) + '</p><div class="mk-opts">' + q[1].map((o, oi) => '<button class="opt mk-opt' + (a != null ? (oi === q[2] ? " right" : oi === a ? " wrong" : "") : "") + '" data-act="mk-opt" data-i="' + i + '" data-q="' + qi + '" data-o="' + oi + '"' + (a != null ? " disabled" : "") + ">" + esc(o) + "</button>").join("") + "</div></li>"; }).join("") + "</ol>"; }
  function mkPts(it, txt) { return it.pts.map(([lab, re]) => [lab, re.test(txt)]); }
  function mkCheck(L, i, it, txt) {
    const lv = L.id, n = mkWords(txt), [lo, hi] = it.k === "speak" ? [Math.round(it.secs * ({ a1: .4, a2: .45, b1: .55, b2: .6, c1: .65, c2: .55 })[lv]), 999] : it.words;
    const pts = mkPts(it, txt), got = pts.filter((p) => p[1]).length, need = Math.ceil(pts.length * 0.6);
    let fx = []; try { fx = (typeof quickFixes === "function" ? quickFixes(txt) : []).slice(0, 4); } catch (e) {}
    const len = n >= lo && n <= hi, score = (len ? 1 : 0) + (got >= need ? 1 : 0) + (got === pts.length && len ? 1 : 0); // the checker's notes are shown, not scored (it can be wrong)
    const R = { n, lo, hi, len, pts, got, fx, score, txt: txt.slice(0, 1200) }; MK.st[i] = Object.assign(MK.st[i] || {}, { R }); mkSave(lv, i, { s: score, of: 3, k: it.k, txt: txt.slice(0, 1200) });
    try { window.__tm && window.__tm("exam-" + lv + "-" + (it.k === "speak" ? "oral" : "escrita"), score >= 2, "mock"); } catch (e) {}
    return R; }
  function mkResult(L, i, it) { const R = (MK.st[i] || {}).R; if (!R) return "";
    const band = ["Needs work", "Getting there", "Good", "Very good"][R.score];
    return '<div class="mk-res s' + R.score + '"><p class="mk-band"><b>' + R.score + " / 3 · " + band + "</b></p><ul>" +
      '<li class="' + (R.len ? "ok" : "no") + '">' + (it.k === "speak" ? R.n + " words said — aim for at least " + R.lo : R.n + " words — the task asks for " + R.lo + "–" + R.hi) + "</li>" +
      R.pts.map(([lab, ok]) => '<li class="' + (ok ? "ok" : "no") + '">' + esc(lab) + "</li>").join("") + "</ul>" +
      (R.fx.length ? '<p class="mk-fx"><b>Worth checking:</b> ' + R.fx.map((f) => "<s>" + esc(f.from) + "</s> → <b>" + esc(f.to) + "</b>" + (f.why ? " <small>(" + esc(f.why) + ")</small>" : "")).join(" · ") + "</p>" : "") +
      ((MK.st[i] || {}).ai ? '<div class="mk-ai">' + MK.st[i].ai + "</div>" : (typeof resolveTB === "function" && resolveTB() ? '<button class="btn small" data-act="mk-ai" data-i="' + i + '">Examiner’s feedback</button>' : '<p class="muted small">Turn on Profe’s AI (Profe › Settings › AI brain) for an examiner’s feedback.</p>')) +
      '<details class="mk-model"><summary>Model answer</summary><p lang="es">' + esc(it.model) + "</p></details></div>"; }
  function mkCard(L, i, it) { const lv = L.id, es = !/^a|^b1/.test(lv) ? "" : (it.en ? '<p class="mk-en">' + esc(it.en) + "</p>" : ""), st = MK.st[i] || {};
    const ic = { read: "📖", listen: "🎧", write: "✍️", speak: "🗣️" }[it.k];
    let body = "";
    if (it.text) body += '<div class="mk-text" lang="es">' + it.text.split("\n").map((p) => "<p>" + esc(p) + "</p>").join("") + "</div>";
    if (it.k === "listen") body += '<button class="btn mk-play" data-act="mk-play" data-i="' + i + '">▶ Play the recording</button>';
    if (it.from != null) body += '<button class="btn small mk-play" data-act="mk-play" data-i="' + it.from + '">▶ Listen to the talk again</button>';
    if (it.k === "read" || it.k === "listen") { body += mkMC(lv, i, it);
      if (it.k === "listen" && Object.keys(st.a || {}).length === it.q.length) body += '<details class="mk-model"><summary>Transcript</summary>' + it.audio.map(([sp, t]) => '<p lang="es">' + (it.audio.length > 1 ? "<b>" + sp + ":</b> " : "") + esc(t) + "</p>").join("") + "</details>"; }
    if (it.k === "write" || it.k === "speak") {
      if (it.scene) body += '<p class="mk-scene">' + esc(it.scene) + "</p>";
      if (it.cues) body += '<ul class="mk-cues">' + it.cues.map((c) => "<li>" + esc(c) + "</li>").join("") + "</ul>";
      const v = st.txt || "";
      if (it.k === "speak") body += '<div class="mk-mic"><button class="btn mk-micb' + (MK.rec && MK.rec.i === i ? " rec" : "") + '" data-act="mk-mic" data-i="' + i + '">' + (MK.rec && MK.rec.i === i ? (MK.rec.open ? "● Listening… tap to stop" : "One moment… opening the mic") : "🎙 Speak (about " + it.secs + " s)") + '</button><span class="muted small">or type what you would say</span></div>';
      body += '<textarea class="mk-ta" data-mk="' + i + '" rows="' + (it.k === "speak" ? 3 : 6) + '" lang="es" placeholder="' + (it.k === "speak" ? "What you said appears here…" : "Escriba aquí…") + '">' + esc(v) + "</textarea>" +
        (it.k === "write" ? '<p class="mk-wc muted small" data-wc="' + i + '">' + mkWords(v) + " words · " + it.words[0] + "–" + it.words[1] + "</p>" : "") +
        '<button class="btn" data-act="mk-check" data-i="' + i + '">Check my answer</button>' + mkResult(L, i, it); }
    return '<article class="mk-card" data-mkc="' + i + '"><p class="mk-like">' + ic + " " + esc(it.like) + '</p><p class="mk-ins" lang="es">' + esc(it.ins) + "</p>" + es + body + "</article>"; }
  function mockSkills(L) { const items = (typeof MOCK_SK !== "undefined" && MOCK_SK[L.id]) || []; if (!items.length) return "";
    if (MK.lv !== L.id) { MK.lv = L.id; MK.st = {}; const sv = (S.mk || {})[L.id] || {}; // come back to your answers
      items.forEach((it, i) => { const v = sv[i]; if (!v) return; if (v.a) MK.st[i] = { a: Object.assign({}, v.a) }; else if (v.txt) { MK.st[i] = { a: {}, txt: v.txt }; try { mkCheck(L, i, it, v.txt); } catch (e) {} } }); }
    const tests = (L.exam && L.exam.tests) || [], groups = [];
    items.forEach((it, i) => { (groups[it.p] = groups[it.p] || []).push(i); });
    return '<section class="block mk"><div class="shead"><h2>Part 2 · DELE skills <span class="es">(pruebas)</span></h2></div><p class="muted">Short versions of the tasks in the real DELE ' + L.name + ": reading, listening, writing and speaking, under the names the exam uses.</p>" +
      groups.map((g, p) => g ? '<div class="mk-prueba"><h3><span class="mk-pn">Prueba ' + (p + 1) + "</span> " + esc((tests[p] || {}).n || "") + (tests[p] && tests[p].en ? ' <small>' + esc(tests[p].en) + "</small>" : "") + "</h3>" + g.map((i) => mkCard(L, i, items[i])).join("") + "</div>" : "").join("") +
      '<div class="mk-sum" id="mk-sum">' + mkSum(L) + "</div></section>"; }
  function mkSum(L) { const items = MOCK_SK[L.id] || [], tests = (L.exam && L.exam.tests) || [], R = [];
    tests.forEach((t, p) => { let s = 0, of = 0, any = false; items.forEach((it, i) => { if (it.p !== p) return; const st = MK.st[i] || {};
      if (it.q) { of += it.q.length; const a = st.a || {}; Object.keys(a).forEach((qi) => { any = true; if (+a[qi] === it.q[qi][2]) s++; }); } else { of += 3; if (st.R) { any = true; s += st.R.score; } } });
      if (of) R.push('<li><span>' + esc(t.n) + "</span><b>" + (any ? s + " / " + of : "—") + "</b></li>"); });
    const k = S.m[L.id];
    return "<h3>Your mock result</h3><ul class=\"mk-sl\"><li><span>Part 1 · Knowledge</span><b>" + (k != null ? k + " / " + L.mock.length : "—") + "</b></li>" + R.join("") + "</ul>" +
      (/^(a1|a2|b1|b2)$/.test(L.id) ? '<p class="muted small">In the real DELE ' + L.name + " you pass with 30 of 50 points in each group: reading + writing, and listening + speaking.</p>" : ""); }
  function mkRefresh(L, i) { const c = document.querySelector('[data-mkc="' + i + '"]'); if (c) { const n = document.createElement("div"); n.innerHTML = mkCard(L, i, MOCK_SK[L.id][i]); c.replaceWith(n.firstElementChild); }
    const s = document.getElementById("mk-sum"); if (s) s.innerHTML = mkSum(L); }
  function mkMic(L, i) { const it = MOCK_SK[L.id][i];
    if (MK.rec) { const r = MK.rec; try { r.r.stop(); } catch (e) {} return; }
    if (typeof SR === "undefined" || !SR) { const ta = document.querySelector('[data-mk="' + i + '"]'); if (ta) { ta.placeholder = "Speech recognition isn't available here: type what you would say."; ta.focus(); } return; }
    try { hfStopOthers(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {}
    const go = () => { const r = new SR(); r.lang = sttLang(); r.continuous = !IS_IOS; r.interimResults = true; const st = MK.st[i] || (MK.st[i] = { a: {} }); const base = st.txt ? st.txt + " " : ""; let heard = "";
      MK.rec = { i, r, open: false }; mkRefresh(L, i);
      r.onstart = () => { if (MK.rec && MK.rec.r === r) { MK.rec.open = true; mkRefresh(L, i); } };
      r.onresult = (ev) => { heard = [...ev.results].map((x) => x[0].transcript).join(" ").replace(/\s+/g, " ").trim(); const ta = document.querySelector('[data-mk="' + i + '"]'); if (ta) ta.value = base + heard; };
      r.onerror = () => {};
      r.onend = () => { if (heard) st.txt = (base + heard).trim(); MK.rec = null; mkRefresh(L, i); };
      try { r.start(); } catch (e) { MK.rec = null; mkRefresh(L, i); }
      setTimeout(() => { if (MK.rec && MK.rec.r === r) try { r.stop(); } catch (e) {} }, Math.max(30, it.secs + 20) * 1000); };
    if (typeof IS_IOS !== "undefined" && IS_IOS && typeof MIC_OK !== "undefined" && !MIC_OK && typeof micAsk === "function") micAsk().then((ok) => ok && go()); else go(); }
  async function mkAI(L, i) { const it = MOCK_SK[L.id][i], st = MK.st[i] || {}; if (!st.R) return; st.ai = '<p class="muted">The examiner is reading…</p>'; mkRefresh(L, i);
    const sys = "You are a DELE " + L.name + " examiner marking a SHORT practice version of the task. Reply with ONE line of JSON only: {\"band\":0-3,\"good\":\"one thing done well\",\"fix\":[\"up to 3 concrete corrections, Spanish → better Spanish, with a 3-word reason\"],\"tip\":\"one tip for the real exam\"}. Judge task fulfilment, coherence, accuracy and range for level " + L.name + ". Write in English; quote Spanish exactly.";
    const user = "Task (" + it.like + "): " + it.ins + "\n" + (it.k === "speak" ? "What the candidate said (speech recognition, ignore punctuation): " : "Candidate's text: ") + st.txt;
    let out = ""; try { out = await Promise.race([aiText(sys, user), new Promise((r) => setTimeout(() => r(""), 25000))]); } catch (e) { out = ""; }
    let j = null; try { j = JSON.parse((String(out).match(/\{[\s\S]*\}/) || [])[0]); } catch (e) {}
    st.ai = j ? '<p><b>Examiner: ' + (+j.band || 0) + " / 3</b> · " + esc(j.good || "") + "</p>" + (j.fix && j.fix.length ? "<ul>" + j.fix.slice(0, 3).map((f) => "<li>" + esc(f) + "</li>").join("") + "</ul>" : "") + (j.tip ? '<p class="muted small">Tip: ' + esc(j.tip) + "</p>" : "") : '<p class="muted">The examiner didn’t answer this time. Try again later.</p>';
    MK.st[i] = st; mkRefresh(L, i); }
  document.addEventListener("input", (e) => { const ta = e.target.closest && e.target.closest(".mk-ta"); if (!ta) return; const i = +ta.dataset.mk; (MK.st[i] = MK.st[i] || { a: {} }).txt = ta.value;
    const wc = document.querySelector('[data-wc="' + i + '"]'), L = LV[MK.lv]; if (wc && L) { const it = MOCK_SK[L.id][i]; wc.textContent = mkWords(ta.value) + " words · " + it.words[0] + "–" + it.words[1]; } });
  document.addEventListener("click", (e) => { const t = e.target.closest && e.target.closest('[data-act^="mk-"]'); if (!t || !MK.lv) return; const L = LV[MK.lv], i = +t.dataset.i, it = (MOCK_SK[L.id] || [])[i]; if (!it) return;
    const a = t.dataset.act;
    if (a === "mk-opt") { const st = MK.st[i] || (MK.st[i] = { a: {} }), qi = +t.dataset.q; if (st.a[qi] != null) return; st.a[qi] = +t.dataset.o; const ok = st.a[qi] === it.q[qi][2];
      try { sfx(ok); } catch (x) {} try { window.__tm && window.__tm("exam-" + L.id + "-" + (it.k === "listen" ? "auditiva" : "lectura"), ok, "mock"); } catch (x) {}
      mkSave(L.id, i, { a: st.a, k: it.k }); mkRefresh(L, i); }
    else if (a === "mk-play") mkPlay(it.audio || [], t);
    else if (a === "mk-mic") mkMic(L, i);
    else if (a === "mk-check") { const ta = document.querySelector('[data-mk="' + i + '"]'), txt = (ta ? ta.value : "").trim(); if (!txt) { ta && ta.focus(); return; } (MK.st[i] = MK.st[i] || { a: {} }).txt = txt; MK.st[i].ai = ""; mkCheck(L, i, it, txt); mkRefresh(L, i); }
    else if (a === "mk-ai") mkAI(L, i); });
  window.__mk = { st: () => MK.st, check: (lv, i, txt) => { const L = LV[lv]; MK.lv = lv; return mkCheck(L, i, MOCK_SK[lv][i], txt); }, data: () => MOCK_SK, sum: (lv) => { const e = document.getElementById("mk-sum"); if (e && LV[lv]) e.innerHTML = mkSum(LV[lv]); } };
  /* ==/MOCKSK== */
