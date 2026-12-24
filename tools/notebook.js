  /* ==NOTEBOOK== v415 — Profe's notebook: the learner model (tools/LEARNER_MODEL_SPEC.md)
     Learner, 12 Dec 11:20: «develop a good memory and context… key takeaways Profe uses to run lessons and conversations, know where
     to focus, quiz, retest… by date… self-update based on progress… 4 spectrum bars on A1–C2». What is MEASURED (the four bars,
     working on / improving / got it / retest) comes only from evidence: speech in calls, the checker, the learning states (learner.js)
     and topic mastery. The AI writes only the personal context (about, goals, likes, how they like to learn) and one observation per
     session. Everything is dated; the learner can add or remove notes; their own notes always win. Saved on the phone («ruta-notebook»). */
  const NB_KEY = "ruta-notebook", NB_LV = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const NB_M = [["flu", "Fluency", "How freely you speak: length of your turns, linking words, complex sentences"], ["voc", "Vocabulary", "How many different words you use, and how many beyond the most common ones"], ["acc", "Accuracy", "Grammar: mistakes per 100 words in calls, and your lesson and drill scores by level"], ["com", "Comprehension", "Listening and reading scores, and the level of calls you follow without asking for English"]];
  const NB_B = [["about", "About you"], ["goals", "Your goals"], ["likes", "Topics you enjoy"], ["prefs", "How you like to learn"]];
  const NB = (() => { let o = null; try { o = JSON.parse(localStorage.getItem(NB_KEY) || "null"); } catch (e) {} o = o && typeof o === "object" ? o : {};
    o.m = o.m || {}; o.b = o.b || {}; o.j = o.j || []; o.rt = o.rt || {}; o.vw = o.vw || {}; o.tmN = o.tmN || {}; return o; })();
  function nbSave() { try { NB.j = NB.j.slice(0, 60); const K = Object.keys(NB.vw); if (K.length > 4000) K.slice(0, K.length - 4000).forEach((k) => delete NB.vw[k]); (window.lsSet || ((k, v) => localStorage.setItem(k, v)))(NB_KEY, JSON.stringify(NB)); } catch (e) {} }
  const nbN = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zñ0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  const nbE = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const NB_DAY = 864e5, nbDate = (t) => { try { return new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short" }); } catch (e) { return ""; } };
  function nbLabel(x) { if (x == null) return "—"; const v = Math.max(1, Math.min(6.99, x)), i = Math.floor(v) - 1; return NB_LV[i] + (v - Math.floor(v) >= 0.5 && i < 5 ? "+" : ""); }
  // a belief: running estimate x with confidence c (capped, so recent sessions keep moving it); history one point a day
  function nbBlend(k, est, w, why) { if (est == null || !(w > 0)) return 0; const M = NB.m[k] = NB.m[k] || { x: null, c: 0, h: [] }; const b4 = M.x;
    est = Math.max(1, Math.min(6.99, est)); M.x = M.x == null ? est : (M.x * M.c + est * w) / (M.c + w); M.c = Math.min(20, M.c + w); M.why = why || M.why; M.t = Date.now();
    const d = new Date().toDateString(), last = M.h[M.h.length - 1]; if (last && new Date(last[0]).toDateString() === d) last[1] = +M.x.toFixed(2); else M.h.push([Date.now(), +M.x.toFixed(2)]); M.h = M.h.slice(-90);
    return b4 == null ? 0 : M.x - b4; }
  function nbTrend(k) { const M = NB.m[k]; if (!M || !M.h || M.h.length < 2) return 0; const now = Date.now(), old = M.h.filter((p) => now - p[0] >= 13 * NB_DAY).pop() || M.h[0]; return M.x - old[1]; }
  // ---- evidence from speech (a call's learner turns) ----
  const NB_CON = /(?:^|\s)(porque|aunque|pero|sin embargo|entonces|cuando|mientras|si|ya que|así que|además|por eso|o sea|es decir|en cambio|para que|después de que|antes de que)(?=\s|$)/g;
  const NB_SUB = /(?:^|\s)(\w+(?:iera|ara|ieras|aras|iéramos|áramos|ieran|aran|ría|rías|ríamos|rían)|quiera|pueda|tenga|haya|sea|vaya|haga|sepa|esté|ojalá)(?=\s|$)/g;
  const NB_NOT = /^(para|cara|clara|ahora|fuera|hora|mira|tierra|guerra|primera|manera|carrera|día|tía|guía|sería)$/;
  function nbSpeech(turns) { const T = turns.map((t) => nbN(t)).filter((t) => t.split(" ").length >= 2 && !(typeof looksEnglish === "function" && looksEnglish(t)));
    if (T.length < 3) return null; const words = T.join(" ").split(" "), avg = words.length / T.length;
    const con = (T.join(" . ").match(NB_CON) || []).length, sub = (T.join(" . ").match(NB_SUB) || []).filter((m) => !NB_NOT.test(m.trim())).length;
    const per100 = (n) => n * 100 / Math.max(1, words.length);
    let x = avg < 3 ? 1.2 : avg < 5 ? 1.6 + (avg - 3) * 0.25 : avg < 8 ? 2.1 + (avg - 5) * 0.3 : avg < 12 ? 3 + (avg - 8) * 0.2 : avg < 18 ? 3.8 + (avg - 12) * 0.12 : 4.6;
    x += Math.min(0.7, per100(con) * 0.12) + Math.min(0.8, per100(sub) * 0.25); return { x, n: T.length, words: words.length, avg }; }
  // ---- vocabulary: distinct Spanish words said or typed, and how many lie beyond the 1,500 most frequent ----
  let NB_RK = null; function nbRank(w) { if (!NB_RK) { NB_RK = new Map(); try { W.forEach((e, i) => String(e[0]).split(/,\s*/).forEach((f) => { f = nbN(f); if (f && !NB_RK.has(f)) NB_RK.set(f, i); })); } catch (e) {} } return NB_RK.has(w) ? NB_RK.get(w) : -1; }
  function nbVocab(texts) { let added = 0; texts.forEach((t) => { if (typeof looksEnglish === "function" && looksEnglish(t)) return; nbN(t).split(" ").forEach((w) => { if (w.length < 3 || /\d/.test(w)) return; const r = nbRank(w); if (r < 0) return; if (!NB.vw[w]) { NB.vw[w] = r; added++; } }); });
    const all = Object.values(NB.vw), D = all.length, rare = all.filter((r) => r >= 1500).length; if (D < 25) return null;
    const known = (() => { try { const s = window.__store && window.__store(); return s && s.w ? Object.values(s.w).filter(Boolean).length : 0; } catch (e) { return 0; } })();
    const De = Math.max(D, known * 0.4), pts = [[0, 1], [150, 1.6], [350, 2.3], [800, 3.1], [1600, 4], [3000, 5], [5000, 6]]; let x = 1;
    for (let i = 1; i < pts.length; i++) if (De <= pts[i][0]) { const [a, xa] = pts[i - 1], [b, xb] = pts[i]; x = xa + (xb - xa) * (De - a) / (b - a); break; } else x = pts[i][1];
    x += Math.min(0.5, (rare / Math.max(1, D)) * 2); return { x, D, rare, added, known }; }
  // ---- practice: topic mastery by level (lessons, translation, drills; listening and reading) ----
  const NB_LVI = { a1: 1, a2: 2, b1: 3, b2: 4, c1: 5, c2: 6 };
  function nbPractice(kind) { let L = []; try { L = (window.__tmList && window.__tmList()) || []; } catch (e) {}
    const isCom = (k) => /^exam-\w+-(lectura|auditiva|read|listen)/.test(k) || /^sk-\w+-listen$/.test(k), isAcc = (k) => /^(a1|a2|b1|b2|c1|c2)-u\d+$/.test(k) || /^tr-/.test(k) || /^sk-\w+-(order|words)$/.test(k) || k === "verbs";
    const lvOf = (x) => NB_LVI[String(x.lv || (/^(?:exam|sk|tr)-(\w\d)/.exec(x.k) || /^(\w\d)-u/.exec(x.k) || [])[1] || "").toLowerCase()] || 0;
    const by = {}; L.filter((x) => (kind === "com" ? isCom(x.k) : isAcc(x.k)) && x.t && x.t.n >= 3).forEach((x) => { const l = lvOf(x); if (!l) return; const b = by[l] = by[l] || { n: 0, s: 0 }; b.n += x.t.n; b.s += x.m * x.t.n; });
    let best = null, n = 0; Object.keys(by).map(Number).sort().forEach((l) => { const m = by[l].s / by[l].n; n += by[l].n; const e = m >= 0.75 ? l + 0.6 : m >= 0.55 ? l + 0.2 : l - 0.4; if (best == null || e > best) best = e; });
    return best == null ? null : { x: best, n }; }
  // ---- takeaways measured from the learning states and topic mastery ----
  const NB_SP = [1, 2, 4, 7, 14, 30];
  function nbDerive() { const L = window.__lrn, d = L ? L.data() : { f: {}, p: {} }, now = Date.now(), out = { work: [], improving: [], gotit: [], strengths: [], retest: [], next: [] };
    const okQF = (r) => { try { const f = window.__qf && window.__qf(r); return !(f && f.length); } catch (e) { return true; } };
    const F = Object.entries(d.f || {}).map(([k, e]) => Object.assign({ k }, e)).filter((e) => e.st >= 0 && e.w && e.r && okQF(e.r));
    F.filter((e) => e.st < 1 && (e.n >= 2 || e.rel >= 1)).sort((a, b) => b.n - a.n).slice(0, 4).forEach((e) => out.work.push({ t: "«" + e.w + "» → «" + e.r + "»", n: e.n, since: e.t0, last: e.last }));
    F.filter((e) => e.st >= 1 && e.st < 3).sort((a, b) => b.last - a.last).slice(0, 4).forEach((e) => out.improving.push({ t: "«" + e.r + "»", st: (L ? L.ST : [])[e.st] || "", last: e.last }));
    F.filter((e) => e.st === 3).sort((a, b) => b.last - a.last).slice(0, 4).forEach((e) => out.gotit.push({ t: "«" + e.r + "»", last: e.last }));
    const ar = (d.p && d.p.ar) || {}, AN = { agreement: "agreement (gender and number)", verbs: "verb forms", "ser/estar": "ser and estar", gustar: "gustar and similar verbs", prepositions: "prepositions", pronouns: "pronouns" };
    Object.keys(ar).filter((a) => a !== "other" && ar[a][0] >= 3 && ar[a][0] > ar[a][1]).sort((a, b) => ar[b][0] - ar[a][0]).slice(0, 2).forEach((a) => out.work.push({ t: AN[a] || a, n: ar[a][0], area: 1 }));
    Object.keys(ar).filter((a) => a !== "other" && ar[a][1] >= 4 && ar[a][1] >= 2 * ar[a][0]).slice(0, 2).forEach((a) => out.strengths.push({ t: AN[a] || a }));
    let TL = []; try { TL = (window.__tmList && window.__tmList()) || []; } catch (e) {}
    TL.filter((x) => x.t && x.t.n >= 3 && x.m < 0.75).sort((a, b) => b.prio - a.prio).slice(0, 2).forEach((x) => out.work.push({ t: x.name + " (" + Math.round(x.m * 100) + " %)", topic: x.k }));
    TL.filter((x) => x.status === "strong").sort((a, b) => b.t.n - a.t.n).slice(0, 3).forEach((x) => out.strengths.push({ t: x.name }));
    // retest: corrected forms on a spacing schedule (1, 2, 4, 7, 14, 30 days), then strong topics untouched for a month
    F.filter((e) => e.st < 3).forEach((e) => { const R = NB.rt[e.k] = NB.rt[e.k] || { s: 0, due: (e.last || now) + NB_DAY }; if (R.due <= now + NB_DAY / 2) out.retest.push({ t: "«" + e.r + "»", w: e.w, r: e.r, k: e.k, due: R.due }); });
    TL.filter((x) => x.stale).slice(0, 2).forEach((x) => out.retest.push({ t: x.name, topic: x.k, due: now }));
    out.retest = out.retest.sort((a, b) => a.due - b.due).slice(0, 5);
    // next steps: the weakest bar, then the top working-on item
    const ms = NB_M.map(([k, n]) => [k, n, NB.m[k] && NB.m[k].c >= 1 ? NB.m[k].x : null]).filter((m) => m[2] != null).sort((a, b) => a[2] - b[2]);
    const NX = { flu: "In calls, answer in longer sentences: add a reason with «porque» or «pero».", voc: "Learn 10 new words a day in Flashcards, then use two of them in a call.", acc: "Do a Quick drill on the grammar in «Working on», then say the corrected sentences out loud.", com: "Do a Read & Listen text at your level and answer its questions before you read the transcript." };
    if (ms.length && ms[ms.length - 1][2] - ms[0][2] > 0.3) out.next.push({ t: NX[ms[0][0]] });
    if (out.work[0]) out.next.push({ t: out.work[0].area || out.work[0].topic ? "Work on " + out.work[0].t + " (Quick drill or ask Profe for a short lesson)." : "Say it right in your next call: " + out.work[0].t.split(" → ")[1] + "." });
    if (out.retest.length) out.next.push({ t: "Profe will check " + out.retest.slice(0, 2).map((r) => r.t).join(" and ") + " in your next call." });
    return out; }
  // ---- the personal context (AI JSON patch, the learner's own notes) ----
  function nbAddB(cat, text, src) { text = String(text || "").replace(/\s+/g, " ").trim().slice(0, 140); if (!text || !NB_B.some((b) => b[0] === cat)) return false; const L = NB.b[cat] = NB.b[cat] || [];
    const n = nbN(text), ws = (t) => new Set(nbN(t).split(" ").filter((w) => w.length > 1)), jac = (a, b) => { const A = ws(a), B = ws(b); let k = 0; A.forEach((w) => B.has(w) && k++); return k / Math.max(1, A.size + B.size - k); };
    const hit = L.find((x) => nbN(x.t) === n || (n.length > 12 && (nbN(x.t).includes(n) || n.includes(nbN(x.t)))) || jac(x.t, text) >= 0.6);
    if (hit) { if (src === "you" || hit.src !== "you") { hit.t = text.length >= hit.t.length || src === "you" ? text : hit.t; hit.ts = Date.now(); if (src === "you") hit.src = "you"; } return false; }
    L.unshift({ t: text, ts: Date.now(), src: src || "ai" }); NB.b[cat] = L.slice(0, 8); return true; }
  function nbDropB(text) { const n = nbN(text); NB_B.forEach(([c]) => { NB.b[c] = (NB.b[c] || []).filter((x) => x.src === "you" || nbN(x.t) !== n); }); }
  function nbPatch(o) { if (!o || typeof o !== "object") return 0; let k = 0; (Array.isArray(o.drop) ? o.drop : []).forEach((t) => nbDropB(t));
    NB_B.forEach(([c]) => (Array.isArray(o[c]) ? o[c] : []).slice(0, 4).forEach((t) => { if (typeof t === "string" && nbAddB(c, t, "ai")) k++; })); return k; }
  function nbJSON(t) { const s = String(t || ""), i = s.indexOf("{"), j = s.lastIndexOf("}"); if (i < 0 || j <= i) return null; try { return JSON.parse(s.slice(i, j + 1)); } catch (e) { return null; } }
  function nbPrompt(convo) { const cur = NB_B.map(([c, n]) => n + ": " + ((NB.b[c] || []).map((x) => x.t).join("; ") || "-")).join("\n");
    return "You keep a tutor's notebook about a Spanish learner. Current notes:\n" + cur + "\n\nRecent conversation:\n" + convo +
      "\n\nReturn ONE line of JSON only: {\"about\":[facts about their life, work, family, where they live],\"goals\":[why they learn, exams, deadlines],\"likes\":[topics they enjoy talking about],\"prefs\":[how they like to learn or be corrected],\"drop\":[exact old notes that are now wrong],\"obs\":\"one short sentence: what this conversation showed about their Spanish, only what you saw\"}. " +
      "Only things the learner said or clearly showed; short notes in English; [] when nothing new. Never guess their level or grade them."; }
  async function nbAI(convo, entry) { let TB0 = null; try { TB0 = resolveTB(); } catch (e) {} if (!TB0 || !convo) return 0;
    const prompt = nbPrompt(convo); let t = "";
    try { if (TB0 === "claude") t = (await SAMPLE(prompt, { modelTier: "quick", cache: false })).text;
      else if (TB0 === "native" || TB0 === "local") { aiText.bg = 1; aiText.cap = 220; try { t = await aiText("You keep a tutor's notebook about a Spanish learner. Reply with JSON only.", prompt); } finally { aiText.bg = 0; aiText.cap = 0; } }
      /* v445 (Tab 22 Dec 19:09: the notes of the LAST call ran through the learner's own reply path 30 s into the next one: Gemini refused
         the key, «switching to Gemma» on screen, and Gemma wrote notes for 27 s while the call waited): a quiet background request, never in a
         call, never with the fallback to the phone's AI */
      else if (window.__vcOn) { clearTimeout(NB.wt); NB.wt = setTimeout(() => nbAI(convo, entry), 20000); return 0; }
      else { aiText.fast = 1; try { t = await aiText("You keep a tutor's notebook about a Spanish learner. Reply with JSON only.", prompt); } finally { aiText.fast = 0; } } } catch (e) { return 0; }
    const o = nbJSON(t); if (!o) { try { window.__vlog("learn", "notebook: the AI's notes were not readable JSON"); } catch (e) {} return 0; }
    const k = nbPatch(o); if (o.obs && typeof o.obs === "string") { const E = entry || NB.j[0]; if (E && Date.now() - E.ts < 2 * 3600e3) E.obs = String(o.obs).slice(0, 220); }
    nbSave(); nbMemSync(); try { window.__vlog("learn", "notebook: " + k + " new note" + (k === 1 ? "" : "s") + " from the AI" + (o.obs ? " · «" + String(o.obs).slice(0, 80) + "»" : "")); } catch (e) {} nbRefresh(); return k; }
  // ---- updates ----
  function nbUpdate(kind, data) { const D = {}, notes = [];
    if (data && data.turns) { const sp = nbSpeech(data.turns); if (sp) { let ex = sp.x; const m = data.m || {}; if (m.en && sp.n) ex -= Math.min(0.6, (m.en / sp.n) * 1.5); if (m.lad) ex -= Math.min(0.4, m.lad * 0.1); D.flu = nbBlend("flu", ex, Math.min(4, sp.n / 3), Math.round(sp.avg) + " words a turn"); notes.push(Math.round(sp.avg * 10) / 10 + " words a turn"); }
      const vc = nbVocab(data.turns); if (vc) { D.voc = nbBlend("voc", vc.x, Math.min(3, 1 + vc.added / 30), vc.D + " different words"); if (vc.added) notes.push(vc.added + " new words used"); }
      const m = data.m || {}; if (sp && sp.words >= 40) { const errs = (m.corr || 0) + (data.held || 0), e100 = errs * 100 / sp.words, ex = Math.max(1, Math.min(6.5, 4.4 - e100 * 0.35 + Math.min(0.8, (sp.x - 2) * 0.3))); D.acc = nbBlend("acc", ex, Math.min(3, sp.words / 120), Math.round(e100 * 10) / 10 + " mistakes per 100 words"); }
      const lv = data.lvl ? NB_LVI[String(data.lvl).toLowerCase()] : 0; if (lv && sp && sp.n >= 4) { const tr = ((m.lad || 0) + (m.en || 0)) / sp.n, ex = lv + 0.5 - Math.min(1.2, tr * 3); D.com = nbBlend("com", ex, Math.min(3, sp.n / 6), "followed a " + String(data.lvl).toUpperCase() + " call"); } }
    // practice evidence counts only what is new since the last update
    ["acc", "com"].forEach((k) => { const P = nbPractice(k); if (!P) return; const w = Math.min(4, (P.n - (NB.tmN[k] || 0)) / 15); if (w >= 0.3) { const d = nbBlend(k, P.x, w, "lesson and drill scores"); D[k] = (D[k] || 0) + d; NB.tmN[k] = P.n; } });
    const vc0 = kind === "practice" ? nbVocab([]) : null; if (vc0 && !D.voc && (!NB.m.voc || Date.now() - (NB.m.voc.t || 0) > NB_DAY)) D.voc = nbBlend("voc", vc0.x, 0.5, vc0.D + " different words");
    NB.upd = Date.now(); return { D, notes }; }
  function nbEntry(kind, D, notes, extra) { const X = nbDerive(); const E = Object.assign({ ts: Date.now(), kind, d: {}, notes: notes || [], work: X.work.slice(0, 2).map((w) => w.t), good: X.gotit.slice(0, 2).map((w) => w.t).concat(X.strengths.slice(0, 1).map((w) => w.t)) }, extra || {});
    Object.keys(D || {}).forEach((k) => { if (D[k]) E.d[k] = +D[k].toFixed(2); }); NB.j.unshift(E); return E; }
  function nbAfterCall(R, t0) { try {
      let turns = []; try { turns = (tCur && tCur.msgs || []).filter((m) => m.r === "u" && (m.t || 0) >= (t0 || 0) && m.c).map((m) => String(m.c)); } catch (e) {}
      const lvl = (() => { try { const v = window.__vcLvl && window.__vcLvl(); return (v && v.heard && v.heard.lvl) || (v && v.lvl) || ""; } catch (e) { return ""; } })();
      const { D, notes } = nbUpdate("call", { turns, m: R && R.m, held: R && R.fixes ? R.fixes.filter((f) => f.res === "held").length : 0, lvl });
      (R && R.learned || []).forEach((f) => { const k = Object.keys(NB.rt).find((kk) => nbN(kk).includes(nbN(f.r))); if (k) { const T = NB.rt[k]; T.s = Math.min(NB_SP.length - 1, T.s + 1); T.due = Date.now() + NB_SP[T.s] * NB_DAY; } });
      const E = nbEntry("call", D, notes, { mins: R ? Math.round((R.secs || 0) / 60) : 0, words: R && R.m ? R.m.lw || 0 : 0, fixes: R && R.fixes ? R.fixes.length : 0 });
      nbSave(); nbMemSync(); try { window.__vlog("learn", "notebook updated after the call: " + NB_M.map(([k, n]) => n + " " + nbLabel(NB.m[k] && NB.m[k].x) + (E.d[k] ? " (" + (E.d[k] > 0 ? "+" : "") + E.d[k] + ")" : "")).join(" · ")); } catch (e) {}
      const convo = turns.length ? (tCur && tCur.msgs || []).filter((m) => (m.t || 0) >= (t0 || 0) && m.c).slice(-40).map((m) => (m.r === "u" ? "Learner: " : "Profe: ") + m.c).join("\n").slice(0, 3000) : "";
      if (convo && !window.__nbNoAI) setTimeout(() => { nbAI(convo, E); }, window.__nbAIdelay != null ? window.__nbAIdelay : 30000);
      nbRefresh(); return E; } catch (e) { try { window.__vlog("learn", "notebook update failed: " + e.message); } catch (x) {} } }
  // a chat (every few messages, replaces the old free-text notes rewrite)
  async function nbAfterChat(convo) { const { D, notes } = nbUpdate("chat", {}); const last = NB.j[0]; let E = last;
    if (!last || last.kind !== "chat" || Date.now() - last.ts > 3 * 3600e3) E = nbEntry("chat", D, notes); nbSave(); nbMemSync(); return nbAI(convo, E); }
  // the retest Profe asks for in a call, and what the learner said
  let NB_ASK = null;
  function nbRetestDue() { const X = nbDerive().retest.filter((r) => r.r); const it = X[0]; if (!it) return null; NB_ASK = Object.assign({ at: Date.now() }, it); return it; }
  function nbScan(text) { const A = NB_ASK; if (!A) return; const said = " " + nbN(text) + " ", r = nbN(A.r), w = nbN(A.w); if (!r) return; const T = NB.rt[A.k] = NB.rt[A.k] || { s: 0 };
    if (said.includes(" " + r + " ")) { T.s = Math.min(NB_SP.length - 1, (T.s || 0) + 1); T.due = Date.now() + NB_SP[T.s] * NB_DAY; NB_ASK = null; try { window.__vlog("learn", "notebook retest passed: «" + A.r + "» · next in " + NB_SP[T.s] + " days"); } catch (e) {} nbSave(); }
    else if (w && w !== r && said.includes(" " + w + " ")) { T.s = 0; T.due = Date.now() + NB_DAY; NB_ASK = null; try { window.__vlog("learn", "notebook retest missed: «" + A.w + "» again · back tomorrow"); } catch (e) {} nbSave(); } }
  // ---- what Profe reads (replaces the old free-text notes in every prompt) ----
  function nbBrief(max) { const X = nbDerive(), P = [];
    const lv = NB_M.filter(([k]) => NB.m[k] && NB.m[k].c >= 1).map(([k, n]) => n.toLowerCase() + " " + nbLabel(NB.m[k].x)); if (lv.length) P.push("Level picture: " + lv.join(", ") + ".");
    NB_B.forEach(([c, n]) => { const L = (NB.b[c] || []).slice(0, 3).map((x) => x.t); if (L.length) P.push(n + ": " + L.join("; ") + "."); });
    if (X.work.length) P.push("Working on: " + X.work.slice(0, 3).map((w) => w.t).join("; ") + ".");
    if (X.retest.length) P.push("Retest soon: " + X.retest.slice(0, 2).map((r) => r.t).join(", ") + ".");
    if (X.gotit.length) P.push("Now gets right: " + X.gotit.slice(0, 2).map((r) => r.t).join(", ") + ".");
    try { const T = window.__mr ? window.__mr.top(2) : []; if (T.length) P.push("Rules they are learning with a trick: " + T.map((x) => x.n).join("; ") + "."); } catch (e) {}
    if (NB.old && !(NB.b.about || []).length && !(NB.b.goals || []).length) P.push("Earlier notes: " + NB.old.t.replace(/\s+/g, " ").slice(0, 300));
    const s = P.join(" "); return max ? s.slice(0, max) : s; }
  function nbMemSync() { try { if (typeof TS === "undefined") return; const s = nbBrief(1200); if (s) { TS.memory = s; try { tPushMemory(); } catch (e) { try { tsave(); } catch (x) {} } } } catch (e) {} }
  // the old free-text notes become «notes from earlier» once, so nothing the learner had is lost
  (function nbMigrate() { try { if (NB.mig || typeof TS === "undefined") return; const old = String(TS.memory || "").trim(); NB.mig = 1;
      if (old) NB.old = { t: old.slice(0, 2000), ts: Date.now() }; nbSave(); } catch (e) {} })();
  // ---- the view (Profe › Settings › What Profe remembers) ----
  function nbBar(k, n, why) { const M = NB.m[k], ok = M && M.c >= 1 && M.x != null, x = ok ? M.x : null, pct = ok ? ((x - 1) / 6) * 100 : 0, sd = ok ? Math.min(1.2, 1.6 / Math.sqrt(M.c)) : 0, tr = ok ? nbTrend(k) : 0;
    const arrow = tr > 0.12 ? '<span class="nb-up" title="Up over two weeks">▲</span>' : tr < -0.12 ? '<span class="nb-dn" title="Down over two weeks">▼</span>' : "";
    return '<div class="nb-bar"><div class="nb-bh"><b>' + n + "</b><span>" + (ok ? nbLabel(x) + " " + arrow : '<span class="muted">Not enough evidence yet</span>') + '</span></div><div class="nb-track" role="img" aria-label="' + nbE(n + ": " + (ok ? nbLabel(x) : "not enough evidence")) + '">' +
      NB_LV.map((l) => '<span class="nb-seg">' + l + "</span>").join("") + (ok ? '<span class="nb-unc" style="left:' + Math.max(0, ((x - sd - 1) / 6) * 100).toFixed(1) + "%;width:" + Math.min(100, ((2 * sd) / 6) * 100).toFixed(1) + '%"></span><span class="nb-mark" style="left:' + pct.toFixed(1) + '%"></span>' : "") +
      '</div><p class="nb-why">' + nbE(why) + (ok && M.why ? " · last: " + nbE(M.why) : "") + "</p></div>"; }
  function nbList(items, fmt, empty) { return items.length ? '<ul class="nb-ul">' + items.map(fmt).join("") + "</ul>" : '<p class="small muted">' + empty + "</p>"; }
  function nbHTML() { const X = nbDerive(), D2 = (t) => (t ? '<span class="nb-d">' + nbDate(t) + "</span>" : "");
    const ctx = NB_B.map(([c, n]) => { const L = NB.b[c] || []; return '<div class="nb-sec"><h4>' + n + "</h4>" + nbList(L, (x, i) => "<li>" + nbE(x.t) + " " + D2(x.ts) + (x.src === "you" ? ' <span class="nb-you">you</span>' : "") + ' <button class="nb-x" data-act="nb-del" data-c="' + c + '" data-i="' + i + '" aria-label="Remove this note">✕</button></li>', "Nothing yet") + "</div>"; }).join("");
    const meas = '<div class="nb-sec"><h4>Strengths</h4>' + nbList(X.strengths.concat(X.gotit.map((g) => ({ t: g.t + " — you use it right on your own" }))), (x) => "<li>" + nbE(x.t) + "</li>", "Comes with more calls and practice") + "</div>" +
      '<div class="nb-sec"><h4>Working on</h4>' + nbList(X.work, (x) => "<li>" + nbE(x.t) + (x.n ? ' <span class="nb-n">' + x.n + "×</span>" : "") + " " + D2(x.last) + "</li>", "Nothing that keeps coming back") + "</div>" +
      (window.__mr && window.__mr.top(6).length ? '<div class="nb-sec"><h4>Tricks to remember</h4>' + nbList(window.__mr.top(6), (x) => "<li>" + nbE(x.t) + "</li>", "") + "</div>" : "") +
      '<div class="nb-sec"><h4>Improving</h4>' + nbList(X.improving, (x) => "<li>" + nbE(x.t) + ' <span class="nb-st">' + nbE(x.st) + "</span> " + D2(x.last) + "</li>", "—") + "</div>" +
      '<div class="nb-sec"><h4>Retest soon</h4>' + nbList(X.retest, (x) => "<li>" + nbE(x.t) + "</li>", "Nothing due") + "</div>" +
      '<div class="nb-sec"><h4>Next steps</h4>' + nbList(X.next, (x) => "<li>" + nbE(x.t) + "</li>", "Have a call or a drill, and Profe will suggest some") + "</div>";
    const hist = NB.j.length ? '<ul class="nb-hist">' + NB.j.slice(0, 30).map((e) => '<li><span class="nb-hd">' + nbDate(e.ts) + " · " + (e.kind === "call" ? "Call" + (e.mins ? " " + e.mins + " min" : "") + (e.words ? " · " + e.words + " words" : "") : e.kind === "chat" ? "Chat" : "Practice") + "</span>" +
        (Object.keys(e.d || {}).length ? '<span class="nb-dd">' + Object.keys(e.d).map((k) => (NB_M.find((m) => m[0] === k) || [k, k])[1] + " " + (e.d[k] > 0 ? "▲" : "▼") + Math.abs(e.d[k]).toFixed(2)).join(" · ") + "</span>" : "") +
        (e.obs ? "<p>" + nbE(e.obs) + "</p>" : "") + (e.good && e.good.length ? '<p class="small">Went well: ' + nbE(e.good.join(", ")) + "</p>" : "") + (e.work && e.work.length ? '<p class="small">To work on: ' + nbE(e.work.join("; ")) + "</p>" : "") + "</li>").join("") + "</ul>" : '<p class="small muted">Each call and chat adds a dated entry here.</p>';
    return '<div class="nb">' +
      '<div class="nb-bars">' + NB_M.map(([k, n, w]) => nbBar(k, n, w)).join("") + '<p class="nb-note">From what Profe measured in calls, drills and lessons: an estimate on the A1–C2 scale, not an exam result. The shaded part shows how sure it is.</p></div>' +
      '<details class="nb-det" open><summary>Key takeaways' + (NB.upd ? " · updated " + nbDate(NB.upd) : "") + "</summary>" + meas + "</details>" +
      '<details class="nb-det"><summary>About you</summary>' + ctx +
      '<div class="nb-add"><select id="nb-cat" aria-label="Kind of note">' + NB_B.map(([c, n]) => '<option value="' + c + '">' + n + "</option>").join("") + '</select><input id="nb-txt" maxlength="140" placeholder="Tell Profe something (e.g. I\'m taking DELE B1 in June)"><button class="btn small" data-act="nb-add">Add</button></div></details>' +
      '<details class="nb-det"><summary>History (' + NB.j.length + ")</summary>" + hist + "</details>" +
      (NB.old ? '<details class="nb-det"><summary>Notes from earlier</summary><p class="small nb-old">' + nbE(NB.old.t).replace(/\n/g, "<br>") + "</p></details>" : "") +
      '<details class="nb-det"><summary>Corrections Profe tracks</summary>' + (window.__lrn ? window.__lrn.html() : "") + "</details>" +
      '<p class="small muted">Kept on this phone. <button class="btn small" data-act="nb-forget">Forget the notebook</button></p></div>'; }
  function nbRefresh() { try { const box = document.getElementById("nb-box"); if (box) box.innerHTML = nbHTML(); } catch (e) {} }
  document.addEventListener("click", (ev) => { const b = ev.target.closest && ev.target.closest('[data-act^="nb-"]'); if (!b) return; const a = b.dataset.act;
    if (a === "nb-del") { const L = NB.b[b.dataset.c] || []; L.splice(+b.dataset.i, 1); nbSave(); nbMemSync(); nbRefresh(); }
    else if (a === "nb-add") { const t = document.getElementById("nb-txt"), c = document.getElementById("nb-cat"); if (t && t.value.trim()) { nbAddB(c ? c.value : "about", t.value, "you"); t.value = ""; nbSave(); nbMemSync(); nbRefresh(); } }
    else if (a === "nb-forget") { Object.keys(NB).forEach((k) => delete NB[k]); NB.m = {}; NB.b = {}; NB.j = []; NB.rt = {}; NB.vw = {}; NB.tmN = {}; NB.mig = 1; nbSave(); try { TS.memory = ""; tsave(); } catch (e) {} nbRefresh(); try { window.__vlog("learn", "the learner cleared the notebook"); } catch (e) {} } });
  // practice evidence is folded in when the notebook is opened, at most every 10 minutes
  function nbPractice0() { if (NB.pAt && Date.now() - NB.pAt < 600e3) return; NB.pAt = Date.now(); const { D } = nbUpdate("practice", {}); if (Object.keys(D).some((k) => Math.abs(D[k] || 0) > 0.05)) nbEntry("practice", D, []); nbSave(); nbMemSync(); }
  window.__nb = { data: () => NB, afterCall: nbAfterCall, afterChat: nbAfterChat, html: () => { nbPractice0(); return nbHTML(); }, brief: nbBrief, retestDue: nbRetestDue, scan: nbScan, patch: nbPatch, speech: nbSpeech, vocab: nbVocab, update: nbUpdate, derive: nbDerive, label: nbLabel, add: nbAddB, json: nbJSON, prompt: nbPrompt, ai: nbAI, save: nbSave, M: NB_M };
  /* ==/NOTEBOOK== */
