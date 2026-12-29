  /* ---------- interactive skill drills (tools/skilldrills.js, 15 Nov 2026) ----------
     A drill bank generated from each lesson/guide subsection (its words, example sentences, tables and practice items),
     tagged with the curriculum outcomes and skills it trains. Played one drill per screen, Duolingo-style.
     Routes: #ejercicios (hub) · #ejercicios/<topic>/<section n | review> · #ejercicios/skill/<comp>/<level>. Free: browser voice + speech recognition only. */
  const SK_LV = ["a1", "a2", "b1", "b2", "c1", "c2"];
  const SK_P = { // per-level difficulty
    a1: { n: 8, maxW: 8, extra: 1, say: 0.6, typed: false, strictAcc: false, bites: 2 }, a2: { n: 8, maxW: 10, extra: 2, say: 0.65, typed: false, strictAcc: false, bites: 3 },
    b1: { n: 9, maxW: 13, extra: 3, say: 0.7, typed: true, strictAcc: true, bites: 3 }, b2: { n: 10, maxW: 16, extra: 3, say: 0.72, typed: true, strictAcc: true, bites: 4 },
    c1: { n: 10, maxW: 20, extra: 4, say: 0.75, typed: true, strictAcc: true, bites: 5 }, c2: { n: 10, maxW: 24, extra: 4, say: 0.78, typed: true, strictAcc: true, bites: 5 } };
  // what each drill type trains (share of its time) and how long it takes (minutes); the coverage dashboard counts these
  const SK_T = {
    match: ["Match pairs", "🧩", { voc: 1 }, 0.6, "R"], hearmean: ["Listen: what does it mean?", "🎧", { lis: .6, voc: .4 }, 0.4, "R"], meaning: ["Read: what does it mean?", "📖", { rea: .7, voc: .3 }, 0.4, "R"],
    hearpick: ["Listen: which sentence?", "🎧", { lis: .8, rea: .2 }, 0.5, "R"], whichsound: ["Which word do you hear?", "👂", { pro: .7, lis: .3 }, 0.4, "R"], misspell: ["Spot the misspelling", "🔎", { wex: .5, voc: .5 }, 0.4, "R"],
    tiles: ["Build the sentence", "🧱", { gra: .5, wex: .3, voc: .2 }, 0.8, "S"], gap: ["Fill the gap", "🧩", { gra: .7, voc: .3 }, 0.5, "S"], spotfix: ["Spot the mistake", "🩹", { gra: .7, wex: .3 }, 0.4, "S"], syll: ["Split into syllables", "✂️", { pro: .6, wex: .4 }, 0.5, "S"],
    stress: ["Find the stressed syllable", "🎯", { pro: .7, wex: .3 }, 0.4, "S"], conj: ["Conjugate", "🔤", { gra: .8, wex: .2 }, 0.5, "S"], acad: ["Grammar check", "✏️", { gra: .7, rea: .3 }, 0.5, "S"],
    dict: ["Listen and type", "⌨️", { lis: .5, wex: .5 }, 1, "P"], translate: ["Translate", "🌍", { wex: .5, gra: .3, voc: .2 }, 1.2, "P"], say: ["Say it", "🗣", { oex: .5, pro: .5 }, 0.6, "P"],
    readq: ["Read and answer", "📖", { rea: .9, voc: .1 }, 3, "X"], lisq: ["Listen and answer", "🎧", { lis: .9, voc: .1 }, 3, "X"], exread: ["DELE reading bite", "📝", { rea: 1 }, 2, "X"],
    exlisten: ["DELE listening bite", "📻", { lis: 1 }, 2, "X"], exwrite: ["DELE writing bite", "✍️", { wex: .5, wint: .4, dis: .1 }, 6, "X"], exspeak: ["DELE speaking bite", "🎙", { oex: .7, dis: .2, pro: .1 }, 3, "X"] };
  const SK_SKILL = { lis: ["Listening", "🎧"], oex: ["Speaking", "🗣"], pro: ["Pronunciation", "👂"], wex: ["Writing & spelling", "✍️"], gra: ["Grammar", "✏️"], voc: ["Vocabulary", "🧩"], rea: ["Reading", "📖"] };
  let SK = null; const SKX = {}; // session · exam data cache
  const skHash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const skRng = (seed) => { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const skShuf = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const skN = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[¿?¡!.,;:«»"“”()…\-–—]/g, " ").replace(/\s+/g, " ").trim();
  const skNA = (s) => String(s || "").toLowerCase().replace(/[¿?¡!.,;:«»"“”()…\-–—]/g, " ").replace(/\s+/g, " ").trim();
  const skWords = (s) => String(s).split(/\s+/).filter(Boolean);
  const skClean = (s) => String(s || "").replace(/\s*\([^)]*\)/g, "").replace(/\s+/g, " ").trim();
  const skOkSent = (s, lv) => { const n = skWords(s).length; return n >= 3 && n <= SK_P[lv].maxW && !/___|[\/\d=+→|…\[\]]/.test(s) && /[a-záéíóúñ]/i.test(s); };
  const skOkWord = (w) => /^[a-záéíóúüñ]{3,14}$/i.test(w);
  /* ---- the app-wide answer policy (16 Nov 2026): one hint, one retry, then the answer ----
     ansCheck → { kind: "ok" | "accent" | "near" | "wrong", hint, best }. Capitals and punctuation never count; accents always do
     (after a hint), except in spoken answers, where speech recognition cannot hear them (opts.spoken). */
  function skLev(a, b) { a = String(a); b = String(b); const m = a.length, n = b.length; let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[n]; }
  function ansCheck(val, alts, o) { o = o || {}; const lv = o.lvl || "a1", low = /^a/.test(lv);
    const v = norm(val || ""); alts = (alts || []).map(String).filter((a) => a.trim()); if (!v || !alts.length) return { kind: "wrong", best: alts[0] || "" };
    if (alts.some((a) => norm(a) === v)) return { kind: "ok", best: alts.find((a) => norm(a) === v) };
    const acc = alts.find((a) => strip(norm(a)) === strip(v));
    if (acc) { if (o.spoken) return { kind: "ok", best: acc, spokenAccent: true };
      const A = String(val).match(/\S+/g) || [], B = acc.match(/\S+/g) || [], cl = (w) => String(w || "").replace(/[¿?¡!.,;:«»"“”()]/g, "");
      const bad = B.map((w, k) => (cl(w).toLowerCase() !== cl(A[k]).toLowerCase() ? cl(A[k]) : null)).filter(Boolean), nN = bad.length, enye = B.some((w, k) => /ñ/i.test(w) && !/ñ/i.test(A[k] || ""));
      return { kind: "accent", best: acc, words: bad, hint: low && nN <= 3 ? "Check the " + (enye && nN === 1 ? "spelling" : "accents") + " on " + bad.map((w) => "«" + w + "»").join(" and ") + "." : nN + (nN === 1 ? " word needs" : " words need") + " an accent or ñ." }; }
    const best = alts.map((a) => ({ a, d: skLev(strip(norm(a)), strip(v)) })).sort((x, y) => x.d - y.d)[0].a;
    let d; try { d = wordDiff(String(val), best); } catch (e) { d = { pairs: [] }; }
    const P = (d.pairs || []).map((pr) => ({ a: String(pr.from || "").replace(/[¿?¡!.,;:«»"“”()]/g, ""), b: String(pr.to || "").replace(/[¿?¡!.,;:«»"“”()]/g, "") }));
    const nB = (best.match(/\S+/g) || []).length, ch = skLev(strip(norm(best)), strip(v)), small = ch <= Math.max(1, Math.round(strip(norm(best)).length * 0.12));
    if (P.length === 1) { const x = P[0];
      if (!x.a && !/\s/.test(x.b)) return { kind: "near", best, hint: "Almost: one word is missing." };
      if (!x.b && !/\s/.test(x.a)) return { kind: "near", best, hint: "Almost: one word is not needed: «" + x.a + "»." };
      if (x.a && x.b && !/\s/.test(x.a) && !/\s/.test(x.b)) return { kind: "near", best, hint: skLev(strip(x.a.toLowerCase()), strip(x.b.toLowerCase())) <= 2 ? "Check the spelling of «" + x.a + "»." : "Almost: one word isn't right: «" + x.a + "»." }; }
    if (small && nB > 1) return { kind: "near", best, hint: "Very close: check the spelling, letter by letter." };
    if (P.length === 0 && (String(val).match(/\S+/g) || []).length === nB && nB > 1) return { kind: "near", best, hint: "The words are right but the order isn't." };
    return { kind: "wrong", best }; }
  /* ---- syllables and stress (Spanish rules) ---- */
  function skSyl(w) { try { return syllables(w.toLowerCase()); } catch (e) { return [w]; } }
  function skStress(w) { const s = skSyl(w), t = s.findIndex((x) => /[áéíóú]/.test(x)); if (t >= 0) return t; if (s.length < 2) return 0; return /[aeiouns]$/.test(w.toLowerCase()) ? s.length - 2 : s.length - 1; }
  function skMoveStress(w) { // the same word with the stress written on another syllable (a wrong pronunciation for TTS to say)
    const s = skSyl(w.toLowerCase().normalize("NFD").replace(/[́]/g, "").normalize("NFC")), k = skStress(w); if (s.length < 2) return null;
    const j = k === s.length - 1 ? k - 1 : k + 1, AC = { a: "á", e: "é", i: "í", o: "ó", u: "ú" };
    const sj = s[j], m = sj.match(/[aeo]/) || sj.match(/[iu]/); if (!m) return null; s[j] = sj.slice(0, m.index) + AC[m[0]] + sj.slice(m.index + 1); const out = s.join(""); return skTaboo().has(out) ? null : out; }
  // real words told apart only by stress: [level, [[word, English], …]]
  const SK_PAIRS = [["a1", [["papa", "potato"], ["papá", "dad"]]], ["a1", [["esta", "this (f.)"], ["está", "is (estar)"]]], ["a1", [["este", "this (m.)"], ["esté", "is (subjunctive)"]]],
    ["a1", [["hablo", "I speak"], ["habló", "he/she spoke"]]], ["a1", [["trabajo", "I work"], ["trabajó", "he/she worked"]]], ["a1", [["estudio", "I study"], ["estudió", "he/she studied"]]],
    ["a1", [["llego", "I arrive"], ["llegó", "he/she arrived"]]], ["a1", [["compro", "I buy"], ["compró", "he/she bought"]]], ["a1", [["tomo", "I take"], ["tomó", "he/she took"]]],
    ["a1", [["miro", "I look"], ["miró", "he/she looked"]]], ["a1", [["paso", "I pass"], ["pasó", "it happened"]]], ["a1", [["mama", "breast"], ["mamá", "mum"]]],
    ["a2", [["entro", "I go in"], ["entró", "he/she went in"]]], ["a2", [["cambio", "I change"], ["cambió", "he/she changed"]]], ["a2", [["hable", "speak (subj.)"], ["hablé", "I spoke"]]],
    ["a2", [["compre", "buy (subj.)"], ["compré", "I bought"]]], ["a2", [["llame", "call (subj.)"], ["llamé", "I called"]]], ["a2", [["ingles", "groins"], ["inglés", "English"]]],
    ["a2", [["termino", "I finish"], ["terminó", "he/she finished"], ["término", "term"]]], ["a2", [["practico", "I practise"], ["practicó", "he/she practised"], ["práctico", "practical"]]],
    ["b1", [["publico", "I publish"], ["publicó", "he/she published"], ["público", "public"]]], ["b1", [["numero", "I number"], ["numeró", "he/she numbered"], ["número", "number"]]],
    ["b1", [["medico", "I medicate"], ["medicó", "he/she medicated"], ["médico", "doctor"]]], ["b1", [["animo", "I encourage"], ["animó", "he/she encouraged"], ["ánimo", "spirit"]]],
    ["b1", [["sabana", "savannah"], ["sábana", "bed sheet"]]], ["b1", [["continuo", "continuous"], ["continúo", "I continue"], ["continuó", "he/she continued"]]],
    ["b2", [["limite", "limit (subj.)"], ["limité", "I limited"], ["límite", "limit"]]], ["b2", [["deposito", "I deposit"], ["depositó", "he/she deposited"], ["depósito", "deposit"]]],
    ["b2", [["celebre", "celebrate (subj.)"], ["celebré", "I celebrated"], ["célebre", "famous"]]], ["b2", [["critico", "I criticise"], ["criticó", "he/she criticised"], ["crítico", "critic"]]],
    ["c1", [["calculo", "I calculate"], ["calculó", "he/she calculated"], ["cálculo", "calculation"]]], ["c1", [["transito", "I travel through"], ["transitó", "he/she travelled through"], ["tránsito", "traffic"]]]];
  function skSylAlts(w, syl, r) { // wrong but plausible splits: move one boundary by a letter; every piece keeps a vowel
    const V = /[aeiouáéíóúü]/, cut = []; let p = 0; syl.slice(0, -1).forEach((x) => { p += x.length; cut.push(p); }); const out = new Set(), good = syl.join(" · ");
    cut.forEach((c, i) => [-1, 1].forEach((d) => { const cc = cut.slice(); cc[i] = c + d; if (cc[i] <= (cc[i - 1] || 0) || cc[i] >= (cc[i + 1] || w.length)) return; const parts = []; let q = 0; cc.forEach((x) => { parts.push(w.slice(q, x)); q = x; }); parts.push(w.slice(q));
      if (parts.every((x) => x && V.test(x))) { const t = parts.join(" · "); if (t !== good) out.add(t); } }));
    if (syl.length >= 3) { const t = [syl[0] + syl[1]].concat(syl.slice(2)).join(" · "); if (t !== good) out.add(t); }
    if (syl.length === 2 && out.size < 2) out.add(w);
    return skShuf([...out], r); }
  let SK_TABOO = null; const skTaboo = () => { if (SK_TABOO) return SK_TABOO; try { SK_TABOO = new Set(JSON.parse(document.getElementById("sk-taboo").textContent)); } catch (e) { SK_TABOO = new Set(); } return SK_TABOO; };
  function skMisspell(w, r) { // a realistic misspelling that is not itself a real word
    const R = [[/á/, "a"], [/é/, "e"], [/í/, "i"], [/ó/, "o"], [/ú/, "u"], [/v/, "b"], [/b/, "v"], [/ll/, "y"], [/^h/, ""], [/ñ/, "n"], [/z/, "s"], [/ce/, "se"], [/ci/, "si"], [/qu/, "k"], [/rr/, "r"], [/gu([ei])/, "g$1"], [/j/, "g"], [/g([ei])/, "j$1"]];
    for (const [a, b] of skShuf(R, r)) { if (a.test(w)) { const x = w.replace(a, b); if (x !== w && !skTaboo().has(x.toLowerCase())) return x; } } return null; }
  /* ---- the material of a topic, split by subsection ---- */
  // v345 (S24: «needs to be clear what tense / mood the conjugation is for»): the verb alone, the person in full, the tense by name
  function skConjItem(T, b, head, person, form) { const tn = window.__cjTenseName ? window.__cjTenseName(b.t, head, T.id) : null, m = /^\s*([^(]+?)\s*(\((.*)\))?\s*$/.exec(String(head)) || [];
    const verb = (m[1] || head).trim(), hint = (m[3] || "").trim(), who = String(person).replace(/\bUds?\.(?=$|\s)/g, (x) => x === "Ud." ? "usted" : "ustedes").replace(/\s*\/\s*(?!as\b|a\b)/g, " / ");
    const tense = tn ? tn.en + " · " + tn.es : b.t;
    return { type: "conj", verb, person: who, tense, tn: tn ? tn.en : "", tes: tn ? tn.es : "", hint, src: T.title + " · " + b.t, ans: [form], why: b.r || "" }; }
  function skTopic(id) {
    let m = /^(a1|a2|b1|b2|c1|c2)-u(\d+)$/.exec(id);
    if (m) { const L = LV[m[1]], u = L && L.units[+m[2] - 1]; if (!u) return null;
      const secs = [{ name: "Vocabulary", words: [].concat(...(u.v || []).filter(skGlossGroup).map((g) => (g.w || []).filter(skGlossRow))), sents: [], tables: [], text: JSON.stringify(u.v) }]
        .concat(u.g.map((b) => ({ name: b.t, words: [], sents: [], tables: [b], text: JSON.stringify(b), unitT: u.t })))
        .concat(u.e && u.e.length ? [{ name: "Examples", words: [], sents: [], tables: [], text: JSON.stringify(u.e) }] : [])
        .concat(u.pit && u.pit.length ? [{ name: "Common mistakes", words: [], sents: [], tables: [], text: JSON.stringify(u.pit) }] : []);
      return skFill({ id, kind: "unit", lvl: m[1], title: u.t, link: "#" + id, o: u, ex: u.e || [], secs }); }
    m = /^guia-(.+)$/.exec(id);
    if (m) { const g = (typeof GUIDES !== "undefined" ? GUIDES : []).find((x) => x.id === m[1]); if (!g) return null;
      const secs = g.sec.map((s) => ({ name: s.t, words: [], sents: (s.e || []).map((e) => [e[0], e[1]]), tables: [], text: JSON.stringify(s) })).concat(g.pit && g.pit.length ? [{ name: "Common mistakes", words: [], sents: [], tables: [], text: JSON.stringify(g.pit) }] : []);
      return skFill({ id, kind: "guide", lvl: g.lvl, title: g.t, link: "#" + id, o: g, ex: [], secs }); }
    return null;
  }
  function skFill(T) { // practice items and example sentences go to the subsection they fit best (the same matcher as the inline checks)
    const items = pxItems(T.o).map((it) => Object.assign(it, { ins: it.t === "x" ? (T.o.xi || "") : "" })), as = (list) => { try { return window.__qc ? window.__qc.assign(list, T.secs) : T.secs.map(() => []); } catch (e) { return T.secs.map(() => []); } };
    as(items).forEach((ks, si) => (T.secs[si].items = ks.map((k) => items[k])));
    const VD = (x) => !!(window.__pxVosDrop && window.__pxVosDrop(x, T.title)); T.ex = T.ex.filter((e) => !VD(e[0])); // v340: no vosotros sentences in LatAm mode (the lesson hides that row)
    if (T.ex.length) as(T.ex.map((e) => ({ q: e[0], a: [e[1]], why: "" }))).forEach((ks, si) => ks.forEach((k) => T.secs[si].sents.push(T.ex[k])));
    T.secs.forEach((s) => { s.items = s.items || [];
      s.sents = s.sents.map((e) => [skClean(e[0]), skClean(e[1])]).filter((e) => e[0] && e[1]);
      items.forEach(() => {}); s.items.filter((it) => it.t === "tr").forEach((it) => { const e = [it.a[0], it.q].map(skClean); e.alts = it.a.map(skClean); s.sents.push(e); }); // translations are sentence pairs too
      const toks = new Set(); s.words.forEach((w) => { const x = skClean(w[0]); if (!/\s/.test(x)) toks.add(x.replace(/^(el|la|los|las)\s+/, "")); });
      s.sents.forEach((e) => skWords(e[0]).forEach((x) => toks.add(x.replace(/[.,;:!?¿¡()«»"]/g, ""))));
      s.vocab = [...toks].filter((x) => skOkWord(x) && x === x.toLowerCase() && x.length >= 4); });
    T.allWords = [].concat(...T.secs.map((s) => s.words)).map((w) => [skClean(w[0]), skClean(w[1])]).filter((w) => w[0] && w[1] && w[0].length >= 2 && skN(w[0]) !== skN(w[1]) && w[0].length < 24 && w[1].length < 32 && !/[\/…]/.test(w[0]));
    if (T.allWords.length < 6) { const V = (typeof VOCAB !== "undefined" && VOCAB[T.lvl]) || []; V.forEach((th) => th.w.forEach((w) => T.allWords.length < 60 && !/[\/(…]/.test(w[0]) && T.allWords.push([skClean(w[0]), skClean(w[1])]))); }
    T.allSents = [].concat(...T.secs.map((s) => s.sents)).filter((e) => skOkSent(e[0], T.lvl));
    return T;
  }
  function skTabSents(s) { const out = [], seen = new Set(); (s.tables || []).forEach((b) => (b.rows || []).filter((row) => !(window.__pxVosDrop && window.__pxVosDrop(String(row[0] || "") + " " + row.slice(1).join(" "), s.unitT))).forEach((row) => row.slice(1).forEach((c, ci) => (/^(why|por qué)$/i.test(String(((b.h || [])[ci + 1]) || "").trim()) ? "" : String(c || "")).split(/\s+[\/—–·]\s+|\s—\s/).forEach((x) => { x = skClean(x).trim();
      const w = skWords(x).length; if (w >= 3 && w <= 12 && /^[¿¡A-ZÁÉÍÓÚÑ]/.test(x) && /[.?!]$/.test(x) && !/[+=→…_·\/]|\(|\b(the|is|are|and|of|with|stress|accent|written|word|means)\b/i.test(x) && !seen.has(skN(x))) { seen.add(skN(x)); out.push(x); } }))));
    return out; }
  function skPits(s) { let L = []; try { const j = JSON.parse(s.text || "[]"); if (Array.isArray(j)) L = j.filter((x) => typeof x === "string"); } catch (e) {} if (!/mistake/i.test(s.name || "") && !L.some((x) => /→/.test(x))) return [];
    return L.map((x) => { const t = x.split("|"), body = t.length > 1 ? t.slice(1).join("|") : t[0], m = /«([^»]{2,70})»\s*→\s*«([^»]{2,70})»/.exec(body); if (!m || skN(m[1]) === skN(m[2])) return null;
      const why = (/»\s*:\s*(.+)$/.exec(body.slice(m.index + m[0].length - 1)) || [])[1] || ""; return { bad: m[1].trim(), good: m[2].trim(), why: why.trim(), title: t.length > 1 ? t[0].trim() : "" }; }).filter(Boolean); }
  function skSecWords(T, s) { // a grammar subsection's own words: unit/level words found in its text (else the unit's list, marked not own)
    const txt = skN(s.text || ""), seen = new Set(), own = T.allWords.filter((w) => { const k = skN(w[0]).replace(/^(el|la|los|las|un|una) /, ""); if (k.length < 3 || seen.has(k) || !new RegExp("(^|[^a-zñ])" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^a-zñ]|$)").test(txt)) return false; seen.add(k); return true; });
    if (own.length >= 4) { own.own = true; return own; } const all = T.allWords.slice(); all.own = false; return all; }
  function skOutcomes(T, sec) { // register outcomes this subsection trains (grammar/function/theme by keyword on its heading + the level's skill outcomes)
    let R = null; try { R = crReg(); } catch (e) {} if (!R) return [];
    const head = crFold ? crFold(T.title + " " + (sec ? sec.name + " " + sec.text.slice(0, 400) : "")) : ""; const li = (l) => SK_LV.indexOf(l);
    return R.outcomes.filter((o) => o.kw && li(o.lvl) <= li(T.lvl) + 1 && (() => { try { return new RegExp(o.kw, "i").test(head); } catch (e) { return false; } })()).slice(0, 6).map((o) => ({ id: o.id, text: o.text, lvl: o.lvl }));
  }
  /* ---- drill generators ---- */
  const SK_INSTR = /^(add (an accent|a tilde)( if needed)?|stressed syllable of|plural( of)?|singular( of)?|feminine( of)?|masculine( of)?|write|complete|choose|spell|opposite( of)?)\b/i;
  function skSplit(q) { const m = /^([^_:]{3,70}):\s+(.+)$/.exec(String(q)); return m && SK_INSTR.test(m[1].trim()) ? { ins: m[1].trim().replace(/^./, (c) => c.toUpperCase()), q: m[2] } : null; }
  function skAcad(it) { // a lesson question as a drill: never without its own task
    const sp = it.t === "x" ? skSplit(it.q) : null;
    if (sp && /^add an? (tilde|accent)/i.test(sp.ins)) { const w = (/^\s*([a-záéíóúüñ]+)\s*→/i.exec(sp.q) || [])[1], ans = String(it.a[0]).trim();
      if (w && ans) { const plain = ans.normalize("NFD").replace(/[\u0301]/g, "").normalize("NFC"), syl = skSyl(plain), k = skStress(plain), AC = { a: "á", e: "é", i: "í", o: "ó", u: "ú" };
        let tild = ans; if (ans === plain) { const sk = syl[k] || "", m = sk.match(/[aeo]/) || sk.match(/[iu]/); if (m) { syl[k] = sk.slice(0, m.index) + AC[m[0]] + sk.slice(m.index + 1); tild = syl.join(""); } }
        if (tild !== plain) return { type: "gap", q: "Which spelling is right?", word: w, ans, opts: [plain, tild].sort(() => 0.5 - Math.random()), why: it.why, it, ins: "Accent or no accent?" }; } }
    if (sp) it = Object.assign({}, it, { q: sp.q, ins: sp.ins });
    const sm = /stressed syllable of\s+«?([a-záéíóúüñ]+)»?/i.exec(it.q) || (/stressed syllable/i.test(it.ins || "") && /^\s*«?([a-záéíóúüñ]+)»?\s*(:?\s*_{2,})?\s*$/i.exec(it.q));
    if (it.t === "x" && sm) { const w = sm[1].toLowerCase(), syl = skSyl(w), k = syl.indexOf(String(it.a[0]).trim().toLowerCase()); if (syl.length > 1 && k >= 0) return { type: "stress", w, syl, k, why: it.why, it }; }
    if (it.t === "x" && !/_{2,}|…/.test(it.q)) { const w = String(it.q).trim().toLowerCase(), syl = skSyl(w), k = syl.indexOf(String(it.a[0]).trim().toLowerCase());
      if (/^[a-záéíóúüñ]+$/.test(w) && syl.length > 1 && k >= 0) return { type: "stress", w, syl, k, why: it.why, it };
      if (!it.ins) return null; }
    return { type: "acad", it };
  }
  function skGen(T, si, r) { // candidates for one subsection, by stage
    const P = SK_P[T.lvl], s = T.secs[si], C = { R: [], S: [], P: [] };
    // v296: every drill records whether its material is this subsection's own (d.own); skPick fills a card from own drills first,
    // so «Check yourself» after a subsection practises THAT subsection (≥ 60 % own, measured by window.__sk.audit()).
    const sents = s.sents.filter((e) => skOkSent(e[0], T.lvl)), others = T.allSents.filter((e) => !sents.includes(e)), pool = sents.length >= 2 ? sents : sents.concat(skShuf(others, r).slice(0, 3 - sents.length));
    const ownW = s.words.length >= 4, words = (ownW ? s.words.map((w) => [skClean(w[0]), skClean(w[1])]) : skSecWords(T, s)).filter((w) => w[0].length >= 2 && skN(w[0]) !== skN(w[1])), ownV = s.vocab.length >= 3, vocab = ownV ? s.vocab : [].concat(...T.secs.map((x) => x.vocab));
    const ownWd = ownW || (words.own === true), add = (st, d, own) => { if (!d) return; d.own = !!own; C[st].push(d); };
    if (words.length >= 5) add("R", { type: "match", pairs: skShuf(words, r).slice(0, 5) }, ownWd);
    if (words.length >= 4) { const w = skShuf(words, r), seen = new Set(), o = w.filter((x) => { const k = String(x[1]).trim().toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); // v343: two words with the same English (¿Cómo estás? / ¿Cómo está usted?) gave two equal options
      if (o.length >= 4) add("R", { type: "hearmean", say: o[0][0], ans: o[0][1], opts: skShuf([o[0][1], o[1][1], o[2][1], o[3][1]], r) }, ownWd); }
    pool.slice(0, 3).forEach((e, k) => { const own = sents.includes(e); const seenO = new Set([skN(e[0]), skN(e[1])]), o = skShuf(T.allSents.filter((x) => x !== e), r).filter((x) => { const a = skN(x[0]), b = skN(x[1]); if (seenO.has(a) || seenO.has(b)) return false; seenO.add(a); seenO.add(b); return true; });
      if (o.length >= 2) add("R", { type: k % 2 ? "meaning" : "hearpick", say: e[0], show: e[0], ans: k % 2 ? e[1] : e[0], opts: skShuf(k % 2 ? [e[1], o[0][1], o[1][1]] : [e[0], o[0][0], o[1][0]], r), en: e[1] }, own);
      add("S", P.typed && T.lvl >= "b2" && k ? null : { type: "tiles", s: e, extra: skShuf(skWords((o[0] || e)[0].replace(/[.!?¿¡,]/g, "").toLowerCase()), r).filter((x) => !skWords(e[0].toLowerCase()).includes(x)).slice(0, P.extra) }, own);
      if (!/\s[A-ZÁÉÍÓÚÑ]/.test(e[0])) add("P", { type: "dict", s: e }, own); if (P.typed) add("P", { type: "translate", s: e, alts: e.alts || [e[0]] }, own); add("P", { type: "say", s: e }, own); });
    const vw = skShuf(vocab.filter((w) => skSyl(w).length >= 2), r);
    // v298: «Which word do you hear?» uses REAL words whose stress changes the meaning (papa / papá, hablo / habló): phone voices say
    // them properly (made-up wrong stresses such as «trabájar» were garbled or read letter by letter)
    { const txt = skN((s.text || "") + " " + vocab.join(" ")), lvOk = SK_PAIRS.filter((x) => x[0] <= T.lvl), mine = lvOk.filter((x) => x[1].some((v) => new RegExp("(^|[^a-z])" + skN(v[0]) + "([^a-z]|$)").test(txt)));
      const pr = (mine.length ? skShuf(mine, r) : skShuf(lvOk, r))[0]; if (pr) { const k = Math.floor(r() * pr[1].length); add("R", { type: "whichsound", pair: pr[1], k, q: "🔊 Which word do you hear? (" + pr[1].map((x) => x[0]).join(" / ") + ")" }, mine.length > 0); } }
    if (vw.length >= 4) { const bad = skMisspell(vw[1], r); if (bad) add("R", { type: "misspell", words: skShuf([bad].concat(vw.slice(2, 5)), r), bad, good: vw[1] }, ownV); }
    if (vw[2]) { const w = vw[2].toLowerCase(), syl = skSyl(w), alts = skSylAlts(w, syl, r); if (alts.length >= 2) { const opts = skShuf([syl.join(" · ")].concat(alts.slice(0, 2)), r); add("S", { type: "syll", w, syl, opts, ans: syl.join(" · ") }, ownV); } }
    if (vw[3]) add("S", { type: "stress", w: vw[3].toLowerCase(), syl: skSyl(vw[3].toLowerCase()), k: skStress(vw[3].toLowerCase()) }, ownV);
    s.tables.forEach((b) => { const PR = /^(yo|tú|él|nosotros|vosotros|ellos)(\/as|\/a| \/|$|,| )/i, INF = /^[a-záéíóúñ]+(ar|er|ir|ír)(se)?(\s*\(.*\))?$/i; const rows = (b.rows || []).filter((row) => PR.test(row[0] || "") && !(window.__pxVosDrop && window.__pxVosDrop(row[0], T.title))), h = b.h || [];
      skShuf(rows, r).slice(0, 2).forEach((row) => { const ci = 1 + Math.floor(r() * (row.length - 1)), form = String(row[ci] || "").split(/[\/·,(]/)[0].trim();
        if (form && skWords(form).length <= 3 && h[ci] && INF.test(String(h[ci]).trim()) && /^[a-záéíóúñ ]+$/i.test(form) && !/^(he|has|ha|hemos|habéis|han)$/i.test(form)) add("S", skConjItem(T, b, h[ci], row[0], form), true); }); });
    // v296: material of the subsection itself — Spanish example sentences inside its grammar tables (listen & build, dictation,
    // say it) and «wrong → right» pairs from its common-mistakes list (spot the mistake)
    if (sents.length < 2) skTabSents(s).slice(0, 3 - Math.min(sents.length, 2)).forEach((x, k) => { const e = [x, ""];
      add("S", { type: "tiles", s: e, extra: [], nw: 1 }, true); if (!/\s[A-ZÁÉÍÓÚÑ]/.test(x)) add("P", { type: "dict", s: e, nw: 1 }, true); if (k < 2) add("P", { type: "say", s: e, nw: 1 }, true); });
    skPits(s).slice(0, 4).forEach((x) => add("S", { type: "spotfix", opts: skShuf([x.bad, x.good], r), ans: x.good, bad: x.bad, why: x.why, hint: x.title, nw: 1 }, true));
    const xs = s.items.filter((it) => it.t === "x"); xs.slice(0, 3).forEach((it) => { if (!/_{2,}|…/.test(it.q)) { const d = skAcad(it); if (d) add(d.type === "stress" ? "S" : "P", d, true); return; }
      const hint = /\(([^()]*\/[^()]*)\)\s*\.?$/.exec(it.q), ch = hint ? hint[1].split("/").map((x) => x.trim()).filter(Boolean) : [];
      if (ch.length >= 2 && ch.length <= 4 && ch.some((x) => skNA(x) === skNA(it.a[0]))) add("S", { type: "gap", q: it.q.replace(hint[0], "").trim(), ans: ch.find((x) => skNA(x) === skNA(it.a[0])), alts: it.a, opts: skShuf(ch, r), why: it.why, it }, true);
      else { const d = skAcad(it); if (d) add(d.type === "stress" ? "S" : "P", d, true); } });
    s.items.filter((it) => it.t !== "x").slice(0, 4).forEach((it) => add(it.t === "mc" ? "S" : "P", { type: "acad", it }, true));
    return C;
  }
  function skPick(C, n, r, canMic) { // recognise → structure → produce, varied, at most 2 of a type; this subsection's own material first
    const ownN = ["R", "S", "P"].reduce((a, st) => a + C[st].filter((d) => d.own && (canMic || d.type !== "say")).length, 0);
    if (ownN >= 3) { const A = {}; ["R", "S", "P"].forEach((st) => (A[st] = C[st].filter((d) => d.own)));
      const out = skPick0(A, n, r, canMic, true), offMax = Math.floor(out.length * 2 / 3), off = { R: C.R.filter((d) => !d.own), S: C.S.filter((d) => !d.own), P: C.P.filter((d) => !d.own) };
      if (out.length < n && offMax > 0) skPick0(off, Math.min(n, out.length + offMax), r, canMic, true, out);
      return out; }
    return skPick0(C, n, r, canMic);
  }
  function skPick0(C, n, r, canMic, loose, out0) {
    const out = out0 || [], cnt = {}; out.forEach((d) => (cnt[d.type] = (cnt[d.type] || 0) + 1)); const take = (st, k) => { const L = skShuf(C[st].filter((d) => (canMic || d.type !== "say") && !out.includes(d)), r); for (const d of L) { if (out.length >= n || k <= 0) break; if ((cnt[d.type] || 0) >= (loose ? (d.type === "acad" ? 4 : 3) : 2)) continue; if (out.length && out[out.length - 1].type === d.type && !(loose && d.type === "acad")) continue; out.push(d); cnt[d.type] = (cnt[d.type] || 0) + 1; k--; } };
    const q = Math.max(2, Math.round(n / 3)); take("R", q); take("S", q); take("P", n - out.length); take("S", n - out.length); take("R", n - out.length);
    return out;
  }
  function skBank(id, si, seed) { // the drills for one subsection (deterministic for a seed)
    const T = skTopic(id); if (!T || !T.secs[si]) return [];
    const r = skRng(skHash(id + "|" + si + "|" + (seed || 0))), C = skGen(T, si, r), n = SK_P[T.lvl].n;
    return skPick(C, n, r, seed === "bank" ? true : skCanMic()).map((d) => Object.assign(d, { src: id, si, lvl: T.lvl }));
  }
  function skCanMic() { return !!(typeof SR !== "undefined" && SR) || !!window.AndroidRec; }
  async function skExam(lv) { if (SKX[lv] !== undefined) return SKX[lv]; try { const r = await fetch("examdata/" + lv + ".json"); SKX[lv] = r.ok ? await r.json() : null; } catch (e) { SKX[lv] = null; } return SKX[lv]; }
  async function skReview(id, seed) { // end of chapter: academic questions + skill drills from every subsection + DELE micro-tasks that grow with the level
    const T = skTopic(id); if (!T) return []; const r = skRng(skHash(id + "|review|" + (seed || 0))), P = SK_P[T.lvl], li = SK_LV.indexOf(T.lvl), out = [];
    const acad = skShuf(T.secs.flatMap((s) => s.items), r).map(skAcad).filter(Boolean).slice(0, 5 + Math.min(li, 3));
    const skills = skShuf(T.secs.map((_, si) => skGen(T, si, r)).flatMap((C) => C.R.concat(C.S, C.P)).filter((d) => d.type !== "acad" && (skCanMic() || d.type !== "say")), r);
    const used = {}; const sk = skills.filter((d) => { used[d.type] = (used[d.type] || 0) + 1; return used[d.type] <= 1; }).slice(0, 5);
    const bites = [], L = (typeof LISTEN !== "undefined" ? LISTEN : []).filter((x) => x.lvl === T.lvl && x.q && x.q.length);
    const rd = skShuf(L.filter((x) => x.cat === "reading"), r)[0], ls = skShuf(L.filter((x) => x.cat !== "reading"), r)[0];
    const para = (x) => (x.paras || []).map((p) => (p.s || []).map((s) => s[0]).join(" ")).join("\n\n");
    if (rd) bites.push({ type: "readq", title: rd.t, text: para(rd), q: rd.q[0][0], opts: rd.q[0][1], c: rd.q[0][2] });
    if (ls) bites.push({ type: "lisq", title: ls.t, say: para(ls), q: ls.q[0][0], opts: ls.q[0][1], c: ls.q[0][2] });
    const D = await skExam(T.lvl); if (D && D.exams && D.exams.length) { const e = D.exams[Math.floor(r() * D.exams.length)];
      // reading: a multiple-choice question with its own options, shown with the whole text(s) of the task
      const lt = skShuf((e.lectura || []).filter((t) => t.texts && (t.q || []).some((q) => Array.isArray(q.o) && Number.isInteger(q.a))), r)[0];
      if (lt) { const qs = lt.q.filter((q) => Array.isArray(q.o) && Number.isInteger(q.a)), q = qs[Math.floor(r() * qs.length)];
        const txt = (lt.texts || []).map((x) => (x.h ? x.h + "\n" : "") + (x.b || "")).join("\n\n");
        if (txt.length < (li < 2 ? 1400 : 3200)) bites.push({ type: "exread", task: lt.t, ins: lt.en || lt.ins, text: txt, q: /^\(?\d+\)?\.?$/.test(String(q.q).trim()) ? "Which option fits gap " + String(q.q).trim() + "?" : q.q, opts: q.o, c: q.a }); }
      // listening: one message and its own question (tasks made of short separate messages), never a question about audio that isn't played
      const at = skShuf((e.auditiva || []).filter((t) => t.audio && t.q && t.q.length && t.q.every((q) => Array.isArray(q.o)) && t.audio.length === t.q.length * 2), r)[0];
      if (at) { const k = Math.floor(r() * at.q.length); bites.push({ type: "exlisten", task: at.t, ins: at.en || at.ins, say: at.audio.slice(2 * k, 2 * k + 2).join(" "), q: at.q[k].q, opts: at.q[k].o, c: at.q[k].a }); } }
    const W = (typeof WTASKS !== "undefined" ? WTASKS : []).filter((w) => w.lvl === T.lvl), w = skShuf(W, r)[0];
    if (w && li >= 1) { const pts = (w.points || []).slice(0, Math.min(w.points.length, 1 + li)); bites.push({ type: "exwrite", task: w.es, en: w.en, pts, min: [0, 15, 30, 45, 60, 80][li], phrases: (w.phrases || []).slice(0, 4) }); }
    const SPK = (typeof VOICE !== "undefined" ? VOICE.speaking || [] : []).filter((x) => x.lvl === T.lvl), sp = skShuf(SPK, r)[0];
    if (sp && li >= 2 && skCanMic()) bites.push({ type: "exspeak", task: sp.task, prompt: sp.prompt, points: sp.points || [], min: Math.max(15, Math.round((sp.minWords || 40) * 0.5)) });
    const pri = ["exread", "exlisten", "exwrite", "exspeak", "lisq", "readq"], B = pri.map((t) => bites.find((x) => x.type === t)).filter(Boolean); if (!B.some((x) => x.type === "exlisten")) { const i = B.findIndex((x) => x.type === "lisq"); if (i > 1) B.splice(1, 0, B.splice(i, 1)[0]); }
    out.push(...acad.slice(0, 3), ...sk.slice(0, 2), ...acad.slice(3), ...sk.slice(2), ...B.slice(0, P.bites));
    return out.map((d) => Object.assign(d, { src: id, si: "review", lvl: T.lvl }));
  }
  /* ---- cards shown in the lesson ---- */
  const SK_SKW = { lis: "listening", oex: "speaking", pro: "pronunciation", wex: "spelling", gra: "grammar", voc: "vocabulary", rea: "reading" };
  function skCard(id, si) { const b = skBank(id, si, 1); if (!b.length) return "";
    const mins = Math.max(1, Math.round(b.reduce((n, d) => n + SK_T[d.type][3], 0))), st = ((S.sk || {})[id + "|" + si]) || null, w = {};
    b.forEach((d) => Object.entries(SK_T[d.type][2]).forEach(([c, v]) => SK_SKW[c] && (w[c] = (w[c] || 0) + v)));
    const skills = Object.entries(w).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([c]) => SK_SKW[c]).join(", ");
    return '<aside class="qchk sk-card' + (st ? " is-done" : "") + '" aria-label="Check yourself' + (st ? " (done)" : "") + '"><div class="sk-txt"><b>Check yourself</b>' + (st ? (window.__doneTag ? window.__doneTag("Done · " + st.last + "/" + st.n) : "") : "") + '<small>' + b.length + " drills · ~" + mins + " min · " + skills + '</small></div><a class="btn primary small" data-act="sk-go" href="#ejercicios/' + esc(id) + "/" + si + '">' + (st ? "Again" : "Practise") + "</a></aside>"; }
  function skMastery(id) { const sv = (S.pr || {})[id]; if (!sv || !sv.n) return { done: 0, n: 0, ok: false }; const done = (sv.res || []).filter(Boolean).length; return { done, n: sv.n, ok: done >= sv.n }; }
  function skReviewCard(id) { const T = skTopic(id); if (!T) return ""; const st = ((S.sk || {})[id + "|review"]) || null, m = skMastery(id), lock = !m.ok && !st, pc = m.n ? Math.round((100 * m.done) / m.n) : 0;
    return '<aside class="sk-chal' + (lock ? " sk-lock" : "") + '" data-skrev="' + esc(id) + '"><div class="sk-chal-ic" aria-hidden="true">🏆</div><div class="sk-chal-b"><p class="sk-chal-k">Chapter challenge' + (st && window.__doneTag ? " " + window.__doneTag("Done · " + st.last + " / " + st.n) : "") + '</p><h3>Put the whole chapter to the test</h3>' +
      '<p class="small">Questions from every part, listening and speaking drills, and DELE-style exam tasks.' + (st ? " Last score: <b>" + st.last + " / " + st.n + "</b>." : "") + "</p>" +
      (lock ? '<div class="sk-chal-prog" role="progressbar" aria-label="Mastery progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pc + '"><i style="width:' + pc + '%"></i></div><p class="small sk-chal-l">🔒 Unlocks when you finish the Mastery exercises' + (m.n ? " (" + m.done + " of " + m.n + ")" : "") + ' · <a class="sk-anyway" data-act="sk-go" href="#ejercicios/' + esc(id) + '/review">start anyway</a></p>'
        : '<a class="btn primary sk-chal-go" data-act="sk-go" href="#ejercicios/' + esc(id) + '/review">' + (st ? "Take the challenge again" : "Start the challenge") + " ›</a>") + "</div></aside>"; }
  // the challenge unlocks as soon as the Mastery exercises are finished
  document.addEventListener("click", (e) => { if (!e.target.closest || !e.target.closest("#runner")) return; setTimeout(() => document.querySelectorAll("[data-skrev]").forEach((c) => { const id = c.dataset.skrev, h = skReviewCard(id); if (h && c.outerHTML !== h) c.outerHTML = h; }), 400); });
  /* ---- come back to exactly where you were in the lesson ---- */
  function skMark(a) { try { const card = a.closest(".sk-card"), m = /^#ejercicios\/([a-z0-9-]+)\/(\d+|review)$/.exec(a.getAttribute("href") || ""); if (!m) return;
    sessionStorage.setItem("sk-ret", JSON.stringify({ h: "#" + m[1], si: m[2], off: card ? card.getBoundingClientRect().top : 120, y: scrollY })); } catch (e) {} }
  function skRestore() { let R = null; try { R = JSON.parse(sessionStorage.getItem("sk-ret") || "null"); } catch (e) {} if (!R || location.hash !== R.h) return;
    const go = () => { const a = document.querySelector('#app .sk-card a[href="#ejercicios/' + R.h.slice(1) + "/" + R.si + '"]'); if (a && document.body.classList.contains("paged") && window.__lf) { window.__lf.showEl(a.closest(".sk-card")); return; } if (a) { const c = a.closest(".sk-card"); scrollTo(0, Math.max(0, c.getBoundingClientRect().top + scrollY - R.off)); } else scrollTo(0, R.y || 0); };
    [60, 250, 600].forEach((t) => setTimeout(go, t)); setTimeout(() => { try { sessionStorage.removeItem("sk-ret"); } catch (e) {} }, 700); }
  addEventListener("hashchange", () => { if (!/^#ejercicios/.test(location.hash)) skRestore(); });
  /* ---- the player ---- */
  async function skStart(id, si) {
    const seed = Date.now() % 100000; let list = si === "review" ? await skReview(id, seed) : skBank(id, +si, seed);
    if (!list.length) { app.innerHTML = '<div class="stack"><h1>No drills here yet</h1><p><a href="#ejercicios">All drills</a></p></div>'; return; }
    const T = skTopic(id);
    try { const R = JSON.parse(sessionStorage.getItem("sk-ret") || "null"); if (R && R.h === "#" + id) { R.si = String(si); sessionStorage.setItem("sk-ret", JSON.stringify(R)); } else sessionStorage.setItem("sk-ret", JSON.stringify({ h: "#" + id, si: String(si), off: 140 })); } catch (e) {}
    SK = { id, si, list, i: 0, ok: 0, first: 0, st: {}, retry: [], done: {}, T, outs: skOutcomes(T, si === "review" ? null : T.secs[+si]), t0: Date.now() };
    skRender();
  }
  async function skSkillStart(comp, lv) { // a mixed session for one skill at a level, from every lesson of the level
    const L = LV[lv]; if (!L) return; const r = skRng(Date.now() % 100000), all = [];
    const words = [];
    L.units.forEach((u, i) => { const id = lv + "-u" + (i + 1), T = skTopic(id); if (!T) return; T.allWords.forEach((w) => words.push([w[0], w[1], id])); T.secs.forEach((_, si) => { const C = skGen(T, si, r); C.R.concat(C.S, C.P).forEach((d) => all.push(Object.assign(d, { src: id, si, lvl: lv }))); }); });
    skAccents(words, r).forEach((d) => all.push(Object.assign(d, { lvl: lv })));
    let list = skShuf(all.filter((d) => (SK_T[d.type][2][comp] || 0) >= 0.5 && (skCanMic() || d.type !== "say")), r);
    const seen = {}; list = list.filter((d) => { const k = skKey(d); if (seen[k]) return false; seen[k] = 1; return true; }).slice(0, 10);
    SK = { id: "skill-" + comp, si: lv, list, i: 0, ok: 0, first: 0, st: {}, retry: [], done: {}, T: { title: SK_SKILL[comp][0] + " · " + lv.toUpperCase(), link: "#ejercicios", lvl: lv }, outs: [], t0: Date.now() };
    if (!list.length) { app.innerHTML = '<div class="stack"><h1>No drills for this skill yet</h1><p><a href="#ejercicios">All drills</a></p></div>'; return; }
    skRender();
  }
  /* v223: skill questions live inside the Quick drill. skPool gives a level's questions (one skill, or "mix");
     skEmbed runs one question in the drill's own frame and hands the result back. */
  /* v354: «Accent or no accent?» from the level's own words (the lessons had three such questions, so every drill showed «canción»).
     A word with a tilde → its bare spelling as the wrong option; a word that needs none → a wrong tilde on its stressed syllable.
     Words whose bare form is also a word (papá/papa, está/esta) are left to «Which word do you hear?». */
  function skAccents(words, r) { const AC = { a: "á", e: "é", i: "í", o: "ó", u: "ú" }, bare = (x) => x.normalize("NFD").replace(/\u0301/g, "").normalize("NFC");
    const have = new Set(words.map((w) => skNA(w[0]).replace(/^(el|la|los|las|un|una) /, ""))), seen = new Set(), out = []; let VF = null; try { VF = window.__verbForms && window.__verbForms(); } catch (e) {}
    const real = (x) => have.has(x) || (VF ? VF.has(x) : /[oae]$/.test(x)) || /^(papa|mama|ingles|solo|aun|como|donde|cuando|que|quien|cual|cuanto|este|esta|ese|esa|aquel)$/.test(x);
    skShuf(words.slice(), r).forEach((w) => { const es = String(w[0]).replace(/^(el|la|los|las|un|una) /i, "").trim().toLowerCase(); if (!/^[a-záéíóúüñ]{4,14}$/.test(es) || seen.has(es)) return;
      const plain = bare(es), syl = skSyl(plain); if (syl.length < 2) return; seen.add(es); let right = es, wrong;
      if (es !== plain) { if (real(plain)) return; wrong = plain; }
      else { if (out.filter((d) => d.nt).length > out.length / 2 || (VF ? VF.has(plain) : /[oae]$/.test(plain)) || /^(papa|mama|ingles|solo|aun|como|donde|cuando|que|quien|cual|cuanto|este|esta|ese|esa|aquel|termino|numero|publico|practico|medico|calculo|deposito|transito)$/.test(plain)) return; const k = skStress(plain), sk = syl[k] || "", m = sk.match(/[aeo]/) || sk.match(/[iu]/); if (!m) return; const s2 = syl.slice(); s2[k] = sk.slice(0, m.index) + AC[m[0]] + sk.slice(m.index + 1); wrong = s2.join(""); }
      const sy = skSyl(right), st = skStress(right), said = sy.map((x, k) => (k === st ? x.toUpperCase() : x)).join("-"), k0 = skStress(plain);
      const why = es !== plain ? "Said " + said + ". Without the tilde the stress would fall on «" + skSyl(plain)[k0] + "», so «" + right + "» needs one." : "Said " + said + ": the normal rule already puts the stress there, so no tilde.";
      out.push({ type: "gap", q: "Which spelling is right?", word: right, ans: right, opts: skShuf([right, wrong], r), why, ins: "Accent or no accent?", en: w[1], src: w[2], si: 0, nt: es === plain ? 1 : 0 }); });
    return out.slice(0, 60); }
  /* v457 ear training (tools/LEARNING_RESEARCH.md): real word pairs that differ in ONE sound English ears merge, heard in the app's two Spanish
     voices (two train as well as six), one of two words, told at once whether it was right, and a miss plays both words and comes back in the
     other voice. [key, name, what to listen for, pairs]. No pair may rely on z / c against s: Latin America says them the same. */
  const SK_EAR = [
    ["rr", "r or rr", "One quick tap is «r», like the 'tt' in American 'butter'. A roll of several taps is «rr».", [["pero", "but", "perro", "dog"], ["caro", "expensive", "carro", "car"], ["coro", "choir", "corro", "I run"], ["cero", "zero", "cerro", "hill"], ["para", "for", "parra", "grapevine"], ["ahora", "now", "ahorra", "he/she saves"], ["foro", "forum", "forro", "lining"], ["enterado", "informed", "enterrado", "buried"]]],
    ["dr", "d or r", "Between vowels «d» is soft, like the 'th' in 'this'. «r» is one quick tap.", [["todo", "everything", "toro", "bull"], ["cada", "each", "cara", "face"], ["codo", "elbow", "coro", "choir"], ["seda", "silk", "sera", "large basket"], ["mudo", "mute", "muro", "wall"], ["lodo", "mud", "loro", "parrot"], ["duda", "doubt", "dura", "hard"], ["mida", "measure (subj.)", "mira", "he/she looks"]]],
    ["vow", "One vowel changes", "Spanish vowels are short and always clear. None of them fades to 'uh'.", [["peso", "weight", "piso", "floor"], ["mesa", "table", "misa", "mass (church)"], ["hambre", "hunger", "hombre", "man"], ["pelo", "hair", "palo", "stick"], ["copa", "wine glass", "capa", "cape"], ["bota", "boot", "beta", "beta"], ["pera", "pear", "para", "for"], ["tela", "cloth", "tila", "lime-blossom tea"]]],
    ["end", "The ending", "The last vowel tells you who, or which one. Wait for it.", [["hablo", "I speak", "habla", "he/she speaks"], ["trabaja", "he/she works", "trabajo", "I work"], ["amigo", "friend (m.)", "amiga", "friend (f.)"], ["comemos", "we eat", "comimos", "we ate"], ["salgo", "I go out", "salga", "go out (subj.)"], ["vive", "he/she lives", "vivo", "I live"], ["hijos", "sons, children", "hijas", "daughters"], ["compra", "he/she buys", "compre", "buy (subj.)"]]],
    ["dip", "One vowel or two", "Two vowels glide together in one beat: «ei» sounds like 'ay' in 'day'. A lone «e» does not glide.", [["pena", "shame, sorrow", "peina", "he/she combs"], ["reno", "reindeer", "reino", "kingdom"], ["vente", "come here (tú)", "veinte", "twenty"], ["le", "to him/her", "ley", "law"], ["cuota", "fee", "cota", "height mark"]]],
    ["ny", "n or ñ", "«ñ» is one sound, close to the 'ny' in 'canyon'.", [["cana", "grey hair", "caña", "cane"], ["una", "a, one", "uña", "fingernail"], ["sonar", "to ring", "soñar", "to dream"], ["pena", "sorrow", "peña", "rock, crag"], ["campana", "bell", "campaña", "campaign"], ["cuna", "cradle", "cuña", "wedge"], ["mono", "monkey", "moño", "bun (hair)"], ["ordenar", "to put in order", "ordeñar", "to milk"]]],
    ["stop", "p t c or b d g", "Spanish «p, t, c» come with no puff of air, so to English ears they can sound like «b, d, g».", [["peso", "weight", "beso", "kiss"], ["pino", "pine tree", "vino", "wine"], ["pata", "paw", "bata", "dressing gown"], ["tía", "aunt", "día", "day"], ["tos", "cough", "dos", "two"], ["coma", "comma", "goma", "rubber"], ["cama", "bed", "gama", "range"], ["cata", "wine tasting", "gata", "cat (f.)"]]],
    ["str", "Where the stress falls", "One syllable is stronger. When it moves, the meaning moves with it.", [["hablo", "I speak", "habló", "he/she spoke"], ["papa", "potato", "papá", "dad"], ["esta", "this (f.)", "está", "is (estar)"], ["trabajo", "I work", "trabajó", "he/she worked"], ["compro", "I buy", "compró", "he/she bought"], ["llego", "I arrive", "llegó", "he/she arrived"], ["sabana", "savannah", "sábana", "bed sheet"], ["cambio", "I change", "cambió", "he/she changed"]]]];
  const skEarSt = () => (S.ear = S.ear || {}), skEarOf = (k) => skEarSt()[k] || { n: 0, e: 0.5, t: 0 };
  /* a set of 12: the two sounds that need it most (new or weakest) and one to keep fresh, four each, mixed; never the same pair twice */
  function skEar(lv) { const now = Date.now(), need = (c) => { const x = skEarOf(c[0]); return (x.n ? (1 - x.e) * 2 + Math.min(1, (now - x.t) / 6048e5) : 1.15) + Math.random() * 0.15; };
    const by = SK_EAR.slice().sort((a, b) => need(b) - need(a)), old = by.slice(2).filter((c) => skEarOf(c[0]).n).sort((a, b) => skEarOf(a[0]).t - skEarOf(b[0]).t)[0], C = by.slice(0, 2).concat([old || by[2]]);
    const L = C.map((c) => { const v0 = Math.random() < 0.5 ? 0 : 1; return skShuf(c[3], Math.random).slice(0, 4).map((p, i) => ({ type: "whichsound", ear: c[0], pair: [[p[0], p[1]], [p[2], p[3]]], k: Math.random() < 0.5 ? 0 : 1, v: (v0 + i) % 2, lvl: lv })); });
    const out = []; for (let i = 0; i < 4; i++) skShuf(L.map((x) => x[i]), Math.random).forEach((d) => out.push(d)); return out; }
  function skEarDone(d, ok) { const M = skEarSt(), x = M[d.ear] = Object.assign({}, skEarOf(d.ear)); x.n++; x.e = Math.round((x.e * 0.85 + (ok ? 0.15 : 0)) * 1000) / 1000; x.t = Date.now(); try { save(); } catch (e) {}
    const Q = window.__qd && window.__qd(), i = Q ? Q.i : -1; if (!ok && !d.again && Q && Q.ex && Q.ex[i] && Q.ex[i].d) Q.ex.splice(Math.min(i + 4, Q.ex.length), 0, { t: "sk", d: Object.assign({}, d, { again: 1, v: 1 - d.v, k: Math.random() < 0.5 ? 0 : 1 }) });
    if (!ok) { const P = d.pair; setTimeout(() => { if (SK && SK.st.res) skSay([P[d.k][0], P[1 - d.k][0]], false, d.v); }, 700); } }
  const skEarBtn = (w, en, v) => '<button class="btn small" data-act="sk-play" data-t="' + esc(w) + '" data-vo="' + v + '">🔊 ' + esc(w) + "</button> " + esc(en);
  const skEarWhy = (d) => { const c = SK_EAR.find((x) => x[0] === d.ear), P = d.pair, x = P[d.k], y = P[1 - d.k]; return "You heard <b>«" + esc(x[0]) + "»</b>. " + c[2].replace(/«([^»]+)»/g, "<b>$1</b>") + '<span class="sk-earb">' + skEarBtn(x[0], x[1], d.v) + "</span>" + '<span class="sk-earb">' + skEarBtn(y[0], y[1], d.v) + "</span>"; };
  function skPool(lv, comp) { const L = LV[lv]; if (!L) return []; const r = skRng(Date.now() % 100000), all = [], words = [];
    L.units.forEach((u, i) => { const id = lv + "-u" + (i + 1), T = skTopic(id); if (!T) return; T.allWords.forEach((w) => words.push([w[0], w[1], id])); T.secs.forEach((_, si) => { const C = skGen(T, si, r); C.R.concat(C.S, C.P).forEach((d) => all.push(Object.assign(d, { src: id, si, lvl: lv }))); }); });
    skAccents(words, r).forEach((d) => all.push(Object.assign(d, { lvl: lv })));
    let list = skShuf(all.filter((d) => SK_T[d.type] && !/^ex|^readq|^lisq/.test(d.type) && (comp === "mix" || (SK_T[d.type][2][comp] || 0) >= 0.5) && (skCanMic() || d.type !== "say")), r);
    const seen = {}; return list.filter((d) => { const k = skKey(d); if (seen[k]) return false; seen[k] = 1; return true; }); }
  /* v354: one key per real question (the old key — type + s/w/say/q — made every «Which spelling is right?» the same question,
     so a level's pool kept ONE accent item and the mixed drill showed it every time: «canción»). Volatile fields left out. */
  function skKey(d) { const o = {}; Object.keys(d || {}).sort().forEach((k) => { if (/^(src|si|lvl|it|own|why|ins|from)$/.test(k)) return; let v = d[k];
      if (k === "opts" && Array.isArray(v)) v = v.map((x) => JSON.stringify(x)).sort(); o[k] = v; }); return d.type + ":" + JSON.stringify(o).slice(0, 400); }
  // v316: My mistakes replays the saved exercises themselves, in this same frame
  function skRun(list, T) { SK = { id: "errores", si: (list[0] && list[0].lvl) || "a1", list: list.map((d) => Object.assign({}, d)), i: 0, ok: 0, first: 0, st: {}, retry: [], done: {}, T: Object.assign({ title: "My mistakes", link: "#errores", lvl: (list[0] && list[0].lvl) || "a1" }, T || {}), outs: [], t0: Date.now(), mx: 1 }; skRender(); scrollTo(0, 0); }
  function skEmbed(d, qd) { SK = { id: "drill", si: d.lvl, list: [d], i: 0, ok: 0, first: 0, st: {}, retry: [], done: {}, T: { title: "Quick drill", link: "#drill", lvl: d.lvl }, outs: [], t0: Date.now(), qd }; skRender(); scrollTo(0, 0); }
  const skBtn = (act, label, extra) => '<button class="btn' + (extra || "") + '" data-act="' + act + '">' + label + "</button>";
  const skPlay = (t, slow) => '<button class="drplay' + (slow ? " sm" : "") + '" data-act="sk-play" data-t="' + esc(t) + '"' + (slow ? ' data-slow="1"' : "") + ' aria-label="' + (slow ? "Play slowly" : "Play") + '">' + (slow ? "🐢" : "🔊") + "</button>";
  function skRender() {
    document.body.classList.add("no-tabs");
    if (!SK) return; const total = SK.list.length;
    if (SK.i >= total) { if (SK.qd) { const q = SK.qd, ok = SK.first > 0; SK = null; q.done(ok); return; } return skEnd(); }
    // v318: a missed exam question opens the real exam task (index.html exRedo); it calls back when Next is tapped
    { const d0 = SK.list[SK.i]; if (d0 && d0.type === "exredo") { const S0 = SK, i0 = SK.i, go = (ok) => { if (SK !== S0 || SK.i !== i0) return; if (ok === true) { SK.first++; SK.ok++; } SK.i++; SK.st = {}; skRender(); scrollTo(0, 0); };
      if (window.__exRedo) window.__exRedo(d0, { pos: SK.i + 1, of: total, link: SK.T.link }, go); else go(null); return; } }
    const d = SK.list[SK.i], st = SK.st, P = SK_P[d.lvl] || SK_P.a1, info = SK_T[d.type];
    const fromLesson = /^#(a1|a2|b1|b2|c1|c2)-u\d+$|^#guia-/.test(SK.T.link || "");
    const top = SK.qd ? SK.qd.head() : '<div class="drtop"><a class="btn small sk-back" href="' + esc(SK.T.link || "#drill") + '" aria-label="Close">' + (SK.mx ? "‹ My mistakes" : fromLesson ? "‹ Lesson" : "‹ Drills") + '</a><span class="drprog"><i style="width:' + Math.round((100 * SK.i) / total) + '%"></i></span><span class="sk-n small">' + (SK.i + 1) + "/" + total + "</span></div>";
    const lab = d.type === "acad" ? (d.it.t === "tr" ? ["🌍", "Translate"] : d.it.t === "fix" ? ["🩹", "Fix the mistake"] : /tilde|accent|syllable|spell|ñ/i.test((d.it.ins || "") + " " + d.it.q) ? ["🔎", "Spelling"] : ["✏️", "Grammar"]) : d.type === "gap" && d.word ? ["🔎", "Spelling"] : [info[1], info[0]];
    const tag = '<p class="sk-tag">' + lab[0] + " " + esc(lab[1]) + (d.retry ? " · <b>again</b>" : "") + "</p>";
    const opts = (list, picked) => '<div class="exopts">' + list.map((o, k) => '<button class="exopt' + (st.res ? (k === st.correct ? " ok" : k === picked ? " no" : "") : "") + '" data-act="sk-pick" data-k="' + k + '"' + (st.res ? " disabled" : "") + ">" + esc(o) + "</button>").join("") + "</div>";
    let body = "", needCheck = true;
    if (d.type === "match") { needCheck = false; st.L = st.L || skShuf(d.pairs.map((_, i) => i), Math.random); st.Rr = st.Rr || skShuf(d.pairs.map((_, i) => i), Math.random); st.done = st.done || [];
      body = '<h2 class="drq">Tap the matching pairs</h2><div class="drmatch"><div>' + st.L.map((i) => '<button class="drtile" data-act="sk-m" data-side="l" data-i="' + i + '"' + (st.done.includes(i) ? " disabled" : "") + (st.sel === "l" + i ? ' aria-pressed="true"' : "") + ">" + esc(d.pairs[i][0]) + "</button>").join("") + "</div><div>" +
        st.Rr.map((i) => '<button class="drtile" data-act="sk-m" data-side="r" data-i="' + i + '"' + (st.done.includes(i) ? " disabled" : "") + (st.sel === "r" + i ? ' aria-pressed="true"' : "") + ">" + esc(d.pairs[i][1]) + "</button>").join("") + "</div></div>"; }
    else if (d.type === "hearmean") { needCheck = false; st.correct = d.opts.indexOf(d.ans); body = '<h2 class="drq">What does it mean?</h2>' + skPlay(d.say) + opts(d.opts, st.picked); }
    else if (d.type === "hearpick") { needCheck = false; st.correct = d.opts.indexOf(d.ans); body = '<h2 class="drq">Which sentence do you hear?</h2><div class="row sk-c">' + skPlay(d.say) + skPlay(d.say, 1) + "</div>" + opts(d.opts, st.picked); }
    else if (d.type === "meaning") { needCheck = false; st.correct = d.opts.indexOf(d.ans); body = '<h2 class="drq">What does this mean?</h2><p class="drsay" lang="es">' + esc(d.show) + "</p>" + opts(d.opts, st.picked); }
    else if (d.type === "whichsound" && d.ear) { needCheck = false; const c = SK_EAR.find((x) => x[0] === d.ear), P = d.pair, w = P[d.k][0]; st.correct = d.k;
      body = '<h2 class="drq">Which word do you hear?</h2><p class="muted small">Ear training · ' + esc(c[1]) + '</p><div class="row sk-c">' + skPlay(w) + skPlay(w, 1) + "</div>" + opts(P.map((x) => x[0] + " — " + x[1]), st.picked); }
    else if (d.type === "whichsound") { needCheck = false; const P = d.pair || [[d.w, ""], [d.wrong || d.w, ""]], k = d.pair ? d.k : 0; st.correct = k;
      body = '<h2 class="drq">Which word do you hear?</h2><p class="muted small">Listen for the stressed syllable — it changes the meaning.</p><div class="row sk-c">' + skPlay(P[k][0]) + skPlay(P[k][0], 1) + "</div>" + opts(P.map((x) => x[0] + (x[1] ? " — " + x[1] : "")), st.picked); }
    else if (d.type === "misspell") { needCheck = false; st.correct = d.words.indexOf(d.bad); body = '<h2 class="drq">Which word is misspelled?</h2>' + opts(d.words, st.picked); }
    else if (d.type === "tiles") { const toks = d.s[0].replace(/[¿¡]/g, "").split(/\s+/); st.pool = st.pool || skShuf(toks.concat(d.extra || []).map((x) => x.replace(/[.!?,;:]$/, "")), Math.random); st.pick = st.pick || [];
      body = (d.s[1] ? '<h2 class="drq">Write this in Spanish</h2><p class="dren">“' + esc(d.s[1]) + "”</p>" : '<h2 class="drq">Listen, then put the words in order</h2><div class="row sk-c">' + skPlay(d.s[0]) + skPlay(d.s[0], 1) + "</div>") + '<div class="drline">' + st.pick.map((k, j) => '<button class="drtile on" data-act="sk-un" data-j="' + j + '"' + (st.res ? " disabled" : "") + ">" + esc(st.pool[k]) + "</button>").join("") + '</div><div class="drbank">' + st.pool.map((x, k) => '<button class="drtile" data-act="sk-tile" data-k="' + k + '"' + (st.pick.includes(k) || st.res ? " disabled" : "") + ">" + esc(x) + "</button>").join("") + "</div>"; }
    else if (d.type === "gap") { needCheck = false; st.correct = d.opts.indexOf(d.ans); body = d.word ? '<h2 class="drq">' + esc(d.ins || "Which spelling is right?") + '</h2><p class="muted small">Listen to where the stress falls, then pick how it is written.</p>' + skPlay(d.ans) + opts(d.opts, st.picked)
        : '<h2 class="drq">Fill the gap</h2><p class="drsay" lang="es">' + blanks(d.q) + "</p>" + opts(d.opts, st.picked); }
    else if (d.type === "spotfix") { needCheck = false; st.correct = d.opts.indexOf(d.ans); body = '<h2 class="drq">Which one is correct?</h2>' + (d.hint && st.picked != null ? '<p class="muted small">' + esc(d.hint) + "</p>" : "") + opts(d.opts, st.picked); } // v323: the mistake's name («ser for states») only after answering — before, it read as a clue to the wrong one
    else if (d.type === "syll" && d.opts) { needCheck = false; st.correct = d.opts.indexOf(d.ans); body = '<h2 class="drq">How does <span lang="es">«' + esc(d.w) + '»</span> split into syllables?</h2>' + skPlay(d.w) + opts(d.opts, st.picked); }
    else if (d.type === "syll") { st.cut = st.cut || []; const L = [...d.w];
      body = '<h2 class="drq">Split into syllables</h2><p class="muted small">Tap between the letters to cut the word.</p><p class="sk-syl" lang="es">' + L.map((c, k) => esc(c) + (k < L.length - 1 ? '<button class="sk-cut' + (st.cut.includes(k + 1) ? " on" : "") + '" data-act="sk-cut" data-k="' + (k + 1) + '"' + (st.res ? " disabled" : "") + ' aria-label="cut after ' + esc(c) + '"></button>' : "")).join("") + "</p>" + skPlay(d.w); }
    else if (d.type === "stress") { needCheck = false; st.correct = d.k; body = '<h2 class="drq">Which syllable is stressed in <span lang="es">«' + esc(d.w) + '»</span>?</h2>' + skPlay(d.w) + '<div class="exopts sk-sylopts">' + d.syl.map((x, k) => '<button class="exopt' + (st.res ? (k === d.k ? " ok" : k === st.picked ? " no" : "") : "") + '" data-act="sk-pick" data-k="' + k + '"' + (st.res ? " disabled" : "") + ">" + esc(x) + "</button>").join("") + "</div>"; }
    else if (d.type === "conj") body = '<h2 class="drq">Conjugate</h2>' + (d.tn ? '<p class="sk-tense"><b>' + esc(d.tn) + '</b> <span lang="es">' + esc(d.tes) + "</span></p>" : "") + '<p class="drsay"><b lang="es">' + esc(d.verb) + "</b> · " + esc(d.person) + "</p>" + (d.hint ? '<p class="muted small">Pattern: ' + esc(d.hint) + "</p>" : "") + '<p class="muted small">' + esc(d.src || d.tense) + "</p>" + skInput(st);
    else if (d.type === "dict") body = '<h2 class="drq">Type what you hear</h2><div class="row sk-c">' + skPlay(d.s[0]) + skPlay(d.s[0], 1) + "</div>" + skInput(st);
    else if (d.type === "translate") body = '<h2 class="drq">Translate into Spanish</h2><p class="dren">“' + esc(d.s[1]) + '”</p>' + skInput(st, true);
    else if (d.type === "say") { needCheck = false; body = '<h2 class="drq">Say it</h2><p class="drsay" lang="es">' + esc(d.s[0]) + "</p>" + (d.s[1] ? '<p class="dren">“' + esc(d.s[1]) + "”</p>" : "") + '<div class="row sk-c">' + skPlay(d.s[0]) + '<button class="drplay sk-mic' + (st.rec === 1 ? " rec" : st.rec ? " mic-wait" : "") + '" data-act="sk-mic" aria-label="Speak"' + (st.res ? " disabled" : "") + ">🎤</button></div>" + (st.rec === "w" ? '<p class="small sk-c sk-mstate" role="status">One moment… opening the mic</p>' : st.rec ? '<p class="small sk-c sk-mstate on" role="status">Listening… speak now</p>' : st.miss === "blocked" ? '<p class="small sk-c sk-mstate miss" role="status">The microphone is blocked. Allow it for Ruta DELE in your phone\'s settings, then try again.</p>' : st.miss === "net" ? '<p class="small sk-c sk-mstate miss" role="status">The phone\'s speech recogniser couldn\'t reach the internet. Check your connection and tap the mic again.</p>' : st.miss ? '<p class="small sk-c sk-mstate miss" role="status">I didn\'t hear anything. Tap the mic, wait until it turns green, then say the sentence.</p>' : "") + (st.heard ? '<p class="small">You said: «' + esc(st.heard) + "»</p>" : "") + (st.res ? "" : '<p class="sk-c">' + skBtn("sk-nomic", "Can't speak now", " small") + "</p>"); }
    else if (d.type === "acad") { const it = d.it; if (it.t === "mc") { needCheck = false; st.correct = it.c; body = '<h2 class="drq">' + esc(PXT[it.t] ? PXT[it.t][0] : "Choose") + '</h2><p class="drsay" lang="es">' + blanks(it.q) + "</p>" + opts(it.opts, st.picked); }
      else { const gap = /_{2,}|…/.test(it.q), head = it.t === "x" ? (it.ins || (gap ? "Complete the sentence" : "Answer")) : PXT[it.t] ? PXT[it.t][0] : "Answer";
        const one = (String(it.q).match(/_{2,}/g) || []).length === 1 && it.t === "x", hm = one ? /\s*\(([^()]+)\)\s*\.?\s*$/.exec(it.q) : null, qq = hm ? it.q.slice(0, hm.index) + (/\.\s*$/.test(hm[0]) ? "." : "") : it.q;
        const head2 = one ? (hm ? "Complete the sentence" : head) : head, sub = one && hm ? '<p class="sk-use">Use: <b lang="es">' + esc(hm[1]) + "</b></p>" : "", lesson = "";
        body = '<h2 class="drq">' + esc(head2) + "</h2>" + lesson + (one ? sub + '<div class="sk-card2" lang="es">' + esc(qq).replace(/_{2,}/, '<input class="sk-in sk-inline" lang="es" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer" style="width:' + Math.max(4, Math.min(14, String(it.a[0]).length + 2)) + 'ch" value="' + esc(st.val || "") + '"' + (st.res ? " disabled" : "") + ">") + "</div>" + (st.hinted && !st.res ? '<p class="sk-hint" role="status">💡 ' + esc(st.hint || "Almost.") + " Try again.</p>" : "") + skAccBar(st)
          : '<div class="sk-card2" lang="es">' + blanks(it.q) + "</div>" + skInput(st, it.t === "tr")); } }
    else if (d.type === "readq" || d.type === "exread") { needCheck = false; st.correct = d.c; body = (d.type === "exread" ? '<p class="sk-exam">DELE ' + d.lvl.toUpperCase() + " · Comprensión de lectura · " + esc(d.task) + "</p>" : "") + '<h2 class="drq">' + esc(d.type === "exread" ? d.ins : "Read and answer") + '</h2><div class="sk-text" lang="es">' + esc(d.text || "").replace(/\n/g, "<br>") + '</div><p class="drsay" lang="es"><b>' + esc(d.q) + "</b></p>" + opts(d.opts, st.picked); }
    else if (d.type === "lisq" || d.type === "exlisten") { needCheck = false; st.correct = d.c; body = (d.type === "exlisten" ? '<p class="sk-exam">DELE ' + d.lvl.toUpperCase() + " · Comprensión auditiva · " + esc(d.task) + "</p>" : "") + '<h2 class="drq">' + esc(d.type === "exlisten" ? d.ins : "Listen and answer") + '</h2><div class="row sk-c">' + skPlay(d.say) + skPlay(d.say, 1) + '</div><p class="drsay" lang="es"><b>' + esc(d.q) + "</b></p>" + opts(d.opts, st.picked) + (st.res ? '<details class="small"><summary>Transcript</summary><p lang="es">' + esc(d.say) + "</p></details>" : ""); }
    else if (d.type === "exwrite") body = '<p class="sk-exam">DELE ' + d.lvl.toUpperCase() + ' · Expresión escrita · micro task</p><h2 class="drq" lang="es">' + esc(d.task) + '</h2><p class="dren">' + esc(d.en) + '</p><ul class="small">' + d.pts.map((p) => "<li>" + esc(p.es) + ' <span class="muted">(' + esc(p.en) + ")</span></li>").join("") + '</ul><p class="muted small">At least ' + d.min + " words.</p>" + '<textarea class="sk-in sk-ta" rows="5" lang="es" spellcheck="false"' + (st.res ? " disabled" : "") + ">" + esc(st.val || "") + "</textarea>";
    else if (d.type === "exspeak") { needCheck = false; body = '<p class="sk-exam">DELE ' + d.lvl.toUpperCase() + ' · Expresión oral · micro task</p><h2 class="drq" lang="es">' + esc(d.task) + '</h2><ul class="small">' + (d.points || []).slice(0, 4).map((p) => "<li>" + esc(Array.isArray(p) ? p[0] : p.es || p) + "</li>").join("") + '</ul><p class="muted small">Speak for about ' + Math.round(d.min / 2) + "+ seconds (" + d.min + '+ words).</p><div class="row sk-c"><button class="drplay sk-mic' + (st.rec ? " rec" : "") + '" data-act="sk-mic" aria-label="Speak"' + (st.res ? " disabled" : "") + ">🎤</button></div>" + (st.heard ? '<p class="small">You said: «' + esc(st.heard) + "»</p>" : "") + (st.res ? "" : '<p class="sk-c">' + skBtn("sk-nomic", "Can't speak now", " small") + "</p>"); }
    const fb = st.res ? '<div class="drfb ' + (st.res === "ok" ? "ok" : "no") + '" role="status"><b>' + (st.res === "ok" ? ["¡Muy bien!", "¡Correcto!", "¡Perfecto!", "¡Eso es!"][SK.i % 4] : st.res === "skip" ? "Skipped" : "Casi…") + "</b>" + (st.note ? "<p>" + st.note + "</p>" : "") + (st.claim && st.res === "no" ? skBtn("sk-claim", "My answer is also right", " small") : "") + skBtn("sk-next", "Continue", " primary") + "</div>"
      : '<div class="drfoot">' + skBtn("sk-skip", "Skip") + (needCheck ? skBtn("sk-check", "Check", " primary") : "") + "</div>";
    const noGloss = /^(match|meaning|hearmean|hearpick|tiles|misspell|whichsound|gap|translate|dict|syll|stress)$/.test(d.type); // tapping a word here would give the answer away
    app.innerHTML = '<div class="stack drill sk">' + top + '<div class="drbody"' + (noGloss ? ' data-gloss="off"' : "") + ">" + tag + body + "</div>" + fb + "</div>";
    if (window.__drSheet) window.__drSheet(); // v308: feedback as a bottom sheet
    if (!st.played && /^(hearmean|hearpick|dict|lisq|exlisten)$/.test(d.type)) { st.played = 1; setTimeout(() => skSay(d.say || d.s[0]), 300); }
    if (!st.played && d.ear) { st.played = 1; setTimeout(() => { if (SK && SK.list[SK.i] === d && !SK.st.res) skSay(d.pair[d.k][0]); }, 350); }
    const inp = document.querySelector(".sk-in"); if (inp && !st.res && (st.hinted || !matchMedia("(pointer: coarse)").matches)) { inp.focus({ preventScroll: true }); if (st.hinted) inp.select(); }
  }
  const skInput = (st, long) => (st.hinted && !st.res ? '<p class="sk-hint" role="status">💡 ' + esc(st.hint || "Almost.") + " Try again.</p>" : "") + '<input class="sk-in" lang="es" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type in Spanish…" value="' + esc(st.val || "") + '"' + (st.res ? " disabled" : "") + ">" + skAccBar(st);
  const skAccBar = (st) => st.res ? "" : '<div class="sk-acc">' + ["á", "é", "í", "ó", "ú", "ñ", "ü", "¿", "¡"].map((c) => '<button class="drtile" data-act="sk-acc" data-c="' + c + '">' + c + "</button>").join("") + "</div>";
  /* v457: `vo` = which of the two Spanish voices (ear training); one voice only → a different pitch. A list is said one after the other */
  function skSay(t, slow, vo) { try { speechSynthesis.cancel(); const d = SK && SK.list && SK.list[SK.i], rt = slow ? (window.DR_SLOW || 0.55) : (window.DR_NORM || 1); if (vo == null && d && d.ear) vo = d.v;
      const mk = (x) => (vo == null ? utter(x, "es", rt) : utter(x, "es", rt, V2[vo] || V2[0], V2[1] && V2[1] !== V2[0] ? 1 : vo ? 0.86 : 1.08)); if (Array.isArray(t)) return window.__speakSeq(t.map(mk)); speechSynthesis.speak(mk(t)); } catch (e) { try { sayText(t); } catch (x) {} } }
  function skResult(ok, note, missedItem, why2) { const d = SK.list[SK.i], st = SK.st; if (st.res) return;
    if (d.ear && typeof ok === "boolean") skEarDone(d, ok);
    (SK.log = SK.log || []).push({ type: d.type, ok: ok === true, first: ok === true && !d.retry && !st.hinted, hinted: !!st.hinted, kind: why2 || (ok === true ? "ok" : ok === false ? "wrong" : "skip"), retry: !!d.retry }); st.res = ok === "skip" || ok === "skip-free" ? "skip" : ok ? "ok" : "no"; st.note = note || "";
    try { if (typeof ok === "boolean") sfx(ok); } catch (e) {}
    try { if (typeof ok === "boolean" && !d.retry) window.__tm && window.__tm(d.src || SK.id, ok, SK.qd ? "drill" : "check", d.q || d.verb || ""); } catch (e) {}
    if (ok === true) { SK.ok++; if (!d.retry && !st.hinted) SK.first++; }
    else if (ok !== "skip-free") { if (!SK.qd && !SK.mx && !d.retry && SK.retry.length < 4 && !/^(ex|readq|lisq)/.test(d.type)) SK.retry.push(Object.assign({}, d, { retry: true }));
      // v316: the mistake is the ORIGINAL exercise (sound, picture, passage, instruction), replayed later by skRun
      try { if (!SK.mx && !d.retry && !/^(exwrite|exspeak|say)$/.test(d.type)) mistakeAdd(missedItem || { t: "d", k: skHash(d.type + JSON.stringify(d.s || d.q || d.w || d.say || d.verb || d.show || "")) % 100000, q: "" }, d.src || SK.id, d); } catch (e) {} }
    try { if (SK.mx && typeof ok === "boolean" && !d.retry && window.__mxRes) window.__mxRes(d.__mid, ok); } catch (e) {}
    skRender(); }
  function skTyped(d) { const st = SK.st, inp = document.querySelector(".sk-in"); const v = (inp ? inp.value : "").trim(); st.val = v; const P = SK_P[d.lvl] || SK_P.a1;
    let alts, why = "", q = "", t = "x";
    if (d.type === "conj") { alts = d.ans; why = d.why; q = d.verb + " · " + d.person + " (" + d.tense + ")"; }
    else if (d.type === "dict") { alts = [d.s[0]]; q = d.s[1] || ""; t = d.s[1] ? "tr" : "none"; } // v314: saved as «Translate into Spanish» (no sound in the review)
    else if (d.type === "translate") { alts = d.alts && d.alts.length ? d.alts : [d.s[0]]; q = d.s[1]; t = "tr"; }
    else if (d.type === "acad") { alts = d.it.a; why = d.it.why; q = d.it.q; t = d.it.t; }
    else if (d.type === "exwrite") return skWrite(d, v);
    if (!v) return;
    const c = ansCheck(v, alts, { lvl: d.lvl }), show = "<b>" + esc(c.best || alts[0]) + "</b>" + (why ? '<br><span class="why">' + esc(why) + "</span>" : "");
    const mi = d.type === "acad" ? d.it : t === "none" ? null : d.type === "conj" ? { t: "x", k: skHash(q) % 100000, q: "Write the «" + d.person + "» form of «" + d.verb + "» (" + d.tense + ")", a: alts, why, ins: "Conjugate the verb" } /* v315 */ : { t, k: skHash(q) % 100000, q, a: alts, why };
    let close = false; if (c.kind === "wrong" && (d.type === "translate" || (d.type === "acad" && d.it.t === "tr"))) { try { close = alts.some((a) => pcScore(v, a) >= 0.9 && strip(norm(a)) !== strip(norm(v))); } catch (e) {} }
    if (c.kind === "ok") skResult(true, st.hinted ? "Right on the second try: <b>" + esc(c.best || v) + "</b>" + (/[.!?…]$/.test(c.best || v) ? "" : ".") + (st.firstVal ? '<div class="sk-diff">' + (() => { try { return explainAns(st.firstVal, [c.best || v], why).html.replace(/^Almost: only the accents\. /, "You fixed: "); } catch (e) { return ""; } })() + "</div>" : why ? '<br><span class="why">' + esc(why) + "</span>" : "") : why ? esc(why) : "");
    else if ((c.kind === "accent" || c.kind === "near") && !st.hinted) { st.hinted = 1; st.firstVal = v; st.hint = c.hint; st.hintKind = c.kind; try { sfx(false); } catch (e) {} skRender(); }
    else if (close && !st.hinted) skResult(true, "Good. A model answer: " + show);
    else { // word by word: what you wrote, what changes, and why (accent rules, verb forms, agreement…)
      let detail = ""; try { const ex = explainAns(v, [c.best || alts[0]], why); detail = '<div class="sk-diff">' + ex.html.replace(/^Almost: only the accents\. /, "") + "</div>"; } catch (e) {}
      const head = (st.hintKind || c.kind) === "accent" ? "Only the accents are missing now." : st.hinted ? "Not yet." : "";
      skResult(false, (head ? "<b>" + head + "</b>" : "") + (detail ? detail.replace('<div class="sk-diff">', '<div class="sk-diff"><p class="sk-lab">Correct version, with what changes</p>') : "The answer is <b>" + esc(c.best || alts[0]) + "</b>" + (why ? '<br><span class="why">' + esc(why) + "</span>" : "")), mi, st.hintKind || c.kind); if (d.type === "translate") { SK.st.claim = 1; skRender(); } } }
  /* v347: graded by the app's one production grader (deleGrade: the four DELE criteria, /25, pass 15) — the same marks as the Writing tasks and mock tests */
  function skProd(d, v, speak) { let G = null; try { G = window.__deleGrade({ lvl: d.lvl, type: "texto", reg: "neutral", words: [d.min, 9999], points: speak ? [] : d.pts, speak, short: true, es: (d.task || "") + " " + (d.en || "") }, v); } catch (e) {} return G; }
  function skProdNote(G, d, speak) { const C = window.__WCRIT || [], md = (t) => esc(String(t)).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\*([^*]+)\*/g, "<i>$1</i>");
    return "<b>" + G.total + " / 25 · " + G.band + "</b> <span class=\"small muted\">(pass 15)</span><br><span class=\"small\">" + C.map(([k, en]) => en + " " + G.sc[k] + "/3").join(" · ") + "</span>" +
      (G.tips.length ? '<ul class="small">' + G.tips.slice(0, 3).map((t) => "<li>" + md(t) + "</li>").join("") + "</ul>" : "") +
      (G.items.length ? '<p class="small"><b>Corrections:</b> ' + G.items.slice(0, 5).map((e) => "<s>" + esc(e.from) + "</s> → <b>" + esc(e.to) + "</b>").join(" · ") + "</p>" : "") +
      (!speak && d.phrases && d.phrases.length ? '<span class="small">Useful: ' + d.phrases.map((p) => "<i lang=\"es\">" + esc(p[0]) + "</i>").join(" · ") + "</span>" : ""); }
  function skWrite(d, v) { const n = skWords(v).length; if (!n) return; const G = skProd(d, v, false);
    if (!G) { const hit = d.pts.filter((p) => (p.kw || []).some((k) => skN(v).includes(skN(k)))).length, need = Math.max(1, Math.ceil(d.pts.length * 0.6)); skResult(n >= d.min && hit >= need, n + " words · " + hit + " of " + d.pts.length + " points covered"); return; }
    skResult(G.pass, skProdNote(G, d, false)); }
  function skMic() { const d = SK.list[SK.i], st = SK.st; if (st.rec || st.res) return;
    try { hfStopOthers(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {}
    const target = d.type === "say" ? d.s[0] : null;
    const done = (heard) => { st.rec = 0; st.heard = heard || ""; if (!heard) { skRender(); return; }
      if (target) { let sc = 0; try { sc = pcScore(heard, target); } catch (e) {} const P = SK_P[d.lvl] || SK_P.a1; skResult(sc >= P.say, /* v348: what the phone heard, not a pronunciation score */ (sc >= P.say ? "Heard as «" : "I heard «") + esc(heard) + "»." + (sc >= P.say ? "" : " Tap 🔊, listen, and say the whole sentence again."), sc >= P.say ? null : { t: "x", k: skHash(target) % 100000, q: "Say: " + target, a: [target], why: "" }); }
      else { const n = skWords(heard).length, G = skProd(d, heard, true); if (G) skResult(G.pass, skProdNote(G, d, true)); else skResult(n >= d.min, n + " words" + (n >= d.min ? ". Well sustained." : ": try to say more, using the points above.")); } };
    if (typeof SR === "undefined" || !SR) { skResult("skip-free", "Speech recognition isn't available here."); return; }
    // v324 (S24: «not picking up my voice» — the mic went back to blue with no word): «One moment…» until the phone opens the
    // mic, green «Listening…» after, and a plain message when nothing was heard (or the mic is blocked); each try is logged in Session vitals
    const vl = (t) => { try { window.__vlog && window.__vlog("mic", "drill " + d.type + ": " + t); } catch (e) {} };
    const go = () => { const r = new SR(); r.lang = sttLang(); r.continuous = d.type === "exspeak" && !IS_IOS; r.interimResults = d.type === "say"; let heard = "", err = ""; st.rec = "w"; st.miss = ""; SK.rec = r; skRender(); vl("start " + r.lang);
      r.onstart = () => { if (SK && SK.rec === r && st.rec) { st.rec = 1; skRender(); vl("mic open"); } };
      r.onresult = (ev) => { heard = [...ev.results].map((x) => x[0].transcript).join(" "); };
      r.onerror = (e) => { err = (e && e.error) || "error"; vl("error " + err); };
      r.onend = () => { vl(heard ? "heard «" + heard + "»" : "ended, nothing heard" + (err ? " (" + err + ")" : "")); if (!heard) st.miss = /not-allowed|service-not-allowed|permission/.test(err) ? "blocked" : /network/.test(err) ? "net" : "none"; done(heard); };
      SK.rec = r; try { r.start(); } catch (x) { st.rec = 0; skRender(); } if (d.type === "exspeak") setTimeout(() => { try { r.stop(); } catch (x) {} }, 60000); };
    if (typeof IS_IOS !== "undefined" && IS_IOS && typeof MIC_OK !== "undefined" && !MIC_OK) micAsk().then((ok) => ok && go()); else go(); }
  /* ---- Profe's 30-second debrief at the end of every drill set: praise, one thing to watch, encouragement (sandwich) ---- */
  const SK_GRP = { listening: ["hearmean", "hearpick", "dict", "lisq", "exlisten"], speaking: ["say", "exspeak"], pronunciation: ["whichsound", "stress", "syll"], spelling: ["misspell"],
    "sentence building": ["tiles", "gap"], grammar: ["acad", "conj", "spotfix"], vocabulary: ["match", "meaning"], translation: ["translate"], reading: ["readq", "exread"], writing: ["exwrite"] };
  const SK_TIP = { listening: "replay the audio once more before you answer, and listen for the small words", speaking: "say the sentence aloud even when you're not sure: speaking is what makes it stick",
    pronunciation: "say the word slowly and clap each syllable; the stress usually falls on the second-to-last one", spelling: "picture the word before you choose; b and v, ll and y, and missing accents are the usual traps",
    "sentence building": "find the verb first, then build around it", grammar: "check who is doing the action and when, then choose the form", vocabulary: "say each new word aloud with its article",
    translation: "translate the idea, not word by word", reading: "read the question first, then look for the answer in the text", writing: "cover every point of the task before you write more" };
  function skCoach() { const L = (SK.log || []).filter((x) => !x.retry && x.kind !== "skip"), lv = SK.T.lvl || "a1", es = !/^a/.test(lv), name = (typeof TS !== "undefined" && TS.lname) ? ", " + TS.lname : "";
    const g = Object.entries(SK_GRP).map(([k, ts]) => { const xs = L.filter((x) => ts.includes(x.type)); return { k, n: xs.length, ok: xs.filter((x) => x.first).length, hint: xs.filter((x) => x.hinted).length }; }).filter((x) => x.n);
    const n = L.length, first = L.filter((x) => x.first).length, rate = n ? first / n : 0, acc = (SK.log || []).filter((x) => x.kind === "accent").length, near = (SK.log || []).filter((x) => x.kind === "near").length;
    const fixed = (SK.log || []).filter((x) => x.ok && (x.hinted || x.retry)).length, skippedSpeak = (SK.log || []).filter((x) => x.type === "say" && x.kind === "skip").length;
    const best = g.filter((x) => x.n >= 1).sort((a, b) => b.ok / b.n - a.ok / a.n || b.n - a.n)[0], worst = g.filter((x) => x.ok < x.n).sort((a, b) => a.ok / a.n - b.ok / b.n || b.n - a.n)[0];
    const open = rate >= 0.85 ? (es ? "¡Qué bien" + name + "! " : "Great work" + name + "! ") + first + " of " + n + " right first time." : rate >= 0.6 ? (es ? "¡Buen trabajo" + name + "! " : "Good work" + name + "! ") + first + " of " + n + " right first time." : (es ? "¡Bien hecho por terminar" + name + "! " : "Well done for finishing" + name + "! ") + "That set was a stretch, and you saw it through.";
    const strength = best && best.ok ? " Your " + best.k + " was strong" + (best.ok === best.n && best.n > 1 ? ": every one right." : ".") : fixed ? " You fixed " + fixed + " answer" + (fixed > 1 ? "s" : "") + " on the second try, which is exactly how learning works." : "";
    let watch;
    if (acc >= 2 || (acc && acc >= near)) watch = "One thing to watch: accents. " + acc + " answer" + (acc > 1 ? "s were" : " was") + " right except for a tilde or ñ, and the DELE counts those as spelling. Before you press Check, look at each word once more.";
    else if (near >= 2) watch = "One thing to watch: small slips. " + near + " answers were one word or a letter away. Read your answer back once before you check it.";
    else if (worst) watch = "One thing to watch: " + worst.k + " (" + worst.ok + " of " + worst.n + "). Tip: " + SK_TIP[worst.k] + ".";
    else if (skippedSpeak) watch = "One thing to try next time: the speaking drills. Even a quiet try out loud helps a lot.";
    else watch = "To push yourself, try the next part or the chapter challenge, where the exam-style tasks are.";
    const close = rate >= 0.85 ? (es ? "¡Sigue así! " : "Keep it up! ") + "You're ready for the next part." : rate >= 0.6 ? (es ? "¡Vas muy bien! " : "You're on the right track. ") + "One more run of this set tomorrow will lock it in." : (es ? "¡Ánimo! " : "Don't worry: ") + "run this set again later today; the second round is always easier.";
    return { open: open + strength, watch, close, say: open + strength + " " + watch + " " + close }; }
  function skCoachSay(text) { try { window.__pvSayOK = 1; speakMixed(text, () => {}); window.__pvSayOK = 0; } catch (e) { try { speak(text); } catch (x) {} } }
  function skEnd() {
    if (SK.retry.length) { SK.list.push(...SK.retry); SK.retry = []; skRender(); return; }
    if (SK.mx && !SK.mxDone) { SK.mxDone = 1; try { window.__mxEnd && window.__mxEnd(SK.first, SK.list.filter((d) => !d.retry).length); } catch (e) {} }
    const n = SK.list.filter((d) => !d.retry).length, key = SK.id + "|" + SK.si;
    if (!SK.fin) { SK.fin = 1; S.sk = S.sk || {}; const old = S.sk[key]; S.sk[key] = { last: SK.first, n, best: Math.max(SK.first, old ? old.best || 0 : 0), t: Date.now() }; try { actAdd(SK.ok); qBump("drills"); if (SK.first === n) qBump("perfect"); save(); } catch (e) {}
      setTimeout(() => { try { celebrate(SK.first === n); } catch (e) {} }, 250); }
    const skills = {}; SK.list.forEach((d) => Object.entries((SK_T[d.type] || [0, 0, {}])[2]).forEach(([c, w]) => (skills[c] = (skills[c] || 0) + w)));
    const T = SK.T, nextSi = typeof SK.si === "number" || /^\d+$/.test(SK.si) ? +SK.si + 1 : null, hasNext = nextSi != null && T.secs && T.secs[nextSi] && skBank(SK.id, nextSi, 1).length;
    const C = SK.coach || (SK.coach = skCoach()), pav = (() => { try { return pAvatar(); } catch (e) { return "P"; } })();
    const coach = '<section class="sk-coach" aria-label="Profe\'s feedback"><div class="sk-coach-h"><span class="sk-pav">' + pav + '</span><b>Profe</b><span class="row" style="margin-left:auto;gap:6px"><button class="btn small" data-act="sk-coach-play" aria-label="Play Profe\'s feedback">🔊</button><button class="btn small" data-act="sk-coach-stop" aria-label="Stop">■</button></span></div>' +
      '<p class="sk-c1">' + esc(C.open) + '</p><p class="sk-c2">' + esc(C.watch) + '</p><p class="sk-c3">' + esc(C.close) + "</p></section>";
    if (!SK.coachSaid) { SK.coachSaid = 1; if (!(S.skCoachMute)) setTimeout(() => skCoachSay(C.say), 700); }
    app.innerHTML = '<div class="stack drill sk"><div class="drend"><p class="dr-big">' + (SK.first === n ? "⭐" : "🎉") + "</p><h1>" + (SK.first === n ? "¡Perfecto!" : "¡Bien hecho!") + '</h1><p class="lead2">' + SK.first + " of " + n + " right first time" + (SK.ok > SK.first ? " · " + (SK.ok - SK.first) + " fixed on the second try" : "") + "</p>" +
      '<p class="sk-ic">' + Object.entries(skills).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([c]) => '<span>' + ((SK_SKILL[c] || [c, "•"])[1]) + " " + esc((SK_SKILL[c] || [{ wint: "Written interaction", oint: "Spoken interaction", dis: "Discourse", pra: "Pragmatics", med: "Mediation" }[c] || c])[0]) + "</span>").join("") + "</p>" +
      (SK.outs.length ? '<p class="muted small">Trains: ' + SK.outs.slice(0, 3).map((o) => esc(o.text)).join(" · ") + "</p>" : "") +
      '<div class="row" style="justify-content:center;flex-wrap:wrap"><a class="btn primary" href="' + esc(T.link || "#ejercicios") + '">Back to the lesson</a>' + (hasNext ? '<a class="btn" href="#ejercicios/' + esc(SK.id) + "/" + nextSi + '">Next part</a>' : "") + skBtn("sk-again", "Practise again") + "</div>" + coach + "</div></div>";
  }
  /* ---- hub: #ejercicios ---- */
  function skHub() { const lv = (typeof curLevel === "function" ? curLevel() : "a1") || "a1", L = LV[lv];
    const skills = Object.entries(SK_SKILL).map(([c, [n, ic]]) => '<a class="sk-skill" href="#ejercicios/skill/' + c + "/" + lv + '"><span>' + ic + "</span>" + esc(n) + "</a>").join("");
    const units = (L ? L.units : []).map((u, i) => { const id = lv + "-u" + (i + 1), T = skTopic(id); if (!T) return "";
      return '<details class="sk-unit"><summary><b>' + esc(u.t) + '</b> <span class="muted small">' + T.secs.length + " parts</span></summary><ul>" + T.secs.map((s, si) => { const st = (S.sk || {})[id + "|" + si]; return '<li><a href="#ejercicios/' + id + "/" + si + '">' + esc(s.name) + "</a>" + (st ? ' <span class="muted small">' + st.last + "/" + st.n + "</span>" : "") + "</li>"; }).join("") + '<li><a href="#ejercicios/' + id + '/review"><b>🏁 Chapter challenge</b></a></li></ul></details>'; }).join("");
    app.innerHTML = '<div class="ui-page sk-hub">' + uiTitle("Skill drills", "Short interactive drills for every part of every lesson: listen, speak, spell, build, conjugate, read and write.", "", lv.toUpperCase()) +
      '<p class="small">Level: ' + SK_LV.map((l) => '<a href="#ejercicios" data-act="sk-lv" data-lv="' + l + '"' + (l === lv ? ' aria-current="true"' : "") + ">" + l.toUpperCase() + "</a>").join(" · ") + "</p>" +
      "<h2>Practise one skill</h2><div class=\"sk-skills\">" + skills + "</div><h2>By lesson</h2>" + units + "</div>"; }
  function skRoute(h) { const m = /^ejercicios(?:\/(skill)\/([a-z]+)\/(a1|a2|b1|b2|c1|c2)|\/([a-z0-9-]+)\/(\d+|review))?$/.exec(h); try { if (SK && SK.rec) SK.rec.abort(); } catch (e) {}
    if (!m || (!m[1] && !m[4])) { SK = null; location.replace("#drill"); return; }
    if (m[1]) { SK = null; try { S.qdF = m[2]; S.qdLv = m[3]; save(); } catch (e) {} location.replace("#drill"); return; }
    skStart(m[4], m[5]); }
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-act^='sk-']"); if (!b) return; const a = b.dataset.act;
    if (a === "sk-go") { skMark(b); return; }
    if (a === "sk-lv") { e.preventDefault(); try { S.level = b.dataset.lv; save(); } catch (x) {} skHub(); return; }
    if (!SK) return; const d = SK.list[SK.i], st = SK.st;
    if (a === "sk-play") { skSay(b.dataset.t, !!b.dataset.slow, b.dataset.vo == null ? null : +b.dataset.vo); return; }
    if (a === "sk-again") { skRoute(location.hash.slice(1)); return; }
    if (a === "sk-coach-play") { skCoachSay(SK.coach ? SK.coach.say : ""); return; }
    if (a === "sk-coach-stop") { try { speechSynthesis.cancel(); } catch (x) {} return; }
    if (a === "sk-next") { SK.i++; SK.st = {}; skRender(); scrollTo(0, 0); return; }
    if (a === "sk-claim" && st.res === "no") { st.res = "ok"; st.claim = 0; SK.ok++; if (!d.retry) SK.first++; SK.retry = SK.retry.filter((x) => x.s !== d.s); st.note = "Counted as right. Your answer: «" + esc(st.val || "") + "» · model: <b>" + esc(d.s[0]) + "</b>"; try { (S.skClaims = S.skClaims || []).push({ t: Date.now(), q: d.s[1], model: d.s[0], said: st.val }); S.skClaims = S.skClaims.slice(-200); save(); } catch (e) {} skRender(); return; }
    if (st.res) return;
    if (a === "sk-skip") { const ans = d.type === "tiles" || d.type === "dict" || d.type === "say" || d.type === "translate" ? d.s[0] : d.ans ? [].concat(d.ans)[0] : d.it ? (d.it.t === "mc" ? d.it.opts[d.it.c] : d.it.a[0]) : d.type === "syll" ? d.syl.join("-") : d.type === "stress" ? d.syl[d.k] : d.type === "misspell" ? d.bad + " → " + d.good : "";
      skResult(false, ans ? "Answer: <b>" + esc(ans) + "</b>" : "", d.it || null); return; }
    if (a === "sk-nomic") { skResult("skip-free", "No problem: this one doesn't count."); return; }
    if (a === "sk-mic") { skMic(); return; }
    if (a === "sk-acc") { const i = document.querySelector(".sk-in"); if (i) { const p = i.selectionStart || i.value.length; i.value = i.value.slice(0, p) + b.dataset.c + i.value.slice(p); i.focus(); i.setSelectionRange(p + 1, p + 1); st.val = i.value; } return; }
    if (a === "sk-pick") { const k = +b.dataset.k; st.picked = k; const ok = k === st.correct, it = d.it;
      const why = d.ear ? skEarWhy(d) : d.type === "misspell" ? "<b>" + esc(d.bad) + "</b> should be <b>" + esc(d.good) + "</b>." : d.type === "whichsound" && d.pair ? (() => { const x = d.pair[d.k], sy = skSyl(x[0]); return "You heard <b>«" + esc(x[0]) + "»</b> (" + esc(x[1]) + "): stress on <b>" + esc(sy[skStress(x[0])]) + "</b> (" + esc(sy.join("-")) + "). " + d.pair.filter((y) => y !== x).map((y) => "«" + esc(y[0]) + "» = " + esc(y[1])).join(" · ") + "."; })() :
        d.type === "syll" && d.opts ? "«" + esc(d.w) + "» has " + d.syl.length + " syllables: <b>" + esc(d.ans) + "</b>; stressed: <b>" + esc(d.syl[skStress(d.w)]) + "</b>." :
        d.type === "stress" ? (d.why ? esc(d.why) : "Stressed: <b>" + esc(d.syl[d.k]) + "</b> (" + esc(d.syl.join("-")) + ").") : it ? esc(it.why || "") : (d.type === "hearpick" || d.type === "meaning") && d.en ? "«" + esc(d.say) + "» = " + esc(d.en) : d.type === "gap" ? esc(d.why || "") : d.type === "spotfix" ? "✗ «" + esc(d.bad) + "» → ✓ <b>«" + esc(d.ans) + "»</b>" + (d.why ? ": " + esc(d.why) : "") : "";
      // v314: only questions that stand on their own in the text-only review are saved (no sound, picture or passage needed)
      const SAQ = { meaning: () => d.show && "What does «" + d.show + "» mean?", hearmean: () => d.say && "What does «" + d.say + "» mean?", spotfix: () => "Which one is correct? (" + (d.hint || "common mistake") + ")", gap: () => !d.word && d.q, syll: () => d.opts && d.w && "How does «" + d.w + "» split into syllables?" };
      const sq = d.opts && SAQ[d.type] ? SAQ[d.type]() : "";
      const mi = it || (sq ? { t: "mc", k: skHash(d.type + (d.say || d.q || d.w || d.show || "")) % 100000, q: sq, opts: d.opts, c: st.correct, why: "" } : null);
      skResult(ok, (ok || d.ear ? "" : "Answer: <b>" + esc((d.opts || (it && it.opts) || d.syl || [])[st.correct] || "") + "</b><br>") + why, ok ? null : mi); return; }
    if (a === "sk-m") { const side = b.dataset.side, i = +b.dataset.i; if (!st.sel || st.sel[0] === side) { st.sel = side + i; skRender(); return; }
      const j = +st.sel.slice(1); st.sel = null; if (i === j) { st.done.push(i); try { sfx(true); } catch (x) {} if (st.done.length === d.pairs.length) skResult(!st.err, st.err ? "All matched, with " + st.err + " slip" + (st.err > 1 ? "s" : "") + "." : ""); else skRender(); }
      else { st.err = (st.err || 0) + 1; try { sfx(false); } catch (x) {} skRender(); } return; }
    if (a === "sk-tile") { st.pick.push(+b.dataset.k); skRender(); return; }
    if (a === "sk-un") { st.pick.splice(+b.dataset.j, 1); skRender(); return; }
    if (a === "sk-cut") { const k = +b.dataset.k, i = st.cut.indexOf(k); if (i >= 0) st.cut.splice(i, 1); else st.cut.push(k); skRender(); return; }
    if (a === "sk-check") {
      if (d.type === "tiles") { const v = st.pick.map((k) => st.pool[k]).join(" "); if (!v) return; const ok = skNA(v) === skNA(d.s[0].replace(/[¿¡]/g, "")); skResult(ok, ok ? "«" + esc(d.s[0]) + "»" : "It was: <b>" + esc(d.s[0]) + "</b>", ok ? null : { t: "tr", k: skHash(d.s[0]) % 100000, q: d.s[1], a: [d.s[0]], why: "" }); return; }
      if (d.type === "syll") { const L = [...d.w], cuts = st.cut.slice().sort((x, y) => x - y); let out = "", p = 0; cuts.forEach((c) => { out += L.slice(p, c).join("") + "-"; p = c; }); out += L.slice(p).join("");
        const ok = out === d.syl.join("-"); skResult(ok, (ok ? "" : "It's <b>" + esc(d.syl.join("-")) + "</b>. ") + d.syl.length + " syllables; stressed: <b>" + esc(d.syl[skStress(d.w)]) + "</b>.", ok ? null : { t: "x", k: skHash(d.w) % 100000, q: "Split «" + d.w + "» into syllables", a: [d.syl.join("-")], why: "" }); return; }
      skTyped(d); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && SK && e.target.classList && e.target.classList.contains("sk-in") && !e.target.matches("textarea")) { e.preventDefault(); const b = document.querySelector('[data-act="sk-check"]'); if (b) b.click(); else { const n = document.querySelector('[data-act="sk-next"]'); if (n) n.click(); } } });
  document.addEventListener("input", (e) => { if (SK && e.target.classList && e.target.classList.contains("sk-in")) SK.st.val = e.target.value; });
  // keyboard: when it opens, keep the top of the question (and the drill's progress bar) in view instead of letting the page slide up
  (function () { const vv = window.visualViewport; if (!vv) return; let was = false;
    const fit = () => { const open = window.innerHeight - vv.height > 140; document.body.classList.toggle("kb-open", open); if (open && !was) setTimeout(() => { const f = document.activeElement; if (!f || !/^(INPUT|TEXTAREA)$/.test(f.tagName)) return;
        const top = f.closest(".sk") ? document.querySelector(".sk .drtop") : f.closest("#runner") ? (f.closest("#runner").querySelector(".pxq, .pxcard, h3, p") || f) : f.closest(".drill") ? document.querySelector(".drill .drtop") : null;
        if (top) { const y = top.getBoundingClientRect().top + scrollY - 6; scrollTo(0, Math.max(0, y)); } }, 120); was = open; };
    vv.addEventListener("resize", fit); })();
  // audit (v296): share of each «Check yourself» card built from its own subsection, for every unit and guide
  function skAudit(old) { const out = []; const ids = []; SK_LV.forEach((lv) => ((LV[lv] || {}).units || []).forEach((u, k) => ids.push(lv + "-u" + (k + 1)))); (typeof GUIDES !== "undefined" ? GUIDES : []).forEach((g) => ids.push("guia-" + g.id));
    ids.forEach((id) => { const T = skTopic(id); if (!T) return; T.secs.forEach((sec, si) => { let b = skBank(id, si, "bank"); if (old) { const C = skGen(T, si, skRng(skHash(id + "|" + si + "|bank"))); ["R", "S", "P"].forEach((st) => (C[st] = C[st].filter((d) => !d.nw))); b = skPick0(C, SK_P[T.lvl].n, skRng(skHash(id + "|" + si + "|bank")), true); } if (!b.length) return; const own = b.filter((d) => d.own).length; out.push({ id, si, sec: sec.name, n: b.length, own, pct: own / b.length, types: b.map((d) => d.type + (d.own ? "" : "*")).join(" ") }); }); });
    return out; }
  /* v323 (S24: «July · Thursday · cuarenta · August» as English answers): only word → ENGLISH tables give meanings for the
     drills. A table whose second column is Spanish (country → nationality «panameño / panameña», digit → «cuarenta», C2
     synonyms «¡Qué fuerte!» → «¡Qué increíble!») is left out; so is a row whose word is only a number. */
  function skEsLike(t) { t = String(t || "").toLowerCase(); if (/[áéíóúñ¿¡]/.test(t)) return true; if (/\b(el|la|los|las|del|que|me|te|se|lo|un|una|unos|unas|muy|por|para|con|algo|nada|está|estar|ser|hay)\b/.test(t)) return true;
    const w = t.match(/[a-z]+/g) || []; return w.length > 0 && w.every((x) => x.length > 3 && /(ar|er|ir|ado|ido|ito|ita|ón|ción|mente|ero|era|oso|osa)$/.test(x)) && !/\b(car|bar|star|guitar|sugar|dollar|regular|popular|similar|particular|computer|teacher|other|water|after|over|never|ever|paper|tired)\b/.test(t); }
  function skGlossRow(w) { return Array.isArray(w) && /[a-záéíóúñ]/i.test(String(w[0])) && !skEsLike(w[1]); }
  function skGlossGroup(g) { const W = (g && g.w) || []; if (!W.length) return false; const bad = W.filter((w) => !skGlossRow(w)).length; return bad / W.length < 0.4; }
  window.__sk = { ear: skEar, earSet: SK_EAR, acc: skAccents, key: skKey, run: skRun, pool: skPool, audit: skAudit, embed: skEmbed, skills: SK_SKILL, reset: () => { SK = null; }, check: ansCheck, render: () => skRender(), bank: skBank, review: skReview, topic: skTopic, gen: skGen, types: SK_T, syl: skSyl, stress: skStress, moveStress: skMoveStress, misspell: skMisspell, outcomes: skOutcomes, state: () => SK, P: SK_P };
