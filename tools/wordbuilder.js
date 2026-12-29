  /* ==WORDBUILDER== Library › Word Builder (#wordbuilder, #wordbuilder/<list>) and Profe › Word Builder (v336).
     Lists come from WB_DATA (tools/wordbuilder_data.js). Every word is a card of the flashcard deck «wordbuild» (VPRO), so the Library
     list, Flashcards (#repaso-wordbuild) and Profe's practice share ONE review state: SRD.c["wordbuild|" + ckey(word)], graded by the
     same schedule() as flashcards (first try = Good, second = Hard, third / shown = Again).
     Profe's session (PR.kind "wb"): choose (the open list, any list, or a mix of studied words) → for each word: Introduce (the
     pattern with two examples, once per list) → Build (predict the word; spoken or typed) → Support (what's wrong + a clue, then the
     answer with its explanation) → Use (a short sentence with the word) → Recall (missed words come back after three others).
     Source of truth: tools/wordbuilder.js + tools/wordbuilder.css + tools/wordbuilder_data.js, embedded by
     python3 tools/patch_wordbuilder.py index.html. */
  const WB_GROUPS = [["en", "English → Spanish patterns", "Words you already know in English, and the ending or prefix that turns them into Spanish."], ["es", "Spanish word families", "One Spanish word, many relatives: smaller, bigger, the opposite, the person and the place."]];
  const wbPlain = (s) => String(s || "").replace(/[\[\]]/g, "");
  const wbMark = (s) => esc(String(s || "")).replace(/\[(.*?)\]/g, "<mark>$1</mark>");
  const WB = WB_DATA.map((L) => {
    const items = L.e.split("\n").map((ln) => ln.trim()).filter(Boolean).map((ln, i) => {
      const p = ln.split(" | ").map((x) => x.trim()); let src = p[0], sg = ""; const m = src.match(/^(.*?)\s*\(([^)]*)\)$/); if (m) { src = m[1]; sg = m[2]; }
      const w = wbPlain(p[1]);
      return { i, w, wm: p[1], src: wbPlain(src), srcm: src, sg, en: p[2] || "", ex: [p[3] || "", p[4] || ""], n: p[5] || "", k: "wordbuild|" + ckey(w) };
    });
    const o = Object.assign({}, L, { items }); items.forEach((it) => (it.L = o)); return o;
  });
  const WB_ALL = WB.reduce((a, L) => a.concat(L.items), []);
  const wbList0 = (id) => WB.find((L) => L.id === id);
  const wbN = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[¿?¡!.,;:«»"“”()…]/g, " ").replace(/\s+/g, " ").trim();
  const wbFem = (it) => (it.L.adj && /o$/.test(it.w) && !/\s/.test(it.w) ? it.w.slice(0, -1) + "a" : "");
  const wbShow = (it) => it.w + (wbFem(it) ? " / " + wbFem(it) : "");
  try { VPRO.push({ id: "wordbuild", t: "Formación de palabras", en: "Word Builder · " + new Set(WB_ALL.map((it) => it.k)).size + " words", themes: WB.map((L) => ({ t: L.t, en: L.t, w: L.items.map((it) => [it.w, it.en]) })) }); } catch (e) {}
  // ---------- review state: the flashcard deck's cards ----------
  function wbSt(it) {
    const c = SRD.c[it.k]; if (!c) return "new";
    if (c.s === 1 || c.s === 3) return c.due <= Date.now() ? "due" : "learning";
    if (c.d <= today()) return "due"; return c.i >= 21 ? "learned" : "review";
  }
  const WB_STN = { new: "New", learning: "Learning", review: "Reviewing", learned: "Learned", due: "Due" };
  function wbCounts(items) { const u = new Map(); items.forEach((it) => u.set(it.k, it)); const L = [...u.values()]; const st = L.map(wbSt); return { n: L.length, started: st.filter((s) => s !== "new").length, learned: st.filter((s) => s === "learned").length, due: st.filter((s) => s === "due").length }; }
  function wbGrade(it, ease) {
    try { schedule({ id: it.k, deck: "wordbuild" }, ease); } catch (e) {}
    try { window.__tm && window.__tm("dk:wordbuild:" + it.L.t, ease >= 2, "profe", it.w); } catch (e) {}
  }
  // ---------- answers: which forms count ----------
  function wbForms(it) {
    const b = wbN(it.w).replace(/^(el|la|los|las|un|una) /, ""), out = new Set([b]);
    if (/\s/.test(b)) return out;
    if (/o$/.test(b)) ["a", "os", "as"].forEach((x) => out.add(b.slice(0, -1) + x));
    else if (/[aei]$/.test(b)) out.add(b + "s");
    else if (/z$/.test(b)) out.add(b.slice(0, -1) + "ces");
    else if (/se$/.test(b)) out.add(b.slice(0, -2));
    else out.add(b + "es");
    if (/(cion|sion)$/.test(b)) out.add(b + "es");
    return out;
  }
  const wbHas = (said, forms) => { const s = " " + wbN(said).replace(/^(es|son|seria|creo que|pues|eh|mmm|um) /, "") + " "; for (const f of forms) if (f && s.includes(" " + f + " ")) return f; return ""; };
  // the word inside a sentence: its forms, or (verbs) any form that keeps the stem — reconstruyeron, deshice
  function wbUsed(said, it) {
    if (wbHas(said, wbForms(it))) return true;
    const b = wbN(it.w).replace(/se$/, ""); if (/\s/.test(b) || !/(ar|er|ir)$/.test(b)) return false;
    const toks = wbN(said).split(" "), stem = b.slice(0, Math.max(4, b.length - 4)); if (toks.some((t) => t.startsWith(stem))) return true;
    // stem-changing verbs: calentar → calienta, recordar → recuerdo, pedir → pido
    const root = b.slice(0, -2), alts = [root.replace(/e([^aeiou]*)$/, "ie$1"), root.replace(/o([^aeiou]*)$/, "ue$1"), root.replace(/e([^aeiou]*)$/, "i$1")].filter((x) => x !== root);
    return alts.some((v) => toks.some((t) => t.startsWith(v.slice(0, Math.max(4, v.length - 1)))));
  }
  // false friends: the learner gives the English meaning
  const WB_STOP = new Set(["to", "a", "an", "the", "of", "be", "having", "being", "spain", "do"]);
  function wbMeans(said, it) {
    const s = " " + wbN(said) + " ", alts = it.en.replace(/\([^)]*\)/g, "").split(/[,;]/).map((x) => wbN(x)).filter(Boolean);
    return alts.some((a) => { if (s.includes(" " + a + " ")) return true; const core = a.split(" ").filter((t) => !WB_STOP.has(t) && t.length >= 3); return core.length && core.every((t) => s.includes(" " + t + " ") || s.includes(" " + t.replace(/-/g, " ") + " ")); });
  }
  // ---------- Profe's session ----------
  const WB_MAX = 8;
  function wbPool(src) {
    if (src.mode === "list") { const L = wbList0(src.id); return L ? L.items.slice() : []; }
    const now = today(), seen = WB_ALL.filter((it, i, a) => SRD.c[it.k] && a.findIndex((x) => x.k === it.k) === i);
    const due = (it) => { const c = SRD.c[it.k]; return (c.s === 1 || c.s === 3) ? c.due <= Date.now() : c.d <= now; };
    return seen.sort((a, b) => (due(b) - due(a)) || ((SRD.c[b.k].D || 5) - (SRD.c[a.k].D || 5)) || ((SRD.c[b.k].l || 0) - (SRD.c[a.k].l || 0)));
  }
  function startWb(src) {
    try { stopListening(); } catch (e) {} tCur = null;
    PR = { kind: "wb", step: src ? "build" : "choose", src: src || null, pool: [], asked: new Set(), it: null, tries: 0, fb: null, over: false, done: 0, first: 0, max: 0, relearn: [], intro: new Set(), streak: 0, hist: [], end: false, autoMic: true };
    try { ensureSession("Word Builder", "Word Builder"); } catch (e) {} tView = "practice";
    if (!src) { tRender(); return; }
    wbBegin(src);
  }
  function wbBegin(src) {
    PR.src = src; PR.pool = wbPool(src); PR.max = Math.min(WB_MAX, PR.pool.length); PR.step = "build"; PR.end = false; PR.asked = new Set(); PR.done = 0; PR.first = 0; PR.relearn = []; PR.intro = new Set(); PR.streak = 0; PR.hist = [];
    if (src.mode === "list") { S.wbLast = src.id; try { save(); } catch (e) {} }
    if (!PR.max) { PR.end = true; tRender(); return; }
    wbNext(true);
  }
  function wbPick() {
    PR.relearn.forEach((x) => x.n--);
    const r = PR.relearn.find((x) => x.n <= 0 && x.it !== PR.it); if (r) { PR.relearn = PR.relearn.filter((x) => x !== r); r.it.again = true; return r.it; }
    if (PR.asked.size < PR.max) {
      let c = PR.pool.filter((it) => !PR.asked.has(it.k));
      if (PR.src.mode === "list") c.sort((a, b) => ((wbSt(a) === "learned") - (wbSt(b) === "learned")) || (a.i - b.i)); // easy → hard, learned words last
      const it = PR.streak >= 2 && c.length > 1 ? c[1] : c[0]; // two right first time in a row: step up to a harder word
      if (it) { PR.asked.add(it.k); it.again = false; return it; }
    }
    if (PR.relearn.length) { const r2 = PR.relearn.sort((a, b) => a.n - b.n)[0]; PR.relearn = PR.relearn.filter((x) => x !== r2); r2.it.again = true; return r2.it; }
    return null;
  }
  function wbNext(first) {
    if (!PR || PR.kind !== "wb") return; try { stopListening(); } catch (e) {}
    const it = wbPick();
    if (!it) { PR.end = true; PR.it = null; tRender(); wbSayEnd(); return; }
    PR.it = it; PR.step = "build"; PR.tries = 0; PR.utries = 0; PR.fb = null; PR.ufb = null; PR.over = false;
    PR.showIntro = !PR.intro.has(it.L.id) && !it.again; if (PR.showIntro) PR.intro.add(it.L.id);
    tRender(); wbAsk();
  }
  // two examples from the same list, not the word being asked (nor its family)
  const wbEgs = (it) => it.L.items.filter((x) => x.k !== it.k && x.src !== it.src).slice(0, 2);
  const wbEn = (s) => String(s).replace(/\s*\([^)]*\)/g, "").split(/[;]/)[0].trim();
  function wbAsk() {
    const it = PR.it, L = it.L, P = [];
    if (PR.showIntro) {
      if (L.mode === "ff") { const e = L.items.find((x) => x.k !== it.k) || it; P.push(["Careful: these Spanish words look like English ones.", false], ["«" + e.w + "»", true], ["means «" + wbEn(e.en) + "».", false]); }
      else wbEgs(it).forEach((e) => { if (L.g === "en") P.push([cap(e.src) + " becomes", false], [wbShow(e).split(" / ")[0] + ".", true]); else P.push([cap(e.src) + ",", true], [e.w + ".", true]); });
    } else if (it.again) P.push(["Let's try this one again.", false]);
    if (L.mode === "ff") P.push(["What does", false], [it.w, true], ["mean in English?", false]);
    else if (L.g === "en") P.push(["How would you say «" + it.src + "»?", false]);
    else P.push([cap(it.src) + ":", true], [wbEn(it.en) + "?", false]);
    wbSay(P, true);
  }
  const cap = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);
  function wbSay(parts, thenListen, done, beats) { /* v455: beats = the same words as lines of the card, lit as they are said */
    try { (beats ? (f) => psSay(beats, f) : (f) => speakMixed(parts, f))(() => { if (done) done(); if (thenListen && PR && PR.kind === "wb" && PR.autoMic && CAN_MIC && !PR.over && !PR.end) listen(prAnswer); }); } catch (e) { if (done) done(); }
  }
  const WB_SHOW = /^(no s[eé]|no lo s[eé]|ni idea|show( me)?( the)? answer|i don'?t know|dime( la respuesta)?|me rindo|give up|reveal)(?![\p{L}])/iu, WB_NEXT = /^(siguiente|next|otra|vale|ok|sigue|continue)(?![\p{L}])/iu, WB_END = /^(termina(r)?|terminamos|basta|stop|end( the)? (practice|session)|i'?m done|that'?s all)$/i, WB_SKIP = /^(skip|salta|pasa|paso)$/i;
  function wbAnswer(said) {
    if (!PR || PR.kind !== "wb") return; const s = String(said || "").trim(); if (!s) return;
    if (WB_END.test(s)) return wbEndNow();
    if (PR.step === "choose" || PR.end) return;
    if (PR.over) { if (WB_NEXT.test(s)) wbNext(); return; }
    try { logMsg("u", s); } catch (e) {}
    if (PR.step === "use") return wbUse(s);
    if (WB_SHOW.test(s)) return wbFinish(false, true);
    const it = PR.it, typed = !!window.__prTyped; PR.tries++;
    const ok = it.L.mode === "ff" ? wbMeans(s, it) : !!wbHas(s, wbForms(it));
    if (ok) {
      // typed without the tilde: right, with the spelling pointed out
      let tilde = ""; if (typed && it.L.mode !== "ff" && /[áéíóú]/.test(it.w) && !/[áéíóú]/i.test(s)) tilde = "Watch the tilde: «" + it.w + "».";
      return wbFinish(true, false, tilde);
    }
    if (PR.tries >= 3) return wbFinish(false, false);
    const L = it.L, target = L.mode === "ff" ? wbEn(it.en) : it.w, lvl = PR.tries >= 2 ? 2 : 1;
    let why;
    if (L.mode === "ff") why = wbHas(s, new Set([wbN(it.src)])) ? "That's what it looks like in English, but it's a false friend." : "Not quite.";
    else if (wbHas(s, new Set([wbN(it.src)]))) why = "That's the starting word. Change it with the pattern: " + L.t + ".";
    else { const near = wbN(s).split(" ").some((t) => t.length >= 4 && wbN(it.w).startsWith(t.slice(0, 4))); why = near ? "Close! Check the ending: " + L.t + "." : "Not quite. Remember the pattern: " + L.t + "."; }
    const clue = "🧩 " + target.split(" ").map((w) => adGap(w, lvl)).join(" ");
    PR.fb = { ok: false, lines: [why, clue], left: 3 - PR.tries };
    try { logMsg("a", "¡Casi! " + why + " " + clue); } catch (e) {}
    PR.fb.lead = lvl >= 2 ? PS_ES.clue2 : PS_ES.retry; PR.fb.fix = why; PR.fb.fixEs = L.mode === "ff" ? (wbHas(s, new Set([wbN(it.src)])) ? "Se parece al inglés, pero es un falso amigo." : "Todavía no.") : wbHas(s, new Set([wbN(it.src)])) ? "Esa es la palabra de partida. Cámbiala como en los ejemplos." : /^Close/.test(why) ? "¡Muy cerca! Mira el final." : "Todavía no. Piensa en los ejemplos."; const T0 = psTeach(PR.fb);
    wbSay(null, true, null, [{ id: "v", t: "¡Casi!" }, ...(psOn() && /→/.test(why) ? [{ hold: 1, id: "x" }] : T0), { id: "t", t: PR.fb.lead, with: ["c"] }]); tRender();
  }
  function wbFinish(pass, gaveUp, tilde) {
    const it = PR.it, ease = pass ? (PR.tries <= 1 ? 3 : 2) : 1;
    wbGrade(it, ease);
    if (pass && PR.tries <= 1) { PR.first++; PR.streak++; } else PR.streak = 0;
    if (!pass || PR.tries > 1) { PR.relearn = PR.relearn.filter((x) => x.it.k !== it.k); PR.relearn.push({ it, n: 4 }); } // back after three other words
    PR.hist.push({ k: it.k, w: it.w, ok: pass, first: pass && PR.tries <= 1 });
    const [pes, pen] = tpick(pass ? (PR.tries > 1 ? TEACH.again : TEACH.first) : TEACH.reveal);
    PR.fb = { ok: pass, gaveUp, tilde, praise: [psEmo(pes), pen] };
    PR.step = "use"; PR.utries = 0; PR.ufb = null;
    try { logMsg("a", (pass ? "✓ " : "") + it.w + (it.n ? " — " + it.n : "")); } catch (e) {}
    tRender();
    const L = it.L, B = [{ id: "v", t: psEmo(pes) }];
    if (!pass || L.mode === "ff") B.push({ id: "a", t: it.w }); 
    B.push({ id: "u", t: wbUseLine(it), es: false }); wbSay(null, true, null, B); tRender();
  }
  const wbUseLine = (it) => "Now use «" + it.w + "»" + (wbFem(it) ? " or «" + wbFem(it) + "»" : "") + " " + it.L.use + "."; /* v455: said exactly as shown */
  function wbUse(s) {
    const it = PR.it; if (WB_SKIP.test(s)) return wbUseDone(false, true);
    PR.utries++;
    const words = wbN(s).split(" ").filter(Boolean).length, used = wbUsed(s, it);
    if (used && words >= 2) return wbUseDone(true, false, s);
    if (PR.utries >= 2) return wbUseDone(false, false, s);
    PR.ufb = { ok: false, line: used ? "Make it a short sentence, not just the word." : "I didn't hear «" + it.w + "» in your sentence." };
    wbSay(null, true, null, [{ id: "u2", t: PR.ufb.line, es: false }]); tRender();
  }
  // v337: a sentence that uses the word is said back («Dijiste: …»), then checked — by the AI brain when there is one, else by the
  // offline checker — and every correction and a more natural version are shown AND said, one by one.
  function wbUseDone(ok, skipped, said) {
    const it = PR.it; PR.over = true; PR.done++; PR.ufb = { ok, skipped, said, checking: ok };
    try { stopListening(); } catch (e) {}
    tRender();
    if (!ok) { wbSay(null, false, null, [{ id: "e", t: it.ex[0] }]); tRender(); return; }
    const g = PR.ugen = (PR.ugen || 0) + 1, sameItem = () => PR && PR.kind === "wb" && PR.ugen === g && PR.it === it;
    let spoke = false, res = null;
    const part2 = () => { if (!spoke || !res || !sameItem()) return; PR.ufb.checking = false; PR.ufb.res = res; const B = wbBeats(res); if (B.length) wbSay(null, false, null, B); tRender(); };
    wbCheck(said, it).then((r) => { res = r || { fixes: [], fixed: said, better: "", by: "none" }; part2(); });
    wbSay(null, false, () => { spoke = true; part2(); }, [{ id: "v", t: "¡Bien usado!" }, { id: "s", t: "Dijiste: " + said.replace(/[.!?]*$/, "") + "." }]); tRender();
  }
  // the learner's sentence, checked: { fixes: [{from, to, why}], fixed, better, ok, by: "ai" | "checker" }
  async function wbCheck(said, it) {
    let tb = null; try { tb = resolveTB(); } catch (e) {}
    const ask = window.__wbAI || (tb && typeof aiText === "function" ? aiText : null);
    if (ask) {
      const sys = "You are an expert, encouraging teacher of Spanish (" + (S.region === "es" ? "Spain" : "Latin America") + " norms). A learner whose first language is English said a short sentence to practise the word «" + it.w + "» (" + it.en + "). The sentence came from speech recognition: ignore missing punctuation, capital letters and accents. Correct grammar, word choice and meaning with the fewest changes. Reply with ONE line of JSON only: {\"ok\":true|false,\"fixed\":\"<the corrected sentence, or the same sentence if it is right>\",\"fixes\":[{\"from\":\"<the learner's words>\",\"to\":\"<the right words>\",\"why\":\"<the reason in simple English, at most 12 words>\"}],\"better\":\"<a more natural way a native speaker would say it, or empty>\"}. At most 3 fixes. Don't correct anything that is already right.";
      try { if (!window.__wbAI) aiText.cap = 220; const t = await Promise.race([ask(sys, "Learner: " + said), new Promise((r) => setTimeout(() => r(""), 20000))]); if (!window.__wbAI) aiText.cap = 0;
        const m = /\{[\s\S]*\}/.exec(t || ""); if (m) { const j = JSON.parse(m[0]); const fixes = (Array.isArray(j.fixes) ? j.fixes : []).filter((f) => f && f.from && f.to && wbN(f.from) !== wbN(f.to)).slice(0, 3).map((f) => ({ from: String(f.from), to: String(f.to), why: String(f.why || "") }));
          const fixed = String(j.fixed || said).trim(), better = String(j.better || "").trim();
          return { by: "ai", ok: !fixes.length && wbN(fixed) === wbN(said), fixes, fixed: fixes.length ? fixed : said, better: better && wbN(better) !== wbN(fixed) && wbN(better) !== wbN(said) ? better : "" }; } } catch (e) { try { aiText.cap = 0; } catch (x) {} }
    }
    let fx = []; try { fx = quickFixes(said) || []; } catch (e) {}
    let fixed = said; fx.forEach((f) => { fixed = fixed.replace(new RegExp("(^|[^\\p{L}])" + f.from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}])", "iu"), (m0, a) => a + f.to); });
    return { by: "checker", ok: !fx.length, fixes: fx.slice(0, 3).map((f) => ({ from: f.from, to: f.to, why: f.why || "" })), fixed, better: "" };
  }
  /* v455: the corrections as beats, one line of the card each: «Say X, not Y. why» → the sentence → more natural */
  function wbBeats(r) { const B = [], q = (t) => String(t).replace(/[.!?]*$/, "") + ".";
    if (r.fixes.length) { r.fixes.forEach((f, i) => B.push({ id: "f" + i, t: wbFixLine(f), es: false })); B.push({ id: "w", t: q(r.fixed) }); } else if (r.by === "ai") B.push({ id: "w0", t: "¡Perfecto! No hay errores." });
    if (r.better) B.push({ id: "b", t: "Más natural: " + q(r.better) }); return B; }
  const wbFixLine = (f) => "Say «" + f.to + "», not «" + f.from + "»." + (f.why ? " " + cap(f.why).replace(/[.]*$/, ".") : "");
  function wbCorrSpeech(r) {
    const P = [];
    if (r.fixes.length) {
      P.push([r.fixes.length === 1 ? "One thing to fix." : "Let's fix " + r.fixes.length + " things.", false]);
      r.fixes.forEach((f) => { P.push(["Say", false], [f.to, true], ["instead of", false], [f.from + ".", true]); if (f.why) P.push([f.why.replace(/[.]*$/, "."), false]); });
      P.push(["So the sentence is:", false], [r.fixed.replace(/[.!?]*$/, "") + ".", true]);
    } else if (r.by === "ai") P.push(["¡Perfecto! No hay errores.", true]);
    if (r.better) P.push(["Even more natural:", false], [r.better.replace(/[.!?]*$/, "") + ".", true]);
    return P;
  }
  function wbSayEnd() { const n = PR.hist.length; wbSay([["¡Buen trabajo!", true], [n ? "You practised " + new Set(PR.hist.map((h) => h.k)).size + " words." : "Nothing to practise here yet.", false]], false); }
  function wbEndNow() { if (!PR) return; try { stopListening(); } catch (e) {} PR.end = true; PR.it = null; tRender(); }
  // ---------- what Profe's panel shows ----------
  const wbArrow = (it) => '<span class="wbsrc">' + wbMark(it.srcm) + "</span> → <b lang=\"es\">" + wbMark(it.wm) + "</b>";
  function wbChooser() {
    const last = S.wbLast && wbList0(S.wbLast), mixN = WB_ALL.filter((it, i, a) => SRD.c[it.k] && a.findIndex((x) => x.k === it.k) === i).length;
    let h = '<div class="tscroll adwrap wbwrap"><div class="row adexit" style="justify-content:space-between;align-items:center"><button class="btn small" data-act="pr-exit">‹ All practice</button></div><h3>Word Builder</h3><p class="small muted">Choose what to practise. Profe explains each pattern with two examples, then asks you to build new words and use them.</p>';
    if (last) h += '<button class="wbpick main" data-act="wb-pick" data-l="' + last.id + '"><b>Continue: ' + esc(last.t) + "</b><small>The list you had open · " + last.items.length + " words</small></button>";
    h += '<button class="wbpick mix" data-act="wb-mix"' + (mixN ? "" : " disabled") + "><b>Mix of words I've studied</b><small>" + (mixN ? mixN + " words · the ones due for review first" : "Practise a list first, then mix them here") + "</small></button>";
    WB_GROUPS.forEach(([g, gt]) => { h += '<h4 class="wbgh">' + gt + "</h4>" + WB.filter((L) => L.g === g).map((L) => { const c = wbCounts(L.items); return '<button class="wbpick" data-act="wb-pick" data-l="' + L.id + '"><b>' + esc(L.t) + "</b><small>" + esc(L.ex[0]) + " → " + esc(L.ex[1]) + " · " + c.started + "/" + c.n + " started</small></button>"; }).join(""); });
    return h + "</div>";
  }
  function wbHTML() {
    if (PR.step === "choose") return wbChooser();
    let h = '<div class="tscroll adwrap wbwrap psw">' + psTop(Math.max(0, PR.asked.size - (PR.over || PR.end ? 0 : 1)), PR.max, Math.min(PR.asked.size, PR.max) + " of " + PR.max); /* v455 */
    if (PR.end) {
      const n = new Set(PR.hist.map((x) => x.k)).size, miss = [...new Set(PR.hist.filter((x) => !x.first).map((x) => x.w))];
      h += '<div class="prbox ok wbdone"><p><b>🎉 ' + (n ? "Session done!" : "Nothing to practise yet") + "</b></p>" + (n ? '<p class="small">' + n + " words · " + PR.first + " right first time." + (miss.length ? ' Review again soon: <span lang="es">' + miss.map(esc).join(", ") + "</span>." : "") + " Your Library list and Flashcards now show these words' review status.</p>" : '<p class="small">Practise a list first: open Word Builder in the Library, or choose a list here.</p>') +
        '<div class="row">' + (PR.src.mode === "list" ? '<button class="btn primary small" data-act="wb-pick" data-l="' + PR.src.id + '">Practise this list again</button>' : '<button class="btn primary small" data-act="wb-mix">Another mix</button>') + '<button class="btn small" data-act="wb-choose">Choose another list</button></div></div></div>';
      return h;
    }
    const it = PR.it, L = it.L, fb = PR.fb;
    h += '<div class="wbcard"><span class="wbtag">' + esc(L.t) + "</span>" + (it.again ? '<span class="synew">Again</span>' : "");
    if (PR.showIntro && PR.step === "build" && !PR.tries) {
      h += L.mode === "ff" ? '<p class="wbintro">These Spanish words look like English ones but mean something else.</p>'
        : '<div class="wbegs">' + wbEgs(it).map((e) => '<p>' + wbArrow(e) + " " + sayBtn(e.w) + "</p>").join("") + "</div>";
    }
    if (L.mode === "ff") h += '<p class="wbq">What does <b lang="es">' + esc(it.w) + "</b> " + sayBtn(it.w) + " mean in English?</p>";
    else if (L.g === "en") h += '<p class="wbq">How would you say <b>' + esc(it.src) + "</b> in Spanish?</p>";
    else h += '<p class="wbq"><b lang="es">' + esc(it.src) + "</b>" + (it.sg ? ' <small class="muted">(' + esc(it.sg) + ")</small>" : "") + ' → <b class="wbgap">?</b></p><p class="small muted">' + esc(it.en) + "</p>";
    if (PR.step === "use" || PR.over) {
      h += '<div class="wbans ' + (fb.ok ? "ok" : "bad") + '"><p>' + (fb.ok ? "✓ " : "") + (L.mode === "ff" ? '<b lang="es">' + esc(it.w) + "</b> = " + esc(it.en) : wbArrow(it) + " " + sayBtn(it.w) + (wbFem(it) ? ' <small class="muted">· ' + esc(wbFem(it)) + "</small>" : "") + (wbN(it.en) !== wbN(it.src) ? " <small>" + esc(it.en) + "</small>" : "")) + "</p>" +
        (fb.tilde ? '<p class="small">' + esc(fb.tilde) + "</p>" : "") + (it.n ? '<p class="small wbnote">' + esc(it.n) + "</p>" : !fb.ok ? '<p class="small wbnote">' + esc(L.how.split(". ")[0]) + ".</p>" : "") + "</div>";
    }
    h += "</div>";
    /* v455: one card for each moment, in the words Profe says */
    if (fb && !fb.ok && PR.step === "build") h += psFb({ ok: false, praise: ["¡Casi!", "Almost!"], left: fb.left, fix: fb.lines[0], fixEs: fb.fixEs, clue: fb.lines[1], lead: fb.lead });
    if (PR.step === "use" && !PR.over) h += psFb({ ok: fb.ok, show: !fb.ok, praise: fb.praise, html: psL("u", "", "", { html: esc(wbUseLine(it)).replace(/«([^»]+)»/g, '<b lang="es">$1</b>'), enl: 1, cls: "pstask" }) + (PR.ufb ? psL("u2", PR.ufb.line, "", { enl: 1, cls: "psfix" }) : "") });
    if (PR.over) { const u = PR.ufb, r = u.res; let x = "";
      if (u.ok) { x += psL("s", "Dijiste: " + u.said, "", { cls: "wbsaid" });
        if (u.checking) x += '<p class="small muted wbchk">Checking your sentence…</p>';
        else if (r && r.fixes.length) x += '<div class="wbfix">' + r.fixes.map((f, i) => psL("f" + i, wbFixLine(f), "", { enl: 1, cls: "psfix", html: "Say <b lang=\"es\">" + esc(f.to) + '</b>, not <s lang="es">' + esc(f.from) + "</s>." + (f.why ? " " + esc(cap(f.why).replace(/[.]*$/, ".")) : "") })).join("") + psL("w", r.fixed, "", { cls: "psans", after: " " + sayBtn(r.fixed) }) + "</div>";
        else if (r && r.by === "ai") x += psL("w0", "¡Perfecto! No hay errores.", "Perfect! No mistakes.");
        if (r && r.better) x += psL("b", "Más natural: " + r.better, "Even more natural", { cls: "psans", after: " " + sayBtn(r.better) });
        if (r && r.by === "checker") x += '<p class="small muted wbnoai">Checked by the offline checker, which catches only common slips. Turn on an AI brain in Profe › Settings for full corrections.</p>';
        x += '<details class="psmore"><summary>Another example</summary><p lang="es">' + esc(it.ex[0]) + " " + sayBtn(it.ex[0]) + '</p><p class="small muted">' + esc(it.ex[1]) + "</p></details>"; }
      else x += '<p class="psk">An example</p>' + psL("e", it.ex[0], it.ex[1], { after: " " + sayBtn(it.ex[0]) });
      h += psFb({ ok: u.ok, show: !u.ok, praise: u.ok ? ["¡Bien usado!", "Well used!"] : ["Por ejemplo:", "For example:"], html: x }).replace("psfb ", "psfb wbuse "); }
    h += "</div>";
    if (PR.over) return h + '<div class="prnextbar"><button class="btn primary prnext" data-act="pr-next">Next <span aria-hidden="true">›</span></button></div>';
    const btns = PR.step === "build" ? '<div class="row adbtns"><button class="btn small" data-act="wb-show">Show the answer</button></div>' : '<div class="row adbtns"><button class="btn small" data-act="wb-skip">Skip the sentence</button></div>';
    const ph = PR.step === "use" ? "a short sentence" : L.mode === "ff" ? "the meaning in English" : "the Spanish word";
    return h.replace(/<\/div>$/, btns + "</div>") + '<div class="t-live" id="t-live" hidden></div><form class="tform" id="pr-form">' + (CAN_MIC ? '<button class="micbtn" type="button" data-act="pr-mic" aria-label="Speak">' + MIC + "</button>" : "") + '<label class="sr" for="pr-input">Type your answer</label><input id="pr-input" autocomplete="off" autocapitalize="off" placeholder="' + (CAN_MIC ? "Say or type " : "Type ") + ph + '"><button class="btn primary" type="submit">OK</button></form>';
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest('[data-act^="wb-"]'); if (!b) return; const a = b.dataset.act;
    if (a === "wb-pick") { if (PR && PR.kind === "wb") wbBegin({ mode: "list", id: b.dataset.l }); else startWb({ mode: "list", id: b.dataset.l }); }
    else if (a === "wb-mix") { if (PR && PR.kind === "wb") wbBegin({ mode: "mix" }); else startWb({ mode: "mix" }); }
    else if (a === "wb-choose") { if (PR && PR.kind === "wb") { try { stopListening(); } catch (x) {} PR.step = "choose"; PR.end = false; tRender(); } }
    else if (a === "wb-show") { if (PR && PR.kind === "wb" && PR.step === "build" && !PR.over) wbFinish(false, true); }
    else if (a === "wb-skip") { if (PR && PR.kind === "wb" && PR.step === "use" && !PR.over) wbUseDone(false, true); }
    else if (a === "wb-prac") { const id = b.dataset.l; try { tOpen(); } catch (x) {} setTimeout(() => startWb(id ? { mode: "list", id } : null), 60); }
  });
  // ---------- the Library ----------
  function wbRing(c) { const pct = c.n ? Math.round(100 * c.started / c.n) : 0, R = 26, C = 2 * Math.PI * R; return '<svg class="syn-ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="' + R + '" class="bg"/><circle cx="32" cy="32" r="' + R + '" class="fg" stroke-dasharray="' + (C * pct / 100).toFixed(1) + " " + C.toFixed(1) + '"/><text x="32" y="37" text-anchor="middle">' + pct + "%</text></svg>"; }
  function wbHub() {
    const c = wbCounts(WB_ALL);
    app.innerHTML = '<div class="ui-page wb">' + uiTitle("Word Builder", "Patterns that turn the words you know into Spanish", "", "Formación de palabras") +
      '<div class="syn-hero">' + wbRing(c) + '<div class="syn-stats"><b>' + c.started + "</b> of " + c.n + " words started<br><b>" + c.learned + "</b> learned · <b>" + c.due + '</b> due now</div><div class="wb-heroact"><button class="btn primary syn-go" data-act="wb-prac">⚡ Practise with Profe</button><a class="btn small" href="#repaso-wordbuild">Flashcards</a></div></div>' +
      WB_GROUPS.map(([g, gt, gd]) => '<section class="wbg"><h2>' + gt + '</h2><p class="small muted">' + gd + '</p><div class="wbls">' + WB.filter((L) => L.g === g).map((L) => { const k = wbCounts(L.items);
        return '<a class="wbl" href="#wordbuilder/' + L.id + '"><span class="wbl-t">' + esc(L.t) + '</span><span class="wbl-ex" lang="es"><span>' + esc(L.ex[0]) + "</span> → <b>" + esc(L.ex[1]) + '</b></span><span class="wbl-m">' + k.n + " words" + (k.started ? " · " + k.started + " started" : "") + (k.due ? ' · <b class="wbdue">' + k.due + " due</b>" : "") + '</span><span class="wbl-bar"><i style="width:' + (k.n ? Math.round(100 * k.started / k.n) : 0) + '%"></i></span><i class="sychev" aria-hidden="true">›</i></a>'; }).join("") + "</div></section>").join("") + "</div>";
  }
  // v338 (S24: «too wordy, find more succinct, visually clear ways to illustrate the rule»): three worked examples with the change
  // highlighted, then 3–4 one-line points with a badge (✓ rule · ✎ spelling · el/la gender · ! watch out · ✕ never · ★ tip); the full
  // explanation stays one tap away under «More about this pattern».
  const WB_K = { r: ["✓", "Rule"], s: ["✎", "Spelling"], g: ["el/la", "Gender"], w: ["!", "Watch out"], x: ["✕", "Never"], t: ["★", "Tip"] };
  const wbPt = (t) => esc(t).replace(/\*([^*]+)\*/g, '<b lang="es">$1</b>');
  function wbRuleCard(L) {
    const eg = L.mode === "ff" ? L.items.slice(0, 3).map((it) => '<div class="wbx-r"><span class="wbsrc">' + esc(it.src) + '</span><span class="wbx-ar ne" aria-label="is not">≠</span><b lang="es">' + esc(it.w) + '</b><small>' + esc(wbEn(it.en)) + "</small></div>").join("")
      : L.items.filter((it, i, a) => a.findIndex((x) => x.src === it.src) === i).slice(0, 3).map((it) => '<div class="wbx-r"><span class="wbsrc">' + wbMark(it.srcm) + '</span><span class="wbx-ar" aria-hidden="true">→</span><b lang="es">' + wbMark(it.wm) + "</b></div>").join("");
    return '<div class="wbrule2"><div class="wbx">' + eg + '</div><ul class="wbpts">' + (L.pts || []).map((p) => { const [k, t] = p.split("|"), K = WB_K[k] || WB_K.r; return '<li class="k-' + k + '"><span class="wbk" title="' + K[1] + '" aria-label="' + K[1] + '">' + K[0] + "</span><span>" + wbPt(t) + "</span></li>"; }).join("") +
      '</ul><details class="wbmore"><summary>More about this pattern</summary><div class="wbrule"><p><b>How it works</b> ' + esc(L.how) + '</p><p><b>Watch out</b> ' + esc(L.lim) + '</p><p><b>Spelling</b> ' + esc(L.sp) + "</p></div></details></div>";
  }
  function wbView(id) {
    const L = wbList0(id); if (!L) { location.hash = "#wordbuilder"; return; }
    S.wbLast = id; try { save(); } catch (e) {}
    const c = wbCounts(L.items);
    let h = '<div class="ui-page wb wbv">' + uiTitle(esc(L.t), L.items.length + " words · " + c.started + " started" + (c.due ? " · " + c.due + " due" : ""), "", L.g === "en" ? "English → Spanish" : "Familias de palabras") +
      wbRuleCard(L) +
      '<div class="row wbacts"><button class="btn primary" data-act="wb-prac" data-l="' + L.id + '">⚡ Practise with Profe</button><button class="btn" data-act="wb-ra">🔊 Listen to the list</button><a class="btn small" href="#repaso-wordbuild">Flashcards</a></div><div class="wbitems">';
    L.items.forEach((it, i) => {
      const fam = i > 0 && L.items[i - 1].src === it.src && L.g === "es", st = wbSt(it);
      if (L.g === "es" && !fam && L.items[i + 1] && L.items[i + 1].src === it.src) h += '<p class="wbfam">Family: <b lang="es">' + esc(it.src) + "</b>" + (it.sg ? " (" + esc(it.sg) + ")" : "") + "</p>";
      h += '<div class="wbe' + (fam || (L.items[i + 1] && L.items[i + 1].src === it.src && L.g === "es") ? " infam" : "") + '" data-w="' + esc(it.w) + '"><div class="wbe-h">' + sayBtn(it.w) + '<b class="wbe-w" lang="es">' + esc(wbShow(it)) + '</b><span class="wbst st-' + st + '">' + WB_STN[st] + "</span></div>" +
        '<p class="wbe-en">' + esc(it.en) + "</p>" +
        (L.mode === "ff" ? '<p class="wbe-tr"><span class="wbe-k">Looks like</span> <span class="wbsrc">' + esc(it.src) + '</span> <span class="wbe-k">· but means</span> ' + esc(wbEn(it.en)) + "</p>"
          : '<p class="wbe-tr">' + wbArrow(it) + "</p>") +
        '<p class="wbe-ex"><span lang="es">' + esc(it.ex[0]) + "</span> " + sayBtn(it.ex[0], "the example") + '<br><i>' + esc(it.ex[1]) + "</i></p>" +
        (it.n ? '<p class="wbe-n">' + esc(it.n) + "</p>" : "") + "</div>";
    });
    app.innerHTML = h + "</div></div>";
  }
  // ---------- listen to the list: word, meaning, example; the card being read is lit and kept in view ----------
  const WBR = { on: 0, i: 0, paused: 0, gen: 0, rate: 1, L: null }, WBR_RATES = [0.75, 1, 1.25];
  window.__wbSeq = [];
  function wbRaSay(txt, lang, g, done) {
    if (g !== WBR.gen || !document.querySelector(".wbv")) return; window.__wbSeq.push(lang + ":" + txt);
    let fin = 0; const next = () => { if (fin) return; fin = 1; if (g === WBR.gen) setTimeout(() => g === WBR.gen && done(), (lang === "en" ? 350 : 450) / WBR.rate); };
    try { const u = utter(txt, lang, (lang === "es" ? 0.88 : 0.95) * WBR.rate); u.onend = next; u.onerror = next; speechSynthesis.speak(u); setTimeout(next, (1200 + txt.length * 140) / WBR.rate); } catch (x) { next(); }
  }
  function wbRaUI() {
    const on = !!WBR.on, b = document.querySelector('[data-act="wb-ra"]'); if (b) b.textContent = on ? "⏹ Stop" : "🔊 Listen to the list";
    document.body.classList.toggle("wb-on", on); let bar = document.getElementById("wb-player");
    if (on && !bar && document.querySelector(".wbv")) document.querySelector(".wbv").insertAdjacentHTML("beforeend", '<div class="player vd-player wb-player" id="wb-player" role="group" aria-label="List reader"><button class="pbtn" data-act="wb-ra-prev" aria-label="Previous word">' + PREV + '</button><button class="pbtn main" id="wb-ra-play" data-act="wb-ra-play" aria-label="Pause">' + PAUSE + '</button><button class="pbtn" data-act="wb-ra-next" aria-label="Next word">' + NEXT + '</button><span class="ppos" id="wb-ra-pos"></span><button class="pbtn vd-rate" data-act="wb-ra-rate" id="wb-ra-rate" aria-label="Speed">1×</button><button class="pbtn vd-x" data-act="wb-ra-x" aria-label="Stop">✕</button></div>');
    if (!on && bar) bar.remove(); if (!on) document.querySelectorAll(".wbe.on").forEach((r) => r.classList.remove("on")); wbRaBar();
  }
  function wbRaBar() { const L = WBR.L, n = L ? L.items.length : 0, b = document.getElementById("wb-ra-play"), pos = document.getElementById("wb-ra-pos"), r = document.getElementById("wb-ra-rate");
    if (b) { b.innerHTML = WBR.paused ? PLAY : PAUSE; b.setAttribute("aria-label", WBR.paused ? "Play" : "Pause"); } if (pos) pos.textContent = Math.min(n, WBR.i + 1) + " / " + n; if (r) r.textContent = String(WBR.rate).replace(/^0/, "") + "×"; }
  function wbRaShow(i) {
    document.querySelectorAll(".wbe.on").forEach((r) => r.classList.remove("on")); const r = document.querySelectorAll(".wbe")[i]; if (!r) return; r.classList.add("on");
    const top = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hdrH")) || 56) + 10, bar = document.getElementById("wb-player"), bot = (bar ? bar.getBoundingClientRect().top : innerHeight) - 10, R = r.getBoundingClientRect();
    if (R.top < top || R.bottom > bot) scrollTo({ top: Math.max(0, scrollY + R.top - top - 4), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function wbRaStep(g) {
    const L = WBR.L; if (g !== WBR.gen || WBR.paused || !WBR.on || !L) return;
    if (WBR.i >= L.items.length) { WBR.paused = 1; WBR.i = L.items.length - 1; wbRaBar(); return; }
    const it = L.items[WBR.i]; wbRaShow(WBR.i); wbRaBar();
    const seq = [[it.w, "es"], [wbEn(it.en), "en"], [it.ex[0], "es"]];
    const run = (k) => { if (k >= seq.length) { WBR.i++; setTimeout(() => wbRaStep(g), 700 / WBR.rate); return; } wbRaSay(seq[k][0], seq[k][1], g, () => run(k + 1)); };
    run(0);
  }
  function wbRaGo(i) { const g = ++WBR.gen, n = WBR.L ? WBR.L.items.length : 0; try { speechSynthesis.cancel(); } catch (x) {} WBR.i = Math.max(0, Math.min(n - 1, i)); if (WBR.paused) { wbRaShow(WBR.i); wbRaBar(); } else wbRaStep(g); }
  function wbRaStop() { WBR.gen++; WBR.on = 0; WBR.paused = 0; try { speechSynthesis.cancel(); } catch (x) {} wbRaUI(); }
  addEventListener("hashchange", () => { if (WBR.on) { WBR.gen++; WBR.on = 0; try { speechSynthesis.cancel(); } catch (x) {} document.body.classList.remove("wb-on"); } });
  document.addEventListener("click", (e) => {
    const card = WBR.on && e.target.closest && e.target.closest(".wbv .wbe");
    if (card && !e.target.closest('[data-act="say"]')) { const k = [...document.querySelectorAll(".wbe")].indexOf(card); if (k >= 0) { WBR.paused = 0; wbRaGo(k); } return; }
    const b = e.target.closest && e.target.closest('[data-act^="wb-ra"]'); if (!b) return; const a = b.dataset.act;
    if (a === "wb-ra") { if (WBR.on) wbRaStop(); else { const id = (location.hash.match(/^#wordbuilder\/([a-z]+)/) || [])[1]; WBR.L = wbList0(id); if (!WBR.L) return; const cards = [...document.querySelectorAll(".wbe")], k = Math.max(0, cards.findIndex((r) => r.getBoundingClientRect().top > 100)); WBR.on = 1; WBR.paused = 0; wbRaUI(); wbRaGo(k); } }
    else if (a === "wb-ra-play") { WBR.paused = WBR.paused ? 0 : 1; if (WBR.paused) { WBR.gen++; try { speechSynthesis.cancel(); } catch (x) {} wbRaBar(); } else wbRaGo(WBR.i); }
    else if (a === "wb-ra-prev") wbRaGo(WBR.i - 1);
    else if (a === "wb-ra-next") wbRaGo(WBR.i + 1);
    else if (a === "wb-ra-rate") { WBR.rate = WBR_RATES[(WBR_RATES.indexOf(WBR.rate) + 1) % WBR_RATES.length]; wbRaBar(); if (!WBR.paused) wbRaGo(WBR.i); }
    else if (a === "wb-ra-x") wbRaStop();
  });
  window.__wb = { data: () => WB.map((L) => ({ id: L.id, mode: L.mode, g: L.g, items: L.items.map((it) => ({ w: it.w, wm: it.wm, src: it.src, en: it.en, ex: it.ex, n: it.n })) })), lists: () => WB.map((L) => ({ id: L.id, g: L.g, n: L.items.length })), all: () => WB_ALL.length, st: (w) => { const it = WB_ALL.find((x) => x.w === w); return it ? wbSt(it) : null; }, start: (src) => startWb(src), pr: () => PR, answer: (s) => wbAnswer(s), next: () => wbNext(), forms: (w) => { const it = WB_ALL.find((x) => x.w === w); return it ? [...wbForms(it)] : []; }, used: (s, w) => wbUsed(s, WB_ALL.find((x) => x.w === w)), means: (s, w) => wbMeans(s, WB_ALL.find((x) => x.w === w)), ra: () => ({ on: WBR.on, i: WBR.i, seq: window.__wbSeq }), check: (said, w) => wbCheck(said, WB_ALL.find((x) => x.w === w)) };
  /* ==/WORDBUILDER== */
