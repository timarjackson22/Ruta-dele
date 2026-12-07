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
  function mkMC(lv, i, it, only) { const st = MK.st[i] || (MK.st[i] = { a: {} });
    return '<ol class="mk-q"' + (only != null ? ' start="' + (only + 1) + '"' : "") + ">" + it.q.map((q, qi) => { if (only != null && qi !== only) return ""; const a = st.a[qi];
      return '<li><p class="mk-qt">' + esc(q[0]) + '</p><div class="mk-opts">' + q[1].map((o, oi) => '<button class="opt mk-opt' + (a != null ? (oi === q[2] ? " right" : oi === a ? " wrong" : "") : "") + '" data-act="mk-opt" data-i="' + i + '" data-q="' + qi + '" data-o="' + oi + '"' + (a != null ? " disabled" : "") + ">" + esc(o) + "</button>").join("") + "</div></li>"; }).join("") + "</ol>"; }
  /* v347 grader: the app's ONE grader for written and spoken production (deleGrade in index.html — also the Writing tasks and Check yourself):
     the four DELE criteria 0–3 (task fulfilment, organisation, accuracy, range), out of 25, pass = 15 as in the DELE. A point tried with a
     wrong form counts for the task and its form once under accuracy; spelling is judged in writing only, never in a speech transcript. */
  function mkTask(L, it) { const sp = it.k === "speak", lo = sp ? Math.round(it.secs * ({ a1: .4, a2: .45, b1: .55, b2: .6, c1: .65, c2: .55 })[L.id]) : it.words[0];
    return { lvl: L.id, type: "texto", reg: "neutral", words: [lo, sp ? 9999 : it.words[1]], speak: sp, short: true, model: it.model || "", es: (it.ins || "") + " " + (it.text || "") + " " + (it.cues || []).join(" "),
      points: it.pts.map(([lab, re, tri, hint]) => ({ en: lab, es: lab, re, tri, hint })) }; }
  function mkCheck(L, i, it, txt) {
    const lv = L.id, sp = it.k === "speak", T = mkTask(L, it); let G = null;
    try { G = window.__deleGrade(T, txt); } catch (e) { G = null; }
    if (!G) return null;
    const R = { G, n: G.A.wc, lo: T.words[0], hi: T.words[1], sp, score: G.total, of: 25, band: G.band, pts: it.pts.map((p, k) => [p[0], G.A.pts[k] ? (G.A.tried.some((t) => t.pt === p[0]) ? 0.5 : 1) : 0]), txt: txt.slice(0, 1200) };
    MK.st[i] = Object.assign(MK.st[i] || {}, { R }); mkSave(lv, i, { s: R.score, of: 25, k: it.k, txt: txt.slice(0, 1200) });
    try { window.__tm && window.__tm("exam-" + lv + "-" + (sp ? "oral" : "escrita"), G.pass, "mock", G.total < 25 ? "mock " + it.like : ""); } catch (e) {}
    return R; }
  const mkMd = (t) => esc(String(t)).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\*([^*]+)\*/g, "<i>$1</i>");
  function mkResult(L, i, it) { const R = (MK.st[i] || {}).R; if (!R || R.of !== 25) return ""; const G = R.G, C = window.__WCRIT || [];
    const why = { ade: R.pts.map((p) => '<span class="mk-pt ' + (p[1] === 1 ? "ok" : p[1] ? "half" : "no") + '">' + (p[1] ? "✓ " : "✗ ") + esc(p[0]) + "</span>").join(" ") + '<br><span class="muted">' + (R.sp ? R.n + " words said — at least " + R.lo : R.n + " words — the task asks for " + R.lo + "–" + R.hi) + "</span>",
      coh: G.A.conn.length ? "Connectors: " + G.A.conn.map((c) => "<i>" + esc(c) + "</i>").join(", ") : "No linking words yet (" + (G.A.E.conn) + "+ expected at " + L.name + ")",
      cor: G.items.length ? G.items.length + " mistake" + (G.items.length > 1 ? "s" : "") + " found in " + R.n + " words" : (R.sp ? "No mistakes found in what was heard" : "No mistakes found"),
      alc: "Tenses: " + (G.A.tenses.length ? G.A.tenses.length : "none clear") + " · " + (G.A.variety >= 0.55 ? "varied words" : "some words repeat") };
    const crit = C.map(([k, en, es]) => '<li class="mk-cr v' + G.sc[k] + '"><span class="mk-cn">' + en + ' <small class="muted">' + es + '</small></span><span class="mk-cv">' + G.sc[k] + ' / 3</span><small>' + why[k] + "</small></li>").join("");
    const tips = G.tips.slice(0, 3);
    return '<div class="mk-res s' + (G.total >= 22 ? 3 : G.total >= 15 ? 2 : G.total >= 10 ? 1 : 0) + '"><p class="mk-band"><b>' + G.total + " / 25 · " + G.band + '</b> <small class="muted">(the DELE pass is 15 / 25)</small></p>' +
      (tips.length ? '<ul class="mk-tips">' + tips.map((t) => "<li>" + mkMd(t) + "</li>").join("") + "</ul>" : '<p class="mk-why">Every point the task asks for, the right length, and no mistakes the checker could find.</p>') +
      '<ul class="mk-rub">' + crit + "</ul>" +
      (G.items.length ? '<p class="mk-fx"><b>Corrections:</b> ' + G.items.map((e) => "<s>" + esc(e.from) + "</s> → <b>" + esc(e.to) + "</b>" + (e.why ? " <small>(" + esc(e.why) + ")</small>" : "")).join(" · ") + "</p>" : "") +
      '<p class="muted small">The checker catches common mistakes only' + (R.sp ? ", and the phone may mishear you" : "") + "." + (typeof resolveTB === "function" && resolveTB() ? " Examiner’s feedback reads everything." : "") + "</p>" +
      ((MK.st[i] || {}).ai ? '<div class="mk-ai">' + MK.st[i].ai + "</div>" : (typeof resolveTB === "function" && resolveTB() ? '<button class="btn small" data-act="mk-ai" data-i="' + i + '">Examiner’s feedback</button>' : '<p class="muted small">Turn on Profe’s AI (Profe › Settings › AI brain) for an examiner’s feedback.</p>')) +
      '<details class="mk-model"><summary>Model answer</summary><p lang="es">' + esc(it.model) + "</p></details></div>"; }
  function mkCard(L, i, it, only) { const lv = L.id, es = !/^a|^b1/.test(lv) ? "" : (it.en ? '<p class="mk-en">' + esc(it.en) + "</p>" : ""), st = MK.st[i] || {};
    const ic = { read: "📖", listen: "🎧", write: "✍️", speak: "🗣️" }[it.k];
    let body = "";
    if (it.text) body += '<div class="mk-text" lang="es">' + it.text.split("\n").map((p) => "<p>" + esc(p) + "</p>").join("") + "</div>";
    if (it.k === "listen") body += '<button class="btn mk-play" data-act="mk-play" data-i="' + i + '">▶ Play the recording</button>';
    if (it.from != null) body += '<button class="btn small mk-play" data-act="mk-play" data-i="' + it.from + '">▶ Listen to the talk again</button>';
    if (it.k === "read" || it.k === "listen") { if (only != null && it.q.length > 1) body += '<p class="mk-qn muted small">Question ' + (only + 1) + " of " + it.q.length + " about this " + (it.k === "listen" ? "recording" : "text") + "</p>"; body += mkMC(lv, i, it, only);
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
      if (it.q) { of += it.q.length; const a = st.a || {}; Object.keys(a).forEach((qi) => { any = true; if (+a[qi] === it.q[qi][2]) s++; }); } else { of += 25; if (st.R) { any = true; s += st.R.score; } } });
      if (of) R.push('<li><span>' + esc(t.n) + "</span><b>" + (any ? s + " / " + of : "—") + "</b></li>"); });
    const ka = (S.mka || {})[L.id] || {}, kn = Object.keys(ka).length, k = kn ? L.mock.filter((q, j) => ka[j] === q[2]).length : S.m[L.id]; /* v350: the paged test's own answers */
    return "<h3>Your mock result</h3><ul class=\"mk-sl\"><li><span>Part 1 · Knowledge</span><b>" + (k != null ? k + " / " + (kn && kn < L.mock.length ? kn + " answered" : L.mock.length) : "—") + "</b></li>" + R.join("") + "</ul>" +
      (/^(a1|a2|b1|b2)$/.test(L.id) ? '<p class="muted small">In the real DELE ' + L.name + " you pass with 30 of 50 points in each group: reading + writing, and listening + speaking.</p>" : ""); }
  function mkRefresh(L, i) { const c = document.querySelector('[data-mkc="' + i + '"]'); if (c) { const n = document.createElement("div"); n.innerHTML = mkCard(L, i, MOCK_SK[L.id][i], MP.cur && MP.cur.i === i ? MP.cur.qi : undefined); c.replaceWith(n.firstElementChild); }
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
    const sys = "You are a DELE " + L.name + " examiner marking a SHORT practice version of the task with the official criteria, each 0-3: ade (task fulfilment: every point, text type, length), coh (organisation: order, connectors), cor (accuracy: grammar, agreement, verb forms" + (it.k === "speak" ? "" : ", spelling, accents") + "), alc (range of vocabulary and structures for " + L.name + "). 3 = fully meets the level, 2 = adequate, 1 = insufficient, 0 = not assessable. Reply with ONE line of JSON only: {\"ade\":0-3,\"coh\":0-3,\"cor\":0-3,\"alc\":0-3,\"good\":\"one specific thing done well, quoting it\",\"fix\":[{\"from\":\"exact words written\",\"to\":\"corrected\",\"why\":\"short reason\"}],\"tip\":\"one tip for the real exam\"}. Up to 4 fixes, real errors only (never a change of style for a correct sentence)." + (it.k === "speak" ? " The text is a speech-recognition transcript: ignore punctuation, capitals and accents, and words that were probably misheard." : "") + " Write in English; quote Spanish exactly.";
    const user = "Task (" + it.like + "): " + it.ins + "\n" + (it.k === "speak" ? "What the candidate said (speech recognition, ignore punctuation): " : "Candidate's text: ") + st.txt;
    let out = ""; try { out = await Promise.race([aiText(sys, user), new Promise((r) => setTimeout(() => r(""), 25000))]); } catch (e) { out = ""; }
    let j = null; try { j = JSON.parse((String(out).match(/\{[\s\S]*\}/) || [])[0]); } catch (e) {}
    const cl = (x) => Math.max(0, Math.min(3, Math.round(+x || 0))), fx = j && Array.isArray(j.fix) ? j.fix.slice(0, 4) : [], E = j ? { ade: cl(j.ade), coh: cl(j.coh), cor: cl(j.cor), alc: cl(j.alc) } : null, tot = E ? Math.round(((E.ade + E.coh + E.cor + E.alc) / 12) * 25) : 0;
    st.ai = j ? '<p><b>Examiner: ' + tot + " / 25</b> · task " + E.ade + " · organisation " + E.coh + " · accuracy " + E.cor + " · range " + E.alc + " (each out of 3)</p>" + (j.good ? "<p>✓ " + esc(j.good) + "</p>" : "") + (fx.length ? "<ul>" + fx.map((f) => "<li>" + (typeof f === "string" ? esc(f) : "<s>" + esc(f.from || "") + "</s> → <b>" + esc(f.to || "") + "</b>" + (f.why ? " <small>(" + esc(f.why) + ")</small>" : "")) + "</li>").join("") + "</ul>" : "") + (j.tip ? '<p class="muted small">Tip: ' + esc(j.tip) + "</p>" : "") : '<p class="muted">The examiner didn’t answer this time. Try again later.</p>';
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
    else if (a === "mk-check") { const ta = document.querySelector('[data-mk="' + i + '"]'), txt = (ta ? ta.value : "").trim(); if (!txt) { ta && ta.focus(); return; } (MK.st[i] = MK.st[i] || { a: {} }).txt = txt; MK.st[i].ai = ""; const go = () => { mkCheck(L, i, it, txt); mkRefresh(L, i); };
      if (window.__gradeReady) { t.disabled = true; Promise.race([window.__gradeReady().catch(() => 0), new Promise((r) => setTimeout(r, 4000))]).then(() => { t.disabled = false; go(); }); } else go(); }
    else if (a === "mk-ai") mkAI(L, i); });
  window.__mk = { st: () => MK.st, check: (lv, i, txt) => { const L = LV[lv]; MK.lv = lv; return mkCheck(L, i, MOCK_SK[lv][i], txt); }, data: () => MOCK_SK, sum: (lv) => { const e = document.getElementById("mk-sum"); if (e && LV[lv]) e.innerHTML = mkSum(LV[lv]); } };
  /* v350 (S24: «each question on its own page; position the screen for typing like the quick drills; at the end Profe's overall
     assessment — what went well, what to focus on, useful tips»). The mock test is a paged runner: an intro page, then ONE page per
     question (Part 1's 10 knowledge questions, each reading / listening question with its text or recording, each writing /
     speaking task), a fixed ‹ Back / Next › bar, and a results page with Profe's review. Page = MP.pg (-1 intro, P.length results),
     kept in S.mkp[level]. While typing (body.kb-open) the bar hides and the answer box is scrolled just above the keyboard. */
  const MP = { lv: null, pg: -1, cur: null, said: 0, sg: 0 };
  const mkPN = () => { try { return pName(); } catch (e) { return "Profe"; } };
  function mkPages(L) { const P = []; (L.mock || []).forEach((q, qi) => P.push({ t: "k", qi })); ((typeof MOCK_SK !== "undefined" && MOCK_SK[L.id]) || []).forEach((it, i) => { if (it.q) it.q.forEach((q, qi) => P.push({ t: "q", i, qi })); else P.push({ t: "p", i }); }); return P; }
  function mkInit(L) { if (MK.lv === L.id) return; mockSkills(L); } /* restores Part 2 answers (S.mk) into MK.st */
  const mkKA = (lv) => { S.mka = S.mka || {}; return (S.mka[lv] = S.mka[lv] || {}); };
  function mkDone(L, pg) { if (pg.t === "k") return mkKA(L.id)[pg.qi] != null; const st = MK.st[pg.i] || {}; return pg.t === "q" ? (st.a || {})[pg.qi] != null : !!st.R; }
  function mkSec(L, pg) { if (pg.t === "k") return "Part 1 · Knowledge"; const it = MOCK_SK[L.id][pg.i], t = ((L.exam && L.exam.tests) || [])[it.p] || {}; return "Prueba " + (it.p + 1) + " · " + (t.n || it.like); }
  function mockPaged(L) { mkInit(L); MP.lv = L.id; S.mkp = S.mkp || {}; const P = mkPages(L);
    if (MP.pg < -1 || MP.pg > P.length || MP.lvSeen !== L.id) { MP.pg = -1; MP.lvSeen = L.id; } mpRender(L); }
  function mpGo(L, pg) { const P = mkPages(L); MP.pg = Math.max(-1, Math.min(P.length, pg)); S.mkp = S.mkp || {}; if (MP.pg >= 0 && MP.pg < P.length) { S.mkp[L.id] = MP.pg; try { save(); } catch (e) {} }
    MP.sg++; try { speechSynthesis.cancel(); } catch (e) {} if (MK.rec) try { MK.rec.r.stop(); } catch (e) {} mpRender(L); scrollTo(0, 0); }
  function mpRender(L) { const P = mkPages(L), pg = MP.pg, on = pg >= 0 && pg < P.length; document.body.classList.toggle("mkp-on", on); MP.cur = on ? P[pg] : null;
    if (pg < 0) app.innerHTML = '<div class="stack">' + levelHead(L, "-mock") + mpIntro(L, P) + "</div>";
    else if (pg >= P.length) { app.innerHTML = '<div class="stack">' + levelHead(L, "-mock") + mpEnd(L, P) + "</div>"; mpSpeak(L); }
    else app.innerHTML = mpPage(L, P, pg); }
  function mpIntro(L, P) { const items = MOCK_SK[L.id] || [], tests = (L.exam && L.exam.tests) || [], done = P.filter((x) => mkDone(L, x)).length, at = (S.mkp || {})[L.id] || 0;
    const rows = ['<li><span>Part 1 · Knowledge</span><b>' + L.mock.length + " questions</b></li>"].concat(tests.map((t, p) => { const g = items.filter((it) => it.p === p); if (!g.length) return ""; const n = g.reduce((a, it) => a + (it.q ? it.q.length : 1), 0); return "<li><span>Prueba " + (p + 1) + " · " + esc(t.n) + "</span><b>" + n + (n > 1 ? " questions" : " task") + "</b></li>"; }));
    return '<section class="block mkp-in"><div class="shead"><h2>Mock test <span class="es">(examen de prueba)</span></h2>' + (done >= P.length && window.__doneTag ? window.__doneTag("Done") : done ? (window.__doneTag ? window.__doneTag(done + " of " + P.length + " answered", "part") : "") : "") + '</div><p class="muted">Grammar and vocabulary from every unit, then a short version of each prueba of the real DELE ' + esc(L.name) + ". One question per page; you can go back and change your answers until you check them.</p>" +
      '<ul class="mk-sl mkp-parts">' + rows.join("") + "</ul>" +
      '<div class="mkp-prog"><i style="width:' + Math.round((100 * done) / P.length) + '%"></i></div><p class="small muted">' + done + " of " + P.length + " answered</p>" +
      '<div class="row">' + (done && done < P.length ? '<button class="btn primary" data-act="mp-go" data-p="' + Math.min(at, P.length - 1) + '">Continue · question ' + (Math.min(at, P.length - 1) + 1) + " ›</button>" : "") +
      (done < P.length ? '<button class="btn' + (done ? "" : " primary") + '" data-act="mp-go" data-p="' + (done ? P.findIndex((x) => !mkDone(L, x)) : 0) + '">' + (done ? "First unanswered" : "Start the mock test ›") + "</button>" : '<button class="btn primary" data-act="mp-go" data-p="' + P.length + '">See your results and Profe\'s review</button>') +
      (done ? '<button class="btn" data-act="mp-reset">Start again</button>' : "") + "</div></section>"; }
  function mpPage(L, P, pg) { const x = P[pg], last = pg === P.length - 1; let body = "";
    if (x.t === "k") { const q = L.mock[x.qi], a = mkKA(L.id)[x.qi];
      body = '<article class="mk-card mkp-k"><p class="mk-like">🧩 Grammar and vocabulary</p><p class="mq mkp-qt" lang="es">' + blanks(q[0]) + '</p><div class="mk-opts">' + q[1].map((o, j) => '<button class="opt mk-opt' + (a != null ? (j === q[2] ? " right" : j === a ? " wrong" : "") : "") + '" data-act="mp-k" data-q="' + x.qi + '" data-o="' + j + '"' + (a != null ? " disabled" : "") + ">" + esc(o) + "</button>").join("") + "</div>" +
        (a != null ? '<p class="mkp-fb ' + (a === q[2] ? "ok" : "no") + '">' + (a === q[2] ? "✓ Correct" : "✗ The answer is <b>" + esc(q[1][q[2]]) + "</b>") + "</p>" : "") + "</article>"; }
    else body = mkCard(L, x.i, MOCK_SK[L.id][x.i], x.t === "q" ? x.qi : undefined);
    return '<div class="mkp"><div class="mkp-top"><button class="mkp-x" data-act="mp-go" data-p="-1" aria-label="Mock test overview">✕</button><div class="mkp-tl"><b>' + esc(mkSec(L, x)) + '</b><span>' + (mkDone(L, x) ? '<i class="mkp-ok" aria-label="answered">✓</i> ' : "") + (pg + 1) + " / " + P.length + '</span></div><div class="mkp-prog"><i style="width:' + Math.round((100 * (pg + 1)) / P.length) + '%"></i></div></div>' +
      body + '</div><nav class="mkp-nav" aria-label="Mock test pages"><button class="btn" data-act="mp-go" data-p="' + (pg - 1) + '"' + (pg ? "" : " disabled") + '>‹ Back</button><button class="btn primary" data-act="mp-go" data-p="' + (pg + 1) + '">' + (last ? "See results ›" : "Next ›") + "</button></nav>"; }
  /* ---- the results page and Profe's review ---- */
  function mkStats(L) { const items = MOCK_SK[L.id] || [], ka = mkKA(L.id), K = { n: 0, ok: 0, of: L.mock.length, miss: [] };
    L.mock.forEach((q, qi) => { if (ka[qi] == null) return; K.n++; if (ka[qi] === q[2]) K.ok++; else K.miss.push(q); });
    const sk = { read: { n: 0, ok: 0, of: 0 }, listen: { n: 0, ok: 0, of: 0 }, write: { R: [], of: 0 }, speak: { R: [], of: 0 } };
    items.forEach((it, i) => { const st = MK.st[i] || {}, s = sk[it.k]; if (it.q) { s.of += it.q.length; it.q.forEach((q, qi) => { const a = (st.a || {})[qi]; if (a == null) return; s.n++; if (a === q[2]) s.ok++; }); } else { s.of++; if (st.R) s.R.push(st.R); } });
    return { K, sk }; }
  /* v352 (S24: «Profe's response is all over — it needs to be succinct and insightful; he doesn't finish saying the main points»):
     a short review — one verdict line, one «Strong» line, at most two concrete «Next» points, one tip — and his own sequencer
     that says every line (speakMixed drops the rest of a chain when anything interrupts it). */
  const MK_TIP = { k: "Redo the Check yourself drills of the units you slipped on.", read: "Read the questions first, then find the words in the text that answer them.",
    listen: "Read the options before you press play, and listen for synonyms, not the same words.", write: "Cover every point of the task, then check verb endings and accents.",
    speak: "Answer in full sentences and link them with porque, además, por ejemplo." };
  const MK_NM = { k: "Knowledge", read: "Reading", listen: "Listening", write: "Writing", speak: "Speaking" };
  const mkPlain = (t) => String(t || "").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1").replace(/\s+/g, " ").trim();
  const mkFirst = (t) => { t = mkPlain(t); const m = t.match(/^.*?[.!?](\s|$)/); return (m ? m[0] : t).trim(); };
  function mkReview(L) { const { K, sk } = mkStats(L), C = window.__WCRIT || [], secs = [];
    if (K.n) secs.push({ k: "k", r: K.ok / K.n, sc: K.ok + "/" + K.n });
    ["read", "listen"].forEach((k) => { const s = sk[k]; if (s.n) secs.push({ k, r: s.ok / s.n, sc: s.ok + "/" + s.n }); });
    ["write", "speak"].forEach((k) => { const s = sk[k]; if (s.R.length) { const avg = s.R.reduce((a, R) => a + R.score, 0) / s.R.length; secs.push({ k, r: avg / 25, sc: Math.round(avg) + "/25", R: s.R }); } });
    const todo = Object.keys(MK_NM).filter((k) => !secs.some((x) => x.k === k) && (k === "k" ? L.mock.length : sk[k].of));
    const crit = {}; secs.filter((x) => x.R).forEach((x) => x.R.forEach((R) => C.forEach(([c]) => { (crit[c] = crit[c] || []).push(R.G.sc[c]); })));
    const cAvg = Object.entries(crit).map(([c, v]) => [c, v.reduce((a, b) => a + b, 0) / v.length]).sort((a, b) => b[1] - a[1]), cName = (c) => ((C.find((x) => x[0] === c) || [])[1] || c).toLowerCase();
    /* Strong: what scored 80 %+ (and the best writing/speaking criterion), in one line */
    const strong = secs.filter((x) => x.r >= 0.8).sort((a, b) => b.r - a.r).slice(0, 3).map((x) => MK_NM[x.k] + " " + x.sc);
    if (cAvg.length && cAvg[0][1] >= 2.5 && strong.length < 4) strong.push(cName(cAvg[0][0]).replace(/^./, (c) => c.toUpperCase()) + " " + (Math.round(cAvg[0][1] * 10) / 10) + "/3");
    /* Next: the weakest parts, each with ONE concrete action from the learner's own answers */
    const next = [], tipK = [];
    const act = (x) => { if (x.k === "k" && K.miss.length) { const q = K.miss[0]; return "review “" + String(q[0]).replace(/_+/g, "…").replace(/\s*[.!?]+$/, "").replace(/…\s*\./g, "…").slice(0, 50) + "” → " + q[1][q[2]]; }
      if (x.R) { const low = x.R.slice().sort((a, b) => a.score - b.score)[0], fx = low && low.G.items[0]; if (fx) return "fix “" + fx.from + "” → “" + fx.to + "”" + (fx.why ? " (" + mkPlain(fx.why).toLowerCase() + ")" : "");
        const ms = low && low.G.tips[0] && mkPlain(low.G.tips[0]).match(/Missing: (.*?)\.?$/); if (ms) return "add what was missing — " + ms[1].replace(/\s*\([^)]*\)/g, "").replace(/;\s*/g, ", ");
        if (low && low.G.tips[0]) return mkFirst(low.G.tips[0]).replace(/\.$/, "").replace(/^./, (c) => c.toLowerCase()); if (cAvg.length) return "raise your " + cName(cAvg[cAvg.length - 1][0]); }
      return MK_TIP[x.k].replace(/\.$/, "").replace(/^./, (c) => c.toLowerCase()); };
    secs.filter((x) => x.r < 0.8).sort((a, b) => a.r - b.r).slice(0, 2).forEach((x) => { next.push(MK_NM[x.k] + " " + x.sc + ": " + act(x) + "."); tipK.push(x.k); });
    if (!next.length) { const w = secs.filter((x) => x.r < 1).sort((a, b) => a.r - b.r)[0]; if (w) { next.push(MK_NM[w.k] + " " + w.sc + ": " + act(w) + "."); tipK.push(w.k); } }
    if (todo.length && next.length < 2) next.push("Still to do: " + todo.map((k) => MK_NM[k].toLowerCase()).join(", ") + ".");
    const tip = tipK.length ? MK_TIP[tipK[0]] : todo.length ? MK_TIP[todo[0]] : "Try a full model exam with the real timing next.";
    const all = secs.length ? secs.reduce((a, x) => a + x.r, 0) / secs.length : 0;
    let verdict;
    if (todo.length) verdict = "Finish every part to get a verdict.";
    else if (/^(a1|a2|b1|b2)$/.test(L.id)) { const g = (k1, k2) => Math.round((sk[k1].n ? (25 * sk[k1].ok) / sk[k1].n : 0) + (secs.find((x) => x.k === k2) || { r: 0 }).r * 25), g1 = g("read", "write"), g2 = g("listen", "speak");
      verdict = g1 >= 30 && g2 >= 30 ? "Pass level in both groups: " + g1 + "/50 and " + g2 + "/50." : (g1 < 30 ? "Reading + writing " + g1 + "/50" : "Listening + speaking " + g2 + "/50") + " is below the 30 needed to pass."; }
    else verdict = "Overall " + Math.round(all * 100) + " % — the pass level is 60 %.";
    const mood = !secs.length ? ["¡Vamos!", "Let's get started"] : all >= 0.85 ? ["¡Excelente trabajo!", "Excellent work"] : all >= 0.65 ? ["¡Muy bien!", "Very good"] : all >= 0.45 ? ["¡Buen trabajo!", "Good work"] : ["¡Ánimo!", "Keep going"];
    return { strong, next, tip, verdict, mood, all, secs, todo }; }
  function mpEnd(L, P) { const V = mkReview(L), face = window.__pvFace ? window.__pvFace("mk" + Date.now().toString(36)) : ""; MP.rev = V;
    const row = (ic, lab, body) => '<div class="mkp-r"><span class="mkp-ri" aria-hidden="true">' + ic + '</span><div><b>' + lab + "</b>" + body + "</div></div>";
    return '<section class="block mkp-end"><div class="shead"><h2>Your mock result</h2></div><div class="mk-sum">' + mkSum(L).replace(/^<h3>[^<]*<\/h3>/, "") + "</div>" +
      '<div class="mkp-rev"><div class="mkp-rh"><span class="mkp-face" aria-hidden="true">' + face + '</span><div><p class="mkp-es" lang="es">' + esc(V.mood[0]) + '</p><p class="mkp-v">' + esc(V.verdict) + "</p></div></div>" +
      (V.strong.length ? row("✅", "Strong", "<span>" + esc(V.strong.join(" · ")) + "</span>") : "") +
      (V.next.length ? row("🎯", "Next", "<ul>" + V.next.map((t) => "<li>" + esc(t) + "</li>").join("") + "</ul>") : "") +
      row("💡", "Tip", "<span>" + esc(V.tip) + "</span>") +
      '<div class="row mkp-btns"><button class="btn small" data-act="mp-say">🔊 Hear ' + esc(mkPN()) + "</button>" + (typeof resolveTB === "function" && resolveTB() ? '<button class="btn small" data-act="mp-ai">Detailed notes</button>' : "") + "</div>" + (MP.ai ? '<div class="mkp-ai">' + MP.ai + "</div>" : "") + "</div>" +
      '<div class="row"><button class="btn" data-act="mp-go" data-p="0">Review my answers</button><button class="btn" data-act="mp-reset">Try again</button><a class="btn" href="#' + L.id + '-examenes">Full model exams</a></div></section>'; }
  /* his own sequencer: every line, one after another; another line or leaving the page stops it (MP.sg) */
  function mkSay(lines) { const g = ++MP.sg; try { speechSynthesis.cancel(); } catch (e) {} let k = 0; MP.spoke = [];
    const next = () => { if (g !== MP.sg || k >= lines.length) return; const [t, es] = lines[k++]; let moved = false; const go = () => { if (moved) return; moved = true; setTimeout(next, 180); };
      let u; try { u = utter(t, es ? "es" : "en", es ? 0.92 : 1); } catch (e) { return go(); } MP.spoke.push(t); u.onend = go; u.onerror = go; setTimeout(go, 2500 + t.length * 110); try { speechSynthesis.speak(u); } catch (e) { go(); } };
    next(); }
  function mpSpeak(L, force) { const V = MP.rev; if (!V) return; const key = L.id + ":" + Math.round(V.all * 100) + ":" + V.secs.length; if (!force && MP.said === key) return; MP.said = key;
    const lines = [[V.mood[0], true], [V.verdict, false]]; if (V.strong.length) lines.push(["Strong: " + V.strong.join(", ") + ".", false]); V.next.forEach((t) => lines.push(["Next: " + t, false])); lines.push(["Tip: " + V.tip, false]);
    let lead = 250; try { lead = force ? 0 : fxSound("pop") ? 750 : 250; } catch (e) {} setTimeout(() => { if (MP.pg >= mkPages(L).length && MP.lv === L.id) mkSay(lines); }, lead); }
  async function mpAI(L) { const V = MP.rev; if (!V) return; MP.ai = '<p class="muted">' + esc(mkPN()) + " is reading your answers…</p>"; mpRender(L);
    const items = MOCK_SK[L.id] || [], txt = items.map((it, i) => { const st = MK.st[i] || {}; return st.txt ? it.like + ": " + st.txt.slice(0, 600) : ""; }).filter(Boolean).join("\n");
    const sys = "You are a DELE " + L.name + " examiner. Read the candidate's own writing/speaking and reply with ONE line of JSON only, in English: {\"good\":\"one specific strength, quoting the candidate's exact Spanish\",\"fix\":[{\"from\":\"exact words the candidate wrote\",\"to\":\"corrected Spanish\",\"why\":\"under 8 words\"}],\"tip\":\"one practical tip, under 18 words\"}. At most 2 fixes. Quote only words that really appear in the candidate's text; never praise a word that is not correct Spanish. No markdown.";
    const user = "Results: " + V.secs.map((x) => MK_NM[x.k] + " " + x.sc).join("; ") + ".\nCandidate's writing/speaking:\n" + (txt || "(none)");
    let out = ""; try { out = await Promise.race([aiText(sys, user), new Promise((r) => setTimeout(() => r(""), 30000))]); } catch (e) { out = ""; }
    let j = null; try { j = JSON.parse((String(out).match(/\{[\s\S]*\}/) || [])[0]); } catch (e) {}
    const fx = j && Array.isArray(j.fix) ? j.fix.filter((f) => f && f.from && f.to && txt.toLowerCase().includes(String(f.from).toLowerCase())).slice(0, 2) : [];
    MP.ai = j ? '<p class="mkp-aih">' + esc(mkPN()) + "'s notes on your answers</p>" + (j.good ? "<p>✓ " + esc(mkPlain(j.good)) + "</p>" : "") + (fx.length ? "<ul>" + fx.map((f) => '<li><s lang="es">' + esc(f.from) + '</s> → <b lang="es">' + esc(f.to) + "</b>" + (f.why ? ' <span class="muted">' + esc(mkPlain(f.why)) + "</span>" : "") + "</li>").join("") + "</ul>" : "") + (j.tip ? '<p class="muted">💡 ' + esc(mkPlain(j.tip)) + "</p>" : "")
      : '<p class="muted">' + esc(mkPN()) + " didn’t answer this time. Try again later.</p>"; if (MP.lv === L.id) mpRender(L); }
  window.__mkSpoke = () => MP.spoke || [];
  document.addEventListener("click", (e) => { const t = e.target.closest && e.target.closest('[data-act^="mp-"]'); if (!t || !MP.lv) return; const L = LV[MP.lv]; if (!L) return; const a = t.dataset.act;
    if (a === "mp-go") mpGo(L, +t.dataset.p);
    else if (a === "mp-k") { const qi = +t.dataset.q, ka = mkKA(L.id); if (ka[qi] != null) return; ka[qi] = +t.dataset.o; const q = L.mock[qi], ok = ka[qi] === q[2]; try { sfx(ok); } catch (x) {}
      const P = Object.keys(ka).length; if (P === L.mock.length) { const sc = L.mock.filter((q2, j) => ka[j] === q2[2]).length; S.m[L.id] = Math.max(S.m[L.id] || 0, sc); }
      try { save(); } catch (x) {} mpRender(L); }
    else if (a === "mp-reset") { S.mka = S.mka || {}; S.mka[L.id] = {}; S.mk = S.mk || {}; S.mk[L.id] = {}; (S.mkp || {})[L.id] = 0; MK.lv = null; MK.st = {}; MP.ai = ""; MP.said = 0; try { save(); } catch (x) {} mkInit(L); mpGo(L, 0); }
    else if (a === "mp-say") mpSpeak(L, true);
    else if (a === "mp-ai") mpAI(L); });
  addEventListener("hashchange", () => { if (!/-mock$/.test(location.hash)) { if (MP.lv) { MP.sg++; try { speechSynthesis.cancel(); } catch (e) {} } document.body.classList.remove("mkp-on"); MP.lv = null; MP.lvSeen = null; } });
  /* typing: keep the answer box in view just above the keyboard, under the sticky question bar (like the quick drills) */
  (function () { const vv = window.visualViewport; if (!vv) return; let tm = null;
    const fit = () => { const f = document.activeElement; if (!f || !document.body.classList.contains("mkp-on") || !/^(TEXTAREA|INPUT)$/.test(f.tagName)) return; const top = document.querySelector(".mkp-top"), hb = top ? top.getBoundingClientRect().bottom : 0, r = f.getBoundingClientRect();
      const lo = scrollY + r.bottom - vv.height + 12, hi = scrollY + r.top - hb - 8; let y = Math.min(Math.max(lo, scrollY - 9999), hi); if (Math.abs(y - scrollY) > 4) scrollTo(0, Math.max(0, y)); };
    vv.addEventListener("resize", () => { clearTimeout(tm); tm = setTimeout(fit, 120); }); document.addEventListener("focusin", () => { clearTimeout(tm); tm = setTimeout(fit, 350); }); })();
  /* v351: how much of a level's mock test is done, from the saved answers (any level, not only the open one) */
  function mkProg(lv) { const L = LV[lv]; if (!L) return { n: 0, of: 0, all: false }; const ka = (S.mka || {})[lv] || {}, sv = (S.mk || {})[lv] || {}, items = (typeof MOCK_SK !== "undefined" && MOCK_SK[lv]) || [];
    let n = Object.keys(ka).length, of = (L.mock || []).length; items.forEach((it, i) => { const v = sv[i] || {}; if (it.q) { of += it.q.length; n += Object.keys(v.a || {}).length; } else { of++; if (v.s != null) n++; } });
    return { n, of, all: of > 0 && n >= of }; }
  window.__mkProg = mkProg;
  window.__mp = { go: (pg) => { const L = LV[MP.lv]; if (L) mpGo(L, pg); }, st: () => ({ lv: MP.lv, pg: MP.pg, cur: MP.cur, n: MP.lv ? mkPages(LV[MP.lv]).length : 0 }), pages: (lv) => mkPages(LV[lv]), review: (lv) => mkReview(LV[lv]) };
  /* ==/MOCKSK== */
