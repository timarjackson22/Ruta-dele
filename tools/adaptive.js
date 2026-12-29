  /* ==ADAPTIVE== Adaptive practice in Profe's Practice tab (round 5): sentence translation (English ⇄ Spanish) and conjugation.
     Level content: each level's lessons (LXS: translation exercises with accepted answers and a rule note, examples with English)
     and its reading/listening texts; a generator writes more sentences for any tense, mood or register taught at that level.
     Adaptive: every item is tagged with skills (tense, mood, register, lesson topic, ser/estar…); a mistake makes that skill the
     focus and similar items follow until it is answered right first time three times in a row; then Profe asks whether to try
     something new. Every answer gets feedback: what is wrong and where, a clue after the second try, the answer after the third.
     Source of truth: tools/adaptive.js (put into index.html by tools/patch_adaptive.py). */
  const AD_LVS = ["a1", "a2", "b1", "b2", "c1", "c2"];
  const AD_TRIES = 3; // first answer + two more tries, then the answer is shown
  const AD_MASTER = 3; // right first time, this many in a row, = mastered
  function adSt(kind, lv) { S.adapt = S.adapt || {}; const k = kind + "-" + lv; const st = (S.adapt[k] = S.adapt[k] || { sk: {}, focus: null, mastered: {}, diff: 0.3, n: 0, first: 0 }); st.sk = st.sk || {}; st.mastered = st.mastered || {}; return st; }
  const adSave = () => { try { save(); } catch (e) {} };
  const adAcc = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const adToks = (s) => String(s || "").toLowerCase().replace(/[¿?¡!.,;:«»"“”()…—–]/g, " ").replace(/\s-\s|^-|-$/g, " ").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const AD_TN = { pres: "present", pret: "preterite (pretérito indefinido)", impf: "imperfect", fut: "future", cond: "conditional", perf: "present perfect (he hablado)", plusc: "pluperfect (había hablado)", subj: "present subjunctive", subjRa: "imperfect subjunctive", subjFut: "future subjunctive", imp: "imperative" };
  const AD_TN_ES = { pres: "presente", pret: "pretérito indefinido", impf: "pretérito imperfecto", fut: "futuro", cond: "condicional", perf: "pretérito perfecto", plusc: "pluscuamperfecto", subj: "presente de subjuntivo", subjRa: "imperfecto de subjuntivo", subjFut: "futuro de subjuntivo", imp: "imperativo" };
  const AD_G = { serestar: "ser or estar", porpara: "por or para", pron: "object pronouns (lo, la, le, se…)", si: "«si» clauses (si tuviera…, …-ría)", formal: "formal register (usted)", agree: "agreement (gender and number)", article: "articles", prep: "prepositions" };
  function adLabel(k) {
    if (!k) return ""; const [a, b, c] = k.split(":");
    if (a === "v") return AD_TN[b] || b; if (a === "g" || a === "r") return AD_G[b] || b; if (a === "d") return b === "en-es" ? "English → Spanish" : "Spanish → English";
    if (a === "t") { if (/^fr/.test(b)) return "Survival Kit"; const m = /^(a1|a2|b1|b2|c1|c2)-(\d+)$/.exec(b); const u = m && LXS[m[1]] && LXS[m[1]][+m[2]]; return u ? u.t : ""; }
    if (a === "c") return (AD_TN[b] || b) + (c ? " · " + (AD_GRP[c] || c) : "");
    return ""; // v224: an unknown key shows nothing rather than an internal code
  }
  // every reading of a word as a verb form, from the dictionary's lemma and the conjugator (all tenses, the participle, the imperative)
  const adRdCache = {};
  function adReadings(w) {
    w = String(w || "").toLowerCase(); if (adRdCache[w]) return adRdCache[w];
    const lem = new Set(); try { const tg = TG[w]; if (tg && tg[1] === "verb") String(tg[0] || "").split(/\s*[\/,]\s*/).forEach((l) => l && lem.add(l)); } catch (e) {}
    try { verbReadings(w).forEach((r) => lem.add(r.v)); } catch (e) {}
    if (/(ar|er|ir|ír)$/.test(w)) lem.add(w);
    /* v399 (Tab S9 FE 08:26: «estuve» had no reading, so «estaba» → «estuve» was explained as a meaning, not a tense): the strong
       preterites the dictionary doesn't list, from their stems; the conjugation below confirms the guess */
    if (!lem.size) { const m = /^(estuv|anduv|tuv|pud|pus|sup|hic|hiz|dij|quis|vin|traj|conduj|produj|traduj|hub|cup|mantuv|obtuv|detuv|contuv|propus|supus|compus|dispus|deshic|predij|contradij)(e|iste|o|imos|isteis|ieron|eron)$/.exec(w);
      const PS = { estuv: "estar", anduv: "andar", tuv: "tener", pud: "poder", pus: "poner", sup: "saber", hic: "hacer", hiz: "hacer", dij: "decir", quis: "querer", vin: "venir", traj: "traer", conduj: "conducir", produj: "producir", traduj: "traducir", hub: "haber", cup: "caber", mantuv: "mantener", obtuv: "obtener", detuv: "detener", contuv: "contener", propus: "proponer", supus: "suponer", compus: "componer", dispus: "disponer", deshic: "deshacer", predij: "predecir", contradij: "contradecir" };
      if (m) lem.add(PS[m[1]]); }
    /* v415 (S24 13:19: «duermas / duerman» had no reading — the dictionary lists only some forms — so «Te sugiero que duermas» could not
       be matched to «Les sugiero que duerman»): rebuild the infinitive from the stem (undoing ue/ie/i/u stem changes and the c/g/z
       spelling changes) when the verb list knows it; the conjugation below confirms it */
    if (!lem.size && w.length >= 3 && !(() => { try { return TG[w]; } catch (e) { return null; } })()) { try { if (VI && !adReadings.vs) adReadings.vs = new Set(VI.map((x) => x[0])); const VS = adReadings.vs;
        if (VS) for (let k = 1; k <= Math.min(6, w.length - 1) && lem.size < 3; k++) { const b = w.slice(0, -k); const bs = new Set([b, b.replace(/ue([^aeiouáéíóú]*)$/, "o$1"), b.replace(/ie([^aeiouáéíóú]*)$/, "e$1"), b.replace(/u([^aeiouáéíóú]*)$/, "o$1"), b.replace(/i([^aeiouáéíóú]*)$/, "e$1"), b.replace(/qu$/, "c"), b.replace(/gu$/, "g"), b.replace(/c$/, "z"), b.replace(/j$/, "g"), b.replace(/zc$/, "c"), b.replace(/g$/, "")]);
          const verbal = /(é|as|es|amos|emos|imos|áis|éis|aron|ieron|ásemos|ábamos|íamos|aban|ían|ías|abas|aría|ería|iría|arías|erías|irías|arán|erán|irán|arás|erás|irás|ando|iendo|an|en|aste|iste|ó|ió|aba|ará|erá|irá|aré|eré|iré|ado|ido)$/.test(w); /* v420: «tenías», «hacías», «estudiabas» (S24 13 Dec: «tenías doesn't fit here») */ /* v416: «alojan» (-an/-en are verb endings; plural nouns end in -s) */ /* a noun the dictionary lacks («recreo») must not turn into a verb */
          bs.forEach((x) => { if (x === b && !verbal) return; ["ar", "er", "ir"].forEach((e) => { if (VS.has(x + e)) lem.add(x + e); }); }); } } catch (e) {} }
    /* v416: a gerund, infinitive or command with pronouns on the end («alojándose», «quedándoles», «dímelo») reads as its verb */
    if (!lem.size && !adReadings.cl) { const m = /^(.+?(?:ndo|ar|er|ir|ír))(me|te|se|nos|os|le|les|lo|la|los|las)(lo|la|los|las|le|les)?$/.exec(w); if (m) { const base = m[1].normalize("NFD").replace(/([aeiou])\u0301(?=[a-zñ]*(?:ndo|r)$)/, "$1").normalize("NFC"); adReadings.cl = 1; let R = []; try { R = adReadings(base); } finally { adReadings.cl = 0; } if (R.length) return (adRdCache[w] = R.map((r) => Object.assign({}, r, { cl: m[2] }))); } }
    /* v423 (grading audit: «hago», «doy», «sigo», «seguí», «pedí» had no reading, so «hago» for «hace» was explained as another word): the
       irregular forms the dictionary doesn't list come from a reverse index of the common verbs, built once */
    const revAdd = () => { if ((() => { try { const g = TG[w]; return g && g[1] && g[1] !== "verb"; } catch (e) { return false; } })()) return; /* a dictionary noun («casa») is not read as a verb form */ if (w.length >= 2 && /[aeiouéíóá]$|ndo$|[aeiou]s$|[aeiou]n$|mos$|y$/.test(w)) { try { if (!adReadings.rev && VI && VI.length) adRevStep(null); const hit = adReadings.rev && adReadings.rev[w]; if (hit) hit.forEach((v) => lem.add(v)); } catch (e) {} } };
    if (!lem.size) revAdd();
    const out = [];
    const conjAll = () => lem.forEach((v) => { if (!/(ar|er|ir|ír)$/.test(v)) return; let R; try { R = adConj(v); } catch (e) { return; }
      ["pres", "pret", "impf", "fut", "cond", "subj", "subjRa", "subjSe", "subjFut"].forEach((t) => (R[t] || []).forEach((f, pi) => { if (f && f.toLowerCase() === w) out.push({ v, t: t === "subjSe" ? "subjRa" : t, pi }); }));
      if (R.part && R.part.toLowerCase() === w) out.push({ v, t: "part", pi: -1 });
      if (R.ger && R.ger.toLowerCase() === w) out.push({ v, t: "ger", pi: -1 });
      if (R.inf === w) out.push({ v, t: "inf", pi: -1 });
      if (R.imp) Object.keys(R.imp).forEach((p) => { if (String(R.imp[p]).toLowerCase() === w) out.push({ v, t: "imp", pi: p }); });
    });
    conjAll(); if (!out.length) { lem.clear(); revAdd(); conjAll(); } /* v423: «sigo» was guessed as «segar», which has no «sigo» */
    /* v423: «piensas» read as «piensar» too — keep only verbs the verb list knows when one of them fits */
    let out2 = out; try { if (VI && !adReadings.vs) adReadings.vs = new Set(VI.map((x) => x[0])); const VS = adReadings.vs; if (VS && out.some((r) => VS.has(r.v))) out2 = out.filter((r) => VS.has(r.v)); const tv = (v) => { try { const g = TG[v]; return g && g[1] === "verb"; } catch (e) { return false; } }; if (new Set(out2.map((r) => r.v)).size > 1 && out2.some((r) => tv(r.v))) out2 = out2.filter((r) => tv(r.v)); } catch (e) {}
    /* v423: an empty answer before the verb list has loaded is not kept («sigo» stayed unread for the whole session) */
    if (!out2.length && !(VI && adReadings.rev)) return out2;
    return (adRdCache[w] = out2);
  }
  // the verb index: 2,500 common verbs, built once — whole when it is needed at once, in slices by __adWarm
  const adRv = { k: 0, m: {} };
  function adRevStep(late) { const n = Math.min(VI.length, 2500), rv = adRv.m;
    for (; adRv.k < n; adRv.k++) { if (late && late()) return false; const v = VI[adRv.k][0]; if (!/(ar|er|ir|ír)$/.test(v)) continue; let C; try { C = adConj(v); } catch (e) { continue; } ["pres", "pret", "impf", "fut", "cond", "subj", "subjRa"].forEach((t) => (C[t] || []).concat([]).forEach((f) => { if (f) { const x = String(f).toLowerCase(); (rv[x] = rv[x] || new Set()).add(v); } })); [C.ger, C.part].forEach((f) => { if (f) { const x = String(f).toLowerCase(); (rv[x] = rv[x] || new Set()).add(v); } }); /* v459: «viendo», «visto» had no reading */ }
    adReadings.rev = rv; return true; }
  function adFormOf(v, w) { let R; try { R = adConj(v); } catch (e) { return null; } w = String(w).toLowerCase();
    for (const t of ["pres", "pret", "impf", "fut", "cond", "subj", "subjRa", "subjFut"]) { const k = (R[t] || []).findIndex((f) => f && f.toLowerCase() === w); if (k >= 0) return { v, t, pi: k }; }
    if (R.part === w) return { v, t: "part", pi: -1 }; if (R.ger === w) return { v, t: "ger", pi: -1 }; if (R.inf === w) return { v, t: "inf", pi: -1 }; return null; }
  const adConjCache = {};
  function adConj(v) { if (adConjCache[v]) return adConjCache[v]; const r = VI ? VI.find((x) => x[0] === v) : null; return (adConjCache[v] = CONJ.conjugate(v, r ? r[2] : "")); }
  // skills a Spanish sentence practises
  const AD_PERF = /\b(he|has|ha|hemos|habéis|han)\s+(no\s+)?\S+(ado|ido|to|cho|so)\b/i, AD_PLUS = /\b(había|habías|habíamos|habíais|habían)\s+\S+(ado|ido|to|cho|so)\b/i;
  function adTags(es) {
    const tags = new Set(), toks = adToks(es);
    if (AD_PLUS.test(es)) tags.add("v:plusc"); else if (AD_PERF.test(es)) tags.add("v:perf");
    toks.forEach((w, i) => {
      if (/^(el|la|los|las|un|una|de|que|a|en|y|o|se|me|te|lo|le|no|si|ya|muy|más|mi|tu|su)$/.test(adAcc(w))) return;
      const rd = adReadings(w); if (!rd.length) return;
      const ts = new Set(rd.map((r) => r.t).filter((t) => !/^(part|ger|inf)$/.test(t)));
      if (ts.size === 1 || !ts.has("pres")) ts.forEach((t) => tags.add("v:" + t)); else if (ts.size) tags.add("v:pres");
      if (rd.some((r) => r.v === "ser" || r.v === "estar")) tags.add("g:serestar");
    });
    if (tags.has("v:perf") || tags.has("v:plusc")) { tags.delete("v:part"); }
    if (toks.some((w) => w === "por" || w === "para")) tags.add("g:porpara");
    if (toks.some((w) => /^(usted|ustedes)$/.test(w))) tags.add("r:formal");
    if (/(^|[,;]\s*|\s)si\s/i.test(" " + es) && (tags.has("v:subjRa") || tags.has("v:cond"))) tags.add("g:si");
    if (toks.some((w, i) => /^(me|te|le|les|nos|os|lo)$/.test(w) && toks[i + 1] && adReadings(toks[i + 1]).length) || /\w(ndo|r)(lo|la|le|los|las|les|me|te|se|nos)\b/.test(es)) tags.add("g:pron");
    return [...tags];
  }

  /* ---------- the bank: what each level teaches ---------- */
  const AD_BANK = {};
  /* v355: one key per sentence CONTENT — the lessons give most sentences both ways («Nos levantamos tarde los domingos» and
     «We get up late on Sundays»), and a sentence seen one way counted as new the other way round */
  const adCk = (es) => "c:" + String(es || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zñ ]+/g, " ").replace(/^\s*(yo|tu|el|ella|usted|nosotros|nosotras|vosotros|ellos|ellas|ustedes)\s+/, "").replace(/\s+/g, " ").trim();
  /* v452: the verb index and the sentence banks, a slice at a time (true = there is more to do) */
  window.__adWarm = (ms) => { const t0 = performance.now(), late = () => performance.now() - t0 > (ms || 9); if (!VI || !VI.length) return true;
    if (!adReadings.rev) { if (!adRevStep(late)) return true; }
    const L6 = ["a1", "a2", "b1", "b2", "c1", "c2"]; let lv = "a1"; try { lv = String(curLvl() || "a1").toLowerCase(); } catch (e) {} const i = Math.max(0, L6.indexOf(lv));
    for (const l of [L6[i], L6[Math.min(5, i + 1)], L6[Math.max(0, i - 1)]]) { if (AD_BANK[l]) continue; if (late()) return true; const W = (adBank.w = adBank.w && adBank.w.l === l ? adBank.w : { l, out: adBank0(l), k: 0 }); while (W.k < W.out.length) { adFin(W.out[W.k++]); if (late()) return true; } AD_BANK[l] = W.out; adBank.w = null; }
    return false; };
  /* v464 (S24 29 Dec 07:57 and 11:28: the screen froze 1–4 s as practice started in a call; measured: the verb index was built in one go, because an animated
     call leaves the browser almost no idle moments): the pump builds it in 10-ms slices without waiting for an idle moment, from the moment a call opens;
     practice that starts before it is ready takes sentences without their grammar tags (adQuick), which are added when the index is there (adLate). */
  let AD_PUMP = 0; window.__adPump = () => { if (AD_PUMP) return; AD_PUMP = 1; let n = 0; const go = () => { let more = true; try { if (document.hidden || !VI || !VI.length) { if (n++ < 400) return setTimeout(go, 500); more = false; } else more = window.__adWarm(10); } catch (e) { more = false; } if (more && n++ < 3000) setTimeout(go, 14); else AD_PUMP = 0; }; go(); };
  function adQuick(lv) { if (AD_BANK[lv]) return AD_BANK[lv]; window.__adPump(); const out = adBank0(lv); out.forEach((it) => { if (it.ck) return; const es = it.dir === "en-es" ? it.ans[0] : it.src; it.tags = ["d:" + it.dir]; it.len = adToks(es).length; it.late = 1; }); return out; }
  function adLate(it) { if (it && it.late && adReadings.rev) { it.late = 0; try { adFin(it); } catch (e) {} } return it; }
  function adBank(lv) { if (AD_BANK[lv]) return AD_BANK[lv]; const out = adBank0(lv); out.forEach(adFin); return (AD_BANK[lv] = out); }
  function adFin(it) { if (it.ck) return; const es = it.dir === "en-es" ? it.ans[0] : it.src; it.tags = adTags(es); if (it.topic) it.tags.push(it.topic); it.tags.push("d:" + it.dir); it.len = adToks(es).length; it.ck = adCk(es); }
  function adBank0(lv) {
    const out = [], L = (typeof LXS !== "undefined" && LXS[lv]) || [];
    L.forEach((u, ui) => {
      const topic = "t:" + lv + "-" + ui;
      /* v389 (S24 call 9 Dec 05:27: «What did Ana tell you? — That she was very busy…» was asked as one item; only its first line was
         heard as the question, so the right answer «Qué te dijo Ana» could never pass): an exchange between two speakers gives its first
         line only, when both sides have the same number of lines */
      const turn1 = (x) => { const sp = (t) => String(t).replace(/^\s*[—–-]\s*/, "").split(/\s+[—–]\s*|\s*—\s*/).map((y) => y.trim()).filter(Boolean);
        if (!/—|\s–\s/.test(x[0] + " " + x[1])) return x; const a = sp(x[0]), b = sp(x[1]); return a.length === b.length && a.length > 1 ? [a[0], b[0]].concat(x.slice(2)) : null; };
      (u.tr || []).forEach((x, k) => { if (!x || !x[0] || !x[1]) return; let src = x[0], ans = String(x[1]).split("|");
        if (/—/.test(src)) { const A = ans.map((a) => turn1([a, src])).filter(Boolean); if (A.length !== ans.length) return; src = A[0][1]; ans = [...new Set(A.map((y) => y[0]))]; } /* v389: first line of an exchange */
        out.push({ id: lv + "-tr-" + ui + "-" + k, dir: "en-es", src, ans, note: x[2] || "", topic, ui }); });
      (u.e || []).forEach((x0, k) => { const x = x0 && x0[0] && x0[1] ? turn1(x0) : null; if (!x || !x[0] || !x[1]) return; out.push({ id: lv + "-e-" + ui + "-" + k, dir: "es-en", src: x[0], ans: [x[1]], topic, ui });
        if (k % 2 === 0) out.push({ id: lv + "-er-" + ui + "-" + k, dir: "en-es", src: x[1], ans: [x[0]], topic, ui, single: 1 }); });
    });
    const n = L.length || 1;
    try { LISTEN.filter((x) => x.lvl === lv).forEach((x) => x.paras.forEach((p, pi) => (p.s || []).forEach((s2, si) => {
      const es = s2[0], en = s2[1], w = String(es || "").split(/\s+/).length; if (!es || !en || w < 4 || w > 16 || /[«»"“]/.test(es) || !/^[¿¡A-ZÁÉÍÓÚÑ]/.test(es) || !/[.?!]$/.test(es.trim()) || (pi + si) % 3) return;
      out.push({ id: lv + "-x-" + x.id + "-" + pi + "-" + si, dir: "es-en", src: es, ans: [en], topic: null, ui: Math.floor(n / 2), from: x.t }); }))); } catch (e) {}
    return out;
  }

  /* ---------- the generator: new sentences for a tense, mood or register ---------- */
  const AD_BE = ["be", "is", "was", "been"];
  const AD_VERBS = [ // infinitive, English [base, 3rd person, past, participle], complements [Spanish, English], first level (0 = A1)
    ["hablar", ["speak", "speaks", "spoke", "spoken"], [["español con mis vecinos", "Spanish with my neighbours"], ["por teléfono con mi madre", "on the phone with my mother"]], 0],
    ["comer", ["eat", "eats", "ate", "eaten"], [["en casa", "at home"], ["mucha fruta", "a lot of fruit"]], 0],
    ["vivir", ["live", "lives", "lived", "lived"], [["en el centro", "in the centre"], ["cerca del mar", "near the sea"]], 0],
    ["trabajar", ["work", "works", "worked", "worked"], [["en una oficina", "in an office"], ["desde casa", "from home"]], 0],
    ["estudiar", ["study", "studies", "studied", "studied"], [["para el examen", "for the exam"], ["en la biblioteca", "in the library"]], 0],
    ["beber", ["drink", "drinks", "drank", "drunk"], [["agua", "water"], ["café con leche", "coffee with milk"]], 0],
    ["escribir", ["write", "writes", "wrote", "written"], [["un correo a mi jefe", "an email to my boss"], ["una carta", "a letter"]], 0],
    ["leer", ["read", "reads", "read", "read"], [["el periódico", "the newspaper"], ["una novela", "a novel"]], 0],
    ["comprar", ["buy", "buys", "bought", "bought"], [["pan en la panadería", "bread at the bakery"], ["un regalo", "a present"]], 0],
    ["tener", ["have", "has", "had", "had"], [["mucho trabajo", "a lot of work"], ["un perro", "a dog"]], 0],
    ["ir", ["go", "goes", "went", "gone"], [["al mercado", "to the market"], ["a la playa", "to the beach"]], 0],
    ["hacer", ["do", "does", "did", "done"], [["los deberes", "the homework"], ["ejercicio", "exercise"]], 0],
    ["ver", ["watch", "watches", "watched", "watched"], [["una película", "a film"], ["las noticias", "the news"]], 0],
    ["jugar", ["play", "plays", "played", "played"], [["al fútbol", "football"], ["al ajedrez", "chess"]], 0],
    ["cocinar", ["cook", "cooks", "cooked", "cooked"], [["la cena", "dinner"], ["arroz con pollo", "chicken and rice"]], 0],
    ["viajar", ["travel", "travels", "travelled", "travelled"], [["a México", "to Mexico"], ["en tren", "by train"]], 0],
    ["estar", AD_BE, [["en casa", "at home"], ["muy cansad{o}", "very tired"]], 0],
    ["salir", ["go out", "goes out", "went out", "gone out"], [["con mis amigos", "with my friends"]], 1],
    ["volver", ["come back", "comes back", "came back", "come back"], [["a casa tarde", "home late"]], 1],
    ["dormir", ["sleep", "sleeps", "slept", "slept"], [["ocho horas", "eight hours"], ["muy bien", "very well"]], 1],
    ["pedir", ["order", "orders", "ordered", "ordered"], [["un café", "a coffee"], ["la cuenta", "the bill"]], 1],
    ["decir", ["tell", "tells", "told", "told"], [["la verdad", "the truth"]], 1],
    ["traer", ["bring", "brings", "brought", "brought"], [["el postre", "dessert"], ["vino", "wine"]], 1],
    ["poner", ["set", "sets", "set", "set"], [["la mesa", "the table"]], 1],
    ["conocer", ["meet", "meets", "met", "met"], [["a gente nueva", "new people"]], 2],
    ["empezar", ["start", "starts", "started", "started"], [["un curso de cocina", "a cooking course"]], 2],
    ["elegir", ["choose", "chooses", "chose", "chosen"], [["el restaurante", "the restaurant"]], 3],
  ];
  // es, person index, English subject, English object, gender/number for agreement, label shown in English prompts
  function adPersons() { const P = [["yo", 0, "I", "me", "?"], ["tú", 1, "you", "you", "?", "tú"], ["él", 2, "he", "him", "o"], ["ella", 2, "she", "her", "a"], ["nosotros", 3, "we", "us", "os"], ["ellos", 5, "they", "them", "os"], ["usted", 2, "you", "you", "?", "usted, formal"], ["ustedes", 5, "you", "you", "os", "ustedes, plural"]];
    if (S.region === "es") P.push(["vosotros", 4, "you", "you", "os", "vosotros, plural"]); return P; }
  const AD_GT = { a1: ["pres"], a2: ["pres", "pret", "impf", "fut", "perf", "imp"], b1: ["pres", "pret", "impf", "fut", "perf", "cond", "subj", "imp"], b2: ["pret", "impf", "fut", "perf", "cond", "subj", "subjRa", "si", "imp"], c1: ["pret", "impf", "perf", "cond", "subj", "subjRa", "si", "plusc", "imp"], c2: ["pret", "impf", "perf", "cond", "subj", "subjRa", "si", "plusc", "imp"] };
  const AD_CUE = { pres: [["Todos los días", "every day"], ["Los fines de semana", "at weekends"]], pret: [["Ayer", "yesterday"], ["El sábado pasado", "last Saturday"]], impf: [["Todos los veranos", "every summer"], ["Antes", "before"]], fut: [["Mañana", "tomorrow"], ["El año que viene", "next year"]], cond: [["Con más tiempo", "With more time,", "start"]], perf: [["Hoy", "today"], ["Esta semana", "this week"]], plusc: [["Cuando llegué", "when I arrived"]] };
  const adCap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const adPick1 = (a) => a[Math.floor(Math.random() * a.length)];
  function adEnVP(V, t, P, neg) { // English verb phrase
    const [b, s3, past, pp] = V[1], be = V[1] === AD_BE, he = /^(he|she)$/.test(P[2]), I = P[2] === "I", base = b;
    const bePres = I ? "am" : he ? "is" : "are", bePast = I || he ? "was" : "were";
    if (t === "pres") return be ? bePres + (neg ? " not" : "") : neg ? (he ? "does not " : "do not ") + base : he ? s3 : base;
    if (t === "pret") return be ? bePast + (neg ? " not" : "") : neg ? "did not " + base : past;
    if (t === "impf") return neg ? "did not use to " + base : "used to " + base;
    if (t === "fut") return (neg ? "will not " : "will ") + base;
    if (t === "cond") return (neg ? "would not " : "would ") + base;
    if (t === "perf") return (he ? "has " : "have ") + (neg ? "not " : "") + (be ? "been" : pp);
    if (t === "plusc") return "had " + (neg ? "not " : "") + (be ? "been" : pp);
    return base;
  }
  function adEsVP(V, t, P, neg) { const R = adConj(V[0]), pi = P[1]; let f;
    if (t === "perf") f = adConj("haber").pres[pi] + " " + R.part; else if (t === "plusc") f = adConj("haber").impf[pi] + " " + R.part; else f = R[t][pi];
    return (neg ? "no " : "") + f; }
  const adAgree = (s, P) => s.replace(/\{o\}/g, P[4] === "a" ? "a" : P[4] === "os" ? "os" : "o");
  const adAgreeAlt = (s, P) => P[4] === "?" && /\{o\}/.test(s) ? [s.replace(/\{o\}/g, "o"), s.replace(/\{o\}/g, "a")] : [adAgree(s, P)];
  function adGen(lv, want, vInf, force) {
    // want: a tense/frame key (pres, pret, …, si, imp) or null = any for the level; vInf (v382): this verb when the list has it
    const li = AD_LVS.indexOf(lv), st = adSt("tr", lv), ts = AD_GT[lv] || AD_GT.a2, t = want && (ts.concat(["pres"]).includes(want) || (force && adWantOK(want))) ? want : adPick1(ts);
    const verbs = AD_VERBS.filter((v) => v[3] <= Math.max(0, li) && !(t === "imp" && /^(tener|estar|conocer)$/.test(v[0]))), V = (vInf && AD_VERBS.find((v) => v[0] === vInf)) || adPick1(verbs.length ? verbs : AD_VERBS), C = adPick1(V[2]);
    let P = adPick1(adPersons()); const neg = li >= 1 && Math.random() < 0.15 + st.diff * 0.25;
    const dir = Math.random() < 0.5 ? "en-es" : "es-en", tags = ["gen", "d:" + dir];
    const subjEs = (P2, force) => (force || /^(él|ella|usted|ustedes)$/.test(P2[0]) || Math.random() < 0.35 ? P2[0] + " " : "");
    let es = [], en = [], label = P[5] ? " (" + P[5] + ")" : "";
    if (t === "imp") {
      if (!/^(tú|usted|ustedes)$/.test(P[0])) { const nm = Math.random() < 0.5 ? "usted" : "tú"; P = adPersons().find((x) => x[0] === nm); }
      const R = adConj(V[0]), key = P[0] === "tú" ? "tu" : P[0] === "usted" ? "ud" : "uds";
      const f = neg ? R.impNeg[key] : R.imp[key], c = adAgreeAlt(C[0], P);
      es = c.map((cc) => adCap((neg ? "" : "Por favor, ") + f + " " + cc + (neg ? ", por favor" : "")) + ".");
      en = [(neg ? "Please do not " : "Please ") + V[1][0] + " " + C[1] + "."]; label = " (" + P[5] + ")"; tags.push("v:imp"); if (P[0] !== "tú") tags.push("r:formal");
    } else if (t === "subj") {
      const me = P[0] === "yo", R = adConj(V[0]), f = (neg ? "no " : "") + R.subj[P[1]], c = adAgreeAlt(C[0], P), frame = Math.random() < 0.5 && !me;
      es = c.map((cc) => frame ? "Quiero que " + subjEs(P) + f + " " + cc + "." : "Es importante que " + subjEs(P) + f + " " + cc + ".");
      en = [frame ? "I want " + P[3] + (neg ? " not" : "") + " to " + V[1][0] + " " + C[1] + "." : "It is important for " + P[3] + (neg ? " not" : "") + " to " + V[1][0] + " " + C[1] + "."]; tags.push("v:subj");
    } else if (t === "subjRa") {
      const R = adConj(V[0]), f = (neg ? "no " : "") + R.subjRa[P[1]], c = adAgreeAlt(C[0], P), be = V[1] === AD_BE;
      es = c.map((cc) => "Ojalá " + subjEs(P) + f + " " + cc + ".");
      const pastEn = be ? "were" : V[1][2]; en = ["I wish " + P[2] + " " + (neg ? (be ? "were not" : "did not " + V[1][0]) : pastEn) + " " + C[1] + "."]; tags.push("v:subjRa");
    } else if (t === "si") {
      const T = adConj("tener"), R = adConj(V[0]), c = adAgreeAlt(C[0], P);
      es = c.map((cc) => "Si " + subjEs(P) + T.subjRa[P[1]] + " más tiempo, " + (neg ? "no " : "") + R.cond[P[1]] + " " + cc + ".");
      en = ["If " + P[2] + " had more time, " + P[2] + " would " + (neg ? "not " : "") + V[1][0] + " " + C[1] + "."]; tags.push("g:si", "v:subjRa", "v:cond");
    } else {
      const cue = AD_CUE[t] ? adPick1(AD_CUE[t]) : null, vp = adEsVP(V, t, P, neg), c = adAgreeAlt(C[0], P);
      es = c.map((cc) => adCap((cue ? cue[0] + " " + (subjEs(P) ? subjEs(P) : "") : subjEs(P)) + vp + " " + cc).replace(/\s+/g, " ").trim() + ".");
      const subjEn = cue && cue[2] === "start" ? (P[2] === "I" ? "I" : P[2]) : P[2];
      const e1 = cue && cue[2] === "start" ? cue[1] + " " + subjEn + " " + adEnVP(V, t, P, neg) + " " + C[1] + "." : adCap(P[2] + " " + adEnVP(V, t, P, neg) + " " + C[1] + (cue ? " " + cue[1] : "")) + ".";
      en = [e1]; if (t === "impf") en.push(adCap(P[2] + " " + (neg ? "did not " + V[1][0] : (V[1] === AD_BE ? (/^(I|he|she)$/.test(P[2]) ? "was" : "were") : V[1][2])) + " " + C[1] + (cue ? " " + cue[1] : "")) + ".");
      if (t === "fut") en.push(adCap(P[2] + " " + (P[2] === "I" ? "am" : /^(he|she)$/.test(P[2]) ? "is" : "are") + (neg ? " not" : "") + " going to " + V[1][0] + " " + C[1] + (cue ? " " + cue[1] : "")) + ".");
      tags.push("v:" + t);
    }
    if (/^(usted|ustedes)$/.test(P[0]) && !tags.includes("r:formal")) tags.push("r:formal");
    if (V[0] === "estar") tags.push("g:serestar");
    const it = { id: "g-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6), dir, gen: 1, tags, len: adToks(es[0]).length, ui: 0 };
    if (dir === "en-es") { it.src = en[0].replace(/\.$/, "") + label + "."; it.ans = es; it.note = adGenNote(t, V, P); }
    else { it.src = es[0]; it.ans = en; it.note = adGenNote(t, V, P); }
    return it;
  }
  /* ---------- v382: more kinds of translation practice for one tense, mood or verb ----------
     adWantOK: any tense the generator can make (coaching asks for it whatever the learner's level). adGenForm: just the verb
     («we had (tener)» → «tuvimos»; subjunctive / commands as a fill-in). adGenTrans: the same sentence in another tense
     («Dilo en pasado: Nosotros comemos en casa.» → «Nosotros comimos en casa.»). */
  const AD_ALLT = ["pres", "pret", "impf", "fut", "perf", "cond", "subj", "subjRa", "si", "imp", "plusc"];
  function adWantOK(t) { return AD_ALLT.includes(t) ? t : null; }
  const AD_TNAME = { pres: "presente", pret: "pretérito (pasado)", impf: "imperfecto", fut: "futuro", perf: "pretérito perfecto", cond: "condicional", subj: "presente de subjuntivo", subjRa: "imperfecto de subjuntivo", imp: "imperativo", plusc: "pluscuamperfecto", si: "frase con «si»" };
  function adFormVerb(lv, vInf) { const li = Math.max(0, AD_LVS.indexOf(lv)); return (vInf && AD_VERBS.find((v) => v[0] === vInf)) || adPick1(AD_VERBS.filter((v) => v[3] <= Math.max(1, li))); }
  function adGenForm(lv, t, vInf) {
    const V = adFormVerb(lv, vInf), R = adConj(V[0]), Ps = adPersons().filter((p) => !p[5] || p[0] === "tú"), P = adPick1(t === "subj" || t === "subjRa" ? Ps.filter((p) => p[0] !== "yo") : Ps);
    const it = { id: "f-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6), dir: "en-es", gen: 1, form: 1, tags: ["gen", "v:" + t, "k:form"], ui: 0, len: 2, verb: V[0], t };
    if (t === "subj" || t === "subjRa") { const f = R[t][P[1]], fr = t === "subj" ? "Quiero que " : "Quería que ";
      it.ask = "Completa con «" + V[0] + "»: «" + fr + P[0] + "…»"; it.src = fr + P[0] + " … (" + V[0] + ")"; it.ans = [fr + P[0] + " " + f, P[0] + " " + f, f]; }
    else if (t === "imp") { const T = adPick1([["tu", "un amigo", "tú"], ["ud", "un cliente", "usted"]]), f = R.imp[T[0]];
      it.ask = "Dile a " + T[1] + " que lo haga, con «" + V[0] + "» (" + T[2] + ")."; it.src = V[1][0] + "! (" + T[2] + ")"; it.ans = [f]; }
    else { const en = P[2] + " " + adEnVP(V, t, P, false), f = adEsVP(V, t, P, false);
      it.ask = "Traduce el verbo: " + en + " (" + V[0] + ")."; it.src = en + " (" + V[0] + ")"; it.ans = [f, P[0] + " " + f]; }
    it.note = ""; it.ck = "form:" + it.ans[0]; return it;
  }
  /* v383 (S24 log 8 Dec 19:56: after a review of agreement, the practice sentence was «I don't know if it would be worth buying a new
     car» — nothing to do with agreement): article + noun + adjective sentences that test gender and number */
  const AG_N = [["casa", "house", "f"], ["libro", "book", "m"], ["mesa", "table", "f"], ["perro", "dog", "m"], ["gato", "cat", "m"], ["ciudad", "city", "f", "ciudades"], ["problema", "problem", "m"], ["mano", "hand", "f"], ["flor", "flower", "f", "flores"], ["árbol", "tree", "m", "árboles"], ["camisa", "shirt", "f"], ["ventana", "window", "f"], ["playa", "beach", "f"], ["día", "day", "m"], ["idea", "idea", "f"], ["edificio", "building", "m"], ["calle", "street", "f"], ["restaurante", "restaurant", "m"], ["mapa", "map", "m"], ["foto", "photo", "f"], ["canción", "song", "f", "canciones"], ["hotel", "hotel", "m", "hoteles"]];
  const AG_A = [["rojo", "red", "c"], ["blanco", "white", "c"], ["negro", "black", "c"], ["nuevo", "new", "s"], ["viejo", "old", "s"], ["grande", "big", "s"], ["pequeño", "small", "s"], ["bonito", "pretty", "s"], ["caro", "expensive", "s"], ["barato", "cheap", "s"], ["moderno", "modern", "s"], ["famoso", "famous", "s"]];
  const agF = (a, g, pl) => { let w = a; if (g === "f" && /o$/.test(w)) w = w.slice(0, -1) + "a"; return pl ? w + (/[aeiou]$/.test(w) ? "s" : "es") : w; };
  const agNP = (n, pl) => pl ? (n[3] || n[0] + "s") : n[0], agEP = (n, pl) => pl ? (/[^aeiou]y$/.test(n[1]) ? n[1].slice(0, -1) + "ies" : n[1] + (/(s|sh|ch|x)$/.test(n[1]) ? "es" : "s")) : n[1];
  /* v388 (S24 call 9 Dec: «The white idea is cheap», «I have a big beach»): each noun takes only adjectives that make sense with it,
     the two adjectives never contradict each other, and only things you can own go in «I have…» */
  const AG_OK = { casa: "blanco rojo nuevo viejo grande pequeño bonito caro barato moderno", libro: "rojo negro nuevo viejo grande pequeño caro barato famoso", mesa: "blanco negro nuevo viejo grande pequeño bonito caro barato moderno", perro: "blanco negro viejo grande pequeño bonito famoso", gato: "blanco negro viejo grande pequeño bonito", ciudad: "viejo grande pequeño bonito caro moderno famoso", problema: "nuevo viejo grande pequeño", mano: "grande pequeño bonito", flor: "rojo blanco grande pequeño bonito", árbol: "viejo grande pequeño bonito famoso", camisa: "rojo blanco negro nuevo viejo bonito caro barato", ventana: "nuevo viejo grande pequeño moderno", playa: "grande pequeño bonito famoso", día: "bonito", idea: "nuevo bonito", edificio: "blanco viejo grande moderno famoso nuevo", calle: "viejo grande pequeño bonito famoso", restaurante: "nuevo viejo pequeño bonito caro barato moderno famoso", mapa: "nuevo viejo grande pequeño", foto: "nuevo viejo grande pequeño bonito famoso", canción: "nuevo viejo bonito famoso", hotel: "viejo grande pequeño bonito caro barato moderno famoso" };
  const AG_HAVE = /^(casa|libro|mesa|perro|gato|camisa|mapa|foto|idea|problema|flor)$/, AG_X = [["nuevo", "viejo"], ["grande", "pequeño"], ["caro", "barato"], ["moderno", "viejo"], ["blanco", "negro"], ["rojo", "blanco"], ["rojo", "negro"]];
  const agOk = (n, a) => (AG_OK[n[0]] || "").split(" ").includes(a[0]), agClash = (a, b) => AG_X.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
  function adGenAgree(lv) {
    const have = Math.random() >= 0.5, N0 = AG_N.filter((n) => (!have || AG_HAVE.test(n[0])) && AG_A.filter((a) => agOk(n, a)).length >= (have ? 1 : 2));
    const n = adPick1(N0), pl = Math.random() < 0.5 && n[0] !== "día", g = n[2], As = AG_A.filter((a) => agOk(n, a)), Ac = As.filter((x) => x[2] === "c"), A = adPick1(Ac.length && Math.random() < 0.6 ? Ac : As), Bs = As.filter((x) => x[2] === "s" && x[0] !== A[0] && !agClash(x[0], A[0])), B = Bs.length ? adPick1(Bs) : null;
    const det = g === "f" ? (pl ? "las" : "la") : (pl ? "los" : "el"), np = agNP(n, pl), it = { id: "ag-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6), dir: "en-es", gen: 1, tags: ["gen", "g:agree", "g:article"], ui: 0, t: "agree" };
    /* v392 (Tab S9 FE 9 Dec 09:11: «los pequeños restaurantes…» was steered to «Los restaurantes pequeños…»): pequeño, nuevo, viejo, bonito
       and grande (gran) can stand before the noun too — both orders count */
    const preA = /^(pequeño|nuevo|viejo|bonito|grande)$/.test(A[0]), preF = A[0] === "grande" ? (pl ? "grandes" : "gran") : agF(A[0], g, pl);
    if (!have && B) { const D0 = det.charAt(0).toUpperCase() + det.slice(1), es = D0 + " " + np + " " + agF(A[0], g, pl) + " " + (pl ? "son" : "es") + " " + agF(B[0], g, pl) + ".";
      it.src = "The " + A[1] + " " + agEP(n, pl) + " " + (pl ? "are" : "is") + " " + B[1] + "."; it.ans = [es]; if (preA) it.ans.push(D0 + " " + preF + " " + np + " " + (pl ? "son" : "es") + " " + agF(B[0], g, pl) + "."); }
    else { const k = pl ? adPick1([["dos", "two"], ["tres", "three"], [g === "f" ? "unas" : "unos", "some"]]) : [g === "f" ? "una" : "un", /^[aeiou]/.test(A[1]) ? "an" : "a"];
      const es = "Tengo " + k[0] + " " + np + " " + agF(A[0], g, pl) + ".";
      it.src = "I have " + k[1] + " " + A[1] + " " + agEP(n, pl) + "."; it.ans = [es, "Yo t" + es.slice(1)]; if (preA) { const e2 = "Tengo " + k[0] + " " + preF + " " + np + "."; it.ans.push(e2, "Yo t" + e2.slice(1)); } }
    it.len = it.ans[0].split(/\s+/).length; it.note = ""; it.ck = "ag:" + it.ans[0]; return it;
  }
  window.__adGenAgree = adGenAgree;
  /* v390 (S24 9 Dec 07:16: the ser/estar review practised «That's the neighbour whose son plays the piano…»): sentences whose only
     difficulty is ser or estar — [English, Spanish, other accepted answers…] */
  const SE_S = [["I am a teacher.", "Soy profesor.", "Soy profesora.", "Soy maestro.", "Soy maestra."], ["I am tired today.", "Estoy cansado hoy.", "Estoy cansada hoy.", "Hoy estoy cansado.", "Hoy estoy cansada."], ["My house is big.", "Mi casa es grande."], ["My house is near the park.", "Mi casa está cerca del parque."], ["The coffee is cold.", "El café está frío."], ["Ana is from Colombia.", "Ana es de Colombia."], ["Ana is in Colombia.", "Ana está en Colombia."], ["We are friends.", "Somos amigos.", "Somos amigas."], ["We are at home.", "Estamos en casa."], ["The door is open.", "La puerta está abierta."], ["It is three o'clock.", "Son las tres."], ["Today is Monday.", "Hoy es lunes."], ["The party is at my house.", "La fiesta es en mi casa."], ["The children are happy today.", "Los niños están contentos hoy.", "Los niños están felices hoy.", "Hoy los niños están contentos."], ["My brother is tall.", "Mi hermano es alto."], ["My brother is sick.", "Mi hermano está enfermo."], ["The soup is very good.", "La sopa está muy buena.", "La sopa está muy rica."], ["She is a doctor.", "Es médica.", "Ella es médica.", "Es doctora.", "Ella es doctora."], ["Where are you?", "¿Dónde estás?", "¿Dónde está?", "¿Dónde están?"], ["Where are you from?", "¿De dónde eres?", "¿De dónde es?", "¿De dónde son?"], ["The shop is closed.", "La tienda está cerrada."], ["The table is made of wood.", "La mesa es de madera."], ["I am ready.", "Estoy listo.", "Estoy lista."], ["He is very clever.", "Es muy listo.", "Él es muy listo.", "Es muy inteligente.", "Él es muy inteligente."], ["The keys are on the table.", "Las llaves están en la mesa.", "Las llaves están sobre la mesa."], ["This book is mine.", "Este libro es mío."], ["I am studying.", "Estoy estudiando."], ["The film is boring.", "La película es aburrida."], ["I am bored.", "Estoy aburrido.", "Estoy aburrida."], ["Panama City is the capital.", "Ciudad de Panamá es la capital.", "La ciudad de Panamá es la capital."]];
  function adGenSerEstar(seen) { const P = SE_S.filter((x) => !(seen || []).includes("se:" + x[1])), x = adPick1(P.length ? P : SE_S);
    return { id: "se:" + x[1], dir: "en-es", gen: 1, tags: ["gen", "g:serestar"], ui: 0, t: "serestar", src: x[0], ans: x.slice(1), len: x[1].split(/\s+/).length, note: "", ck: "se:" + x[1] }; }
  window.__adGenSerEstar = adGenSerEstar;
  function adGenTrans(lv, t, vInf) {
    const V = adFormVerb(lv, vInf), C = adPick1(V[2]), sub = t === "subj", P = adPick1(adPersons().filter((p) => !p[5] && (!sub || p[0] !== "yo")));
    const from = t === "pres" ? "pret" : "pres", c = adAgree(C[0], P), base = adCap(P[0] + " " + adEsVP(V, from, P, false) + " " + c) + ".";
    let ans, ask;
    if (sub) { const f = adConj(V[0]).subj[P[1]]; ans = ["Quiero que " + P[0] + " " + f + " " + c, "Quiero que " + f + " " + c]; ask = "Empieza con «Quiero que»: «" + base + "»"; }
    else { const tgt = P[0] + " " + adEsVP(V, t, P, false) + " " + c; ans = [adCap(tgt)].concat((AD_CUE[t] || []).map((q) => q[0] + " " + tgt)); ask = "Cambia esta frase en español al " + (AD_TNAME[t] || t) + ": «" + base + "»"; } /* v385 (S24 log 8 Dec 22:49: «Dilo en condicional: Nosotros salimos…» sounded like Spanish to translate into Spanish) */
    return { id: "x-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6), dir: "en-es", gen: 1, trans: 1, tags: ["gen", "v:" + t, "k:trans"], ui: 0, len: adToks(ans[0]).length, src: base, ask, ans, note: "", verb: V[0], t, ck: "trans:" + ans[0] };
  }
  /* v382 (Tab S9 FE log 16:24: «tranque» — Panama for a traffic jam — and «Mi jefe…» for «My boss…» were marked wrong):
     regional words for the same thing count, and a person noun may be either gender when the English doesn't say which */
  /* v442 (S24 call 19 Dec 08:33: «esta boleta es para ti» for «This ticket is for you» got «boleta means 'ticket'; we need the word for
     'banknote'»): a ticket is boleto / boleta / billete / tiquete / pasaje / ticket depending on the country — all the same answer
     (a «billete de 20 dólares» stays a banknote) */
  const AD_TKF = { esta: "este", la: "el", una: "un", esa: "ese", aquella: "aquel", nuestra: "nuestro", estas: "estos", las: "los", unas: "unos", esas: "esos", nuestras: "nuestros", aquellas: "aquellos" };
  const adTicket = (t) => String(t).replace(/(^|[^a-záéíóúñü])(?:(esta|la|una|esa|aquella|nuestra|estas|las|unas|esas|nuestras|aquellas|este|el|un|ese|aquel|nuestro|estos|los|unos|esos|nuestros|aquellos|mi|tu|su|mis|tus|sus) )?(boletas?|boletos?|tiquetes?|tickets?|pasajes?|billetes?)(?![a-záéíóúñü])(?! de (?:\d|cien|mil|veinte|diez|cincuenta|cinco|un |d[oó]lar|euro|peso))/gi, (m, a, d, n) => a + (d ? (/^boleta/i.test(n) ? AD_TKF[d.toLowerCase()] || d : d) + " " : "") + (/s$/i.test(n) ? "boletos" : "boleto")); /* the determiner changes only with the feminine «boleta» («las boletos» stays wrong) */
  const adRegW = (t) => adTicket(t).replace(/(^|[^a-záéíóúñü])(cv|c\.v\.|curr[ií]culum vitae|curr[ií]culo|hoja de vida)(?![a-záéíóúñü])/gi, (m, a) => a + "currículum").replace(/(^|[^a-záéíóúñü])(tranque|tranc[oó]n|atasco|embotellamiento|congesti[oó]n)(?![a-záéíóúñü])/gi, (m, a) => a + "tráfico").replace(/(^|[^a-záéíóúñü])chicos(?![a-záéíóúñü])/gi, (m, a) => a + "niños").replace(/(^|[^a-záéíóúñü])(mam[aá]|mami)(?![a-záéíóúñü])/gi, (m, a) => a + "madre").replace(/(^|[^a-záéíóúñü])(pap[aá]|papi)(?![a-záéíóúñü])/gi, (m, a) => a + "padre").replace(/(^|\s)(jug[a-záéíóúñ]+|jueg[a-záéíóúñ]+) al? (?:la |los |las )?(f[uú]tbol|football|tenis|b[eé]isbol|baloncesto|b[aá]squet(?:bol)?|voleibol|golf|ajedrez|cartas|videojuegos)(?![a-záéíóúñü])/gi, (m, a, b, c) => a + b + " " + (/^foot|^f[uú]t/i.test(c) ? "fútbol" : c)).replace(/(^|\s)(jug[a-záéíóúñ]+|jueg[a-záéíóúñ]+) (football|futbol)(?![a-záéíóúñü])/gi, "$1$2 fútbol") /* v449: Latin America plays «fútbol», Spain «al fútbol» */.replace(/(^|[^a-záéíóúñü])(los |unos |muchos |)vegetales(?![a-záéíóúñü])/gi, (m, a, b) => a + ({ "los ": "las ", "unos ": "unas ", "muchos ": "muchas " }[b.toLowerCase()] || "") + "verduras") /* v448: «vegetales» is the everyday word in Panama and the Caribbean */.replace(/(^|[^a-záéíóúñü])(abuel)it([oa]s?)(?![a-záéíóúñü])/gi, (m, a, b, c) => a + b + c) /* v447: «mi abuelita» for «my grandmother» */ /* v415: «mi mamá quiere…» for «my mother» */
    /* v453 (Tab 28 Dec 17:30: «en la ciudad de Panamá» was told to leave out «la»): «(la) Ciudad de Panamá / México…» and the countries that may take an article */
    .replace(/(^|[^a-záéíóúñü])panam[aá] (?:ciudad|city)(?![a-záéíóúñü])/gi, (m, a) => a + "Panamá") /* v454 */ .replace(/(^|[^a-záéíóúñü])la ciudad de (panam[aá]|m[eé]xico|guatemala|nueva york|buenos aires|madrid|la habana)(?![a-záéíóúñü])/gi, (m, a, c) => a + "ciudad de " + c)
    .replace(/(^|[^a-záéíóúñü])(el|al|del) (per[uú]|ecuador|brasil|uruguay|paraguay|canad[aá]|jap[oó]n|panam[aá])(?![a-záéíóúñü])/gi, (m, a, d, c) => a + ({ al: "a ", del: "de " }[d.toLowerCase()] || "") + c)
    .replace(/(^|[^a-záéíóúñü])la (argentina|china|india)(?=\s*(?:[.,!?;]|$))/gi, (m, a, c) => a + c).replace(/(^|[^a-záéíóúñü])los estados unidos(?![a-záéíóúñü])/gi, (m, a) => a + "estados unidos")
    /* v422 (S24 23:45: «…hacer una cita con el doctor» was told «add the word for doctor: médico» and «hacer means to do»): el doctor = el
       médico; hacer / sacar / agendar / pedir (una) cita = pedir cita (Latin America says «hacer una cita» too) */
    .replace(/(^|[^a-záéíóúñü])(el|la|al|del) doctor(a)?(?![a-záéíóúñü])/gi, (m, a, d, f) => a + d + (f ? " médica" : " médico"))
    .replace(/(^|[^a-záéíóúñü])(hacer|haces|hace|haga|hagas|sacar|sacas|saca|saque|agendar|agendas|agenda|pedir|pides|pide|pida|pidas)( una)? cita(?![a-záéíóúñü])/gi, (m, a, v) => a + ({ haces: "pides", hace: "pide", haga: "pida", hagas: "pidas", sacas: "pides", saca: "pide", saque: "pida", agendas: "pides", agenda: "pide" }[v.toLowerCase()] || (/^(hacer|sacar|agendar|pedir)$/i.test(v) ? "pedir" : v.toLowerCase())) + " cita")
    /* v401 (S24 11:59: «ya escribieron el correo electrónico» — «electrónico isn't in this sentence»; «en 5 años tendré…» — «we need dentro»):
       the email / el correo (electrónico) / el mail are one word here, and «en» or «dentro de» + an amount of time from now say the same */
    .replace(/(^|[^a-záéíóúñü])(correo electr[oó]nico|e-?mail|mail|imeil|meil)(?![a-záéíóúñü])/gi, (m, a) => a + "correo")
    .replace(/(^|[^a-záéíóúñü])dentro de\s+((?:[a-záéíóúñü0-9]+\s+){1,2}?)(a[ñn]os?|meses|mes|semanas?|d[ií]as?|horas?|minutos?|ratos?)(?![a-záéíóúñü])/gi, (m, a, n, u) => a + "en " + n + u);
  /* v423 (grading audit, tools/GRADING_AUDIT.md): everyday phrasings that mean the same, mapped to one form on both sides so either is right.
     Each group was a real valid answer marked wrong by the audit corpus. «en» = the English sentence (some groups depend on it). */
  const B = "(^|[^a-záéíóúñü])", E_ = "(?![a-záéíóúñü])";
  const AD_PHR = [
    /* v445 (Tab 22 Dec 19:15: «si yo fuera tú» for 'If I were you' was told «en», «lugar»): the ways Spanish gives advice «in your place» */
    [/(?:si (?:yo )?(?:fuera|fuese) t[uú]|si (?:yo )?(?:estuviera|estuviese) en tu lugar|yo que t[uú]|yo de ti|yo[,]? en tu lugar|en tu lugar[,]?(?: yo)?),?/, "yo en tu lugar"],
    [/(?:si (?:yo )?(?:fuera|fuese) usted|si (?:yo )?(?:estuviera|estuviese) en su lugar|yo que usted|yo de usted|yo[,]? en su lugar|en su lugar[,]?(?: yo)?),?/, "yo en su lugar"],
    [/a qu[eé] (?:me|te|se|nos|os) dedic(o|abas?|[aá]bamos|aban|amos|an)/, "en qué trabaj$1"], [/en qu[eé] trabajas/, "qué haces"], [/en qu[eé] trabaja/, "qué hace"],
    [/qued(a|an|o|as|amos)(?= (el|la|los|las|mi|tu|su|nuestr[oa]s?) )/, (m, x) => ({ a: "está", an: "están", o: "estoy", as: "estás", amos: "estamos" }[x])], // ¿dónde queda el hotel? = ¿dónde está…?
    [/(el|un|este|ese) puesto(?! de (?!trabajo))( de trabajo)?/, "$1 trabajo"], [/me dan(?= (el|un|este|ese) (trabajo|puesto))/, "consigo"], [/(obten)(go|er|emos|dr[eé])(?= (el|un|este|ese) (trabajo|puesto))/, (m, s, e) => ({ go: "consigo", er: "conseguir", emos: "conseguimos" }[e] || "conseguiré")], // v450: 'get the job'
    [/cada d[ií]a/, "todos los días"], [/(estaci[oó]n|parada) del (metro|tren|autob[uú]s|bus)/, "$1 de $2"], [/(parada) de bus/, "$1 de autobús"],
    [/(?:me gustar[ií]a|quisiera|quer[ií]a|quiero)(?= (un|una|unos|unas|el|la|dos|tres|algo|agua|caf[eé]|t[eé])\b)/, "quiero"],
    [/(?:me (?:puede|podr[ií]a)|(?:puede|podr[ií]a) usted)\s+(traer|dar|pasar|decir|ayudar|devolver)|(?:puede|podr[ií]a) (traer|dar|pasar|decir|ayudar|devolver)me/, (m, v, w) => "me " + { traer: "trae", dar: "da", pasar: "pasa", decir: "dice", ayudar: "ayuda", devolver: "devuelve" }[(v || w).toLowerCase()]],
    [/me (?:puedes|podr[ií]as)\s+(traer|dar|pasar|decir|ayudar|devolver)|(?:puedes|podr[ií]as) (traer|dar|pasar|decir|ayudar|devolver)me/, (m, v, w) => "me " + { traer: "traes", dar: "das", pasar: "pasas", decir: "dices", ayudar: "ayudas", devolver: "devuelves" }[(v || w).toLowerCase()]],
    [/[aá]lbum(es)?/, (m, p) => (p ? "discos" : "disco")], [/encantad[oa]|un placer|es un placer|el gusto es m[ií]o/, "mucho gusto"],
    [/buenos d[ií]as/, "buen día"], [/(hasta|nos vemos)(?= el (lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|fin))/, "nos vemos"],
    [/en la (ma[ñn]ana|tarde|noche)/, "por la $1"], [/al mediod[ií]a/, "a mediodía"],
    [/lind(o|a|os|as)/, "bonit$1"], [/maestr(o|a|os|as)/, (m, e) => "profesor" + { o: "", a: "a", os: "es", as: "as" }[e.toLowerCase()]], [/a qu[eé] te dedicas/, "qué haces"], [/a qu[eé] se dedica/, "qué hace"], [/un buen (libro|amigo|trabajo|d[ií]a|restaurante|hotel|lugar|profesor|precio)/, "un $1 bueno"],
    [/(?:cu[aá]ntas lenguas|cu[aá]ntos idiomas)/, "cuántos idiomas"], [/lenguas/, "idiomas"], [/frutas/, "fruta"], [/verduras/, "verdura"], [/pap[aá]s/, "padres"],
    [/junto (a|al|a la)(?= )/, (m, x) => ({ a: "al lado de", al: "al lado del", "a la": "al lado de la" }[x])], [/(?:justo )?(?:frente|enfrente) (al|a la|de la|del|a)(?= )/, (m, x) => ({ al: "enfrente del", del: "enfrente del", "a la": "enfrente de la", "de la": "enfrente de la", a: "enfrente de" }[x])],
    [/(?<=(?:est[aá]n?|pon|ponte|pongo|pone|puesto|poner|pus(?:e|iste|o|imos|ieron)|dej[eéa]|dejaste|hay) (?:[a-záéíóúñ]+ ){0,3})(?:encima de|sobre)(?= (el|la|los|las|mi|tu|su) )/, () => "en"], [/(?:alg[uú]n|alguna)(?= [a-záéíóúñ]+ (por|cerca))/, "un"], [/cerca de aqu[ií]|cerca(?= ?$)/, "por aquí"],
    [/siga (?:todo )?(?:recto|derecho)/, "siga recto"], [/dobl(e|a|en)(?= a la)/, "gir$1"],
    [/(?:me voy|voy) a la cama/, "me acuesto"], [/(?:te vas|vas) a la cama/, "te acuestas"], [/ir(me|te)? a la cama/, (m, c) => "acostar" + (c || "me")],
    [/por lo general|usualmente|generalmente|normalmente/, "normalmente"],
    [/(lleg|regres)(o|as|a|amos|an)(?= a casa)/, (m, v, e) => ({ o: "vuelvo", as: "vuelves", a: "vuelve", amos: "volvemos", an: "vuelven" }[e])],
    [/(?:cu[aá]nto es)(?= (un|una|el|la|los|las))/, "cuánto cuesta"], [/me gusta (?:mucho )?el marisco|me gustan (?:mucho )?los mariscos/, (m) => m.replace(/gusta el marisco|gustan los mariscos/, "gustan los mariscos")],
    [/el pollo con arroz/, "el arroz con pollo"], [/(voy|vas|va|vamos|van) a ir a (la|el|al|los|las|casa|mi|tu)/, "$1 a $2"], [/entonces(?= vamos| voy| va )/, "así que"],
    [/(?:perd[oó]n|disculpa|disculpe)(?=,? no (puedo|podemos))/, "lo siento"], [/nos vemos\??$/, "quedamos"],
    [/de pronto/, "de repente"], [/pase(aba|aban|ando|o|ó)(?= por)/, "camin$1"], [/cuando(?= [a-záéíóúñ]+(aba|ía)\b)/, "mientras"], [/(iba|iban|íbamos) caminando/, (m, x) => ({ iba: "caminaba", iban: "caminaban", "íbamos": "caminábamos" }[x.toLowerCase()])],
    [/(?:en cuanto|apenas|tan pronto como) llegu[eé]/, "nada más llegar"], [/me (?:duch[eé]|ba[ñn][eé])/, "me di una ducha"],
    [/escuch(é|aste|ó|amos|aron|o|as|a|an)(?= (un|una|el|unos|ruido))/, (m, e) => ({ "é": "oí", aste: "oíste", "ó": "oyó", amos: "oímos", aron: "oyeron", o: "oigo", as: "oyes", a: "oye", an: "oyen" }[e.toLowerCase()])],
    [/fotograf[ií]a(s)?/, "foto$1"], [/reservaci[oó]n(es)?/, (m, p) => (p ? "reservas" : "reserva")], [/protector solar|bloqueador(?: solar)?/, "crema solar"], [/de incapacidad/, "de baja"],
    [/result(e|a|en|an)(?= [a-záéíóúñ]+)/, (m, e) => ({ e: "sea", a: "es", en: "sean", an: "son" }[e.toLowerCase()])],
    [/hace falta que/, "es necesario que"], [/la pas(as|es|e|é|o|amos|aron|ó|en|an)(?= bien)/, "lo pas$1"], [/qu[eé] te parece/, "qué piensas de"], [/qu[eé] le parece/, "qué piensa de"],
    [/tendr(ía|ías|íamos|ían) que/, (m, e) => "deber" + e], [/echar(me|te|le|nos)? una mano|dar(me|te|le|nos) una mano/, (m, a, b) => "ayudar" + (a || b || "")],
    [/prefer(iría|irías|iríamos|irían)/, (m, e) => ({ "iría": "prefiero", "irías": "prefieres", "iríamos": "preferimos", "irían": "prefieren" }[e.toLowerCase()])], [/(discut[a-zí]+ (?:contigo |con [a-zé]+ )?)por esto/, "$1sobre esto"],
    [/utiliz(ar|o|as|a|amos|an|ando|ado|é|ó)/, "us$1"], [/trabaj(amos|an|o|as|a) juntos/, "colabor$1"],
    [/solicit(ar|aría|arías|o|é|ó|amos|an|a)(?= )/, (m, e) => ({ ar: "pedir", "aría": "pediría", "arías": "pedirías", o: "pido", "é": "pedí", "ó": "pidió", amos: "pedimos", an: "piden", a: "pide" }[e.toLowerCase()])],
    [/(?:me gustar[ií]a|quisiera)(?= [a-záéíóúñ]+(ar|er|ir)(?:me|te|se|lo|la|los|las|le|les|nos)?(?![a-záéíóúñ]))/, "quisiera"], [/m[aá]s seguido/, "más a menudo"],
    [/verific(ar|a|o|as|ó|é|amos|an)(?= )/, (m, e) => ({ ar: "comprobar", a: "comprueba", o: "compruebo", as: "compruebas", "ó": "comprobó", "é": "comprobé", amos: "comprobamos", an: "comprueban" }[e.toLowerCase()])],
    [/existiera(?: (?:la|el|los|las))?/, "hubiera"], [/(mentiras?|algo|nada|rumores?) de (ti|m[ií]|[eé]l|ella|usted|nosotros)/, "$1 sobre $2"],
    [/habr(ía|ías|íamos|ían)(?= [a-záéíóúñ]+(ado|ido|to|cho|so)\b)/, (m, e) => "hubier" + { "ía": "a", "ías": "as", "íamos": "amos", "ían": "an" }[e.toLowerCase()]],
    [/([a-záéíóúñ]+)i(ese|eses|ésemos|esen)/, (m, b, e) => b + "i" + { ese: "era", eses: "eras", "ésemos": "éramos", esen: "eran" }[e.toLowerCase()]],
    [/por mucho que/, "por más que"], [/(no )?consig(o|ues|ue|uen|uió)(?= [a-záéíóúñ]+(ar|er|ir)\b)/, (m, n, e) => (n || "") + ({ o: "logro", ues: "logras", ue: "logra", uen: "logran", "uió": "logró" }[e.toLowerCase()])],
    [/(en|a) (el|la|los|las) que(?= [a-záéíóúñ]+(é|í|ó|aste|iste|amos|imos|aron|ieron|o|as|es|a|e|an|en)(?![a-záéíóúñ]))/, "donde"],
    [/debido a(l)?/, (m, l) => "por" + (l ? " el" : "")], [/(?<=[a-záéíóúñ,] )(?:ya que|puesto que|dado que)/, () => "porque"], [/(?<=^|[¿¡] ?)(?:ya que|puesto que|dado que)/, () => "como"],
    [/siempre y cuando/, "siempre que"], [/algo (?:diferente|distinto)/, "otra cosa"], [/(?:est[aá] chupado|es pan comido|es facil[ií]simo|es muy f[aá]cil)/, "es pan comido"],
    [/realiz(ó|aron|a|an|ar)(?= )/, (m, e) => ({ "ó": "hizo", aron: "hicieron", a: "hace", an: "hacen", ar: "hacer" }[e.toLowerCase()])], [/(?:cabe|conviene) (?:destacar|se[ñn]alar|mencionar|resaltar)/, "cabe señalar"],
    [/enfad([a-záéíóú]*)/, "enoj$1"], [/aplaz(a|an|ar|ó|aron)/, (m, e) => ({ a: "pospone", an: "posponen", ar: "posponer", "ó": "pospuso", aron: "pospusieron" }[e.toLowerCase()])],
    [/piens(o|as|a|an) que/, (m, e) => "cre" + { o: "o", as: "es", a: "e", an: "en" }[e.toLowerCase()] + " que"], [/pensamos que/, "creemos que"],
    [/sig(a|an|ue|uen)(?= (el|la|los|las|[a-záéíóúñ]+ndo)(?![a-záéíóúñ]))/, (m, e) => ({ a: "continúe", an: "continúen", ue: "continúa", uen: "continúan" }[e.toLowerCase()])],
    /* v442 (S24 call 19 Dec 08:31: «¿Qué piensas sobre estos zapatos?» for «What do you think of these shoes?» was marked wrong):
       qué te parece(n) = qué piensas de / sobre = qué opinas de / sobre */
    [/(qu[eé]) (te|le|les|os) parecen?/, (m, q, c) => q + " " + ({ te: "piensas", le: "piensa", les: "piensan", os: "pensáis" }[c.toLowerCase()] || "piensas") + " de"], /* canonical «pensar», so «qué pienso de» is still a person mistake */
    [/(qu[eé]) (?:piens|opin)(as|a|an|[aá]is) (?:de|sobre|acerca de)/, (m, q, e) => { e = e.toLowerCase(); return q + " " + (/^[aá]is$/.test(e) ? "pensáis" : "piens" + e) + " de"; }],
    [/finde/, "fin de semana"], [/motocicleta(s)?/, "moto$1"], [/bajit(o|a|os|as)/, "baj$1"], [/me fui (a|al|directo|directamente)(?= )/, "fui $1"], [/directo(?= (a|al) )/, "directamente"], [/desde casa/, "en casa"],
    [/(habl[a-zé]+) de (las|los|la|el|mi|tu|su)(?= )/, "$1 sobre $2"], [/le (habl[a-zé]+) a (mi|tu|su|el|la)(?= )/, "$1 con $2"],
    [/(fiesta|concierto|cena|viaje|pel[ií]cula|partido|boda|comida|clase|reuni[oó]n) estuvo/, "$1 fue"],
    [/le (ten[ií]a[s]?|tengo|tienes|tiene) miedo a (la|el|los|las)/, "$1 miedo de $2"], [/me acuerdo de que/, "recuerdo que"], [/muy grande(?= ?[.?!]?$)/, "enorme"],
    [/cuando era (ni[ñn]|peque[ñn])(o|a)/, "de niño"], [/de (ni[ñn]|peque[ñn])(o|a|os|as)/, "de niño"],
    [/(las|unas|tus|mis|sus|estas|esas) entradas/, (m, d) => ({ las: "los", unas: "unos", estas: "estos", esas: "esos" }[d.toLowerCase()] || d) + " boletos"], [/entradas/, "boletos"], [/(habl[a-zé]+ con (?:mi|tu|su|el|la) [a-záéíóúñ]+) de (las|los|la|el)/, "$1 sobre $2"], [/(?:has|ha|he|hemos|han) ido (?:alguna vez )?a(?= )/, (m) => m.replace(/ido/, "estado").replace(/ a$/, " en")],
    [/igual de ([a-záéíóúñ]+) que/, "tan $1 como"], [/ofertas/, "rebajas"], [/a rayas/, "de rayas"],
    [/(deb)(o|es|e|emos|en)(?= [a-záéíóúñ]+(ar|er|ir)\b)/, (m, d, e) => ({ o: "tengo que", es: "tienes que", e: "tiene que", emos: "tenemos que", en: "tienen que" }[e])],
    [/el (?:pr[oó]ximo (a[ñn]o|mes)|(a[ñn]o|mes) (?:que viene|pr[oó]ximo))/, (m, a, b) => "el próximo " + (a || b)], [/la (?:pr[oó]xima semana|semana (?:que viene|pr[oó]xima))/, "la próxima semana"],
    [/(me|te|se|lo|la|los|las|le|les|nos) ((?:pued|pud|pod|quier|quis|quer|deb|sol|suel|necesit)[a-záéíóúñ]*|(?:voy|vas|va|vamos|van|iba|ibas|íbamos|iban|fui|fue) a|(?:tengo|tienes|tiene|tenemos|tienen|tenía|tenías|tuve) que) ([a-záéíóúñ]+(?:ar|er|ir))/, (m, c, v, i) => v + " " + i + c],
    [/([a-záéíóúñ]+?)(qu|gu|c)?[ií]sim(o|a|os|as)/, (m, b, x, e) => (b.length < 2 ? m : "muy " + b + ({ qu: "c", gu: "g", c: "z" }[x] || "") + e)],
  ].map(([r, to]) => [new RegExp(B + "(?:" + r.source + ")" + E_, "gi"), new RegExp("^(?:" + r.source.replace(/\(\?=[^()]*(\([^()]*\)[^()]*)*\)$/, "") + ")$", "i"), to]);
  function adPhr(t) { let s = String(t); AD_PHR.forEach(([re, inner, to]) => { s = s.replace(re, (m, a, ...g) => { const w = m.slice(a.length); return a + (typeof to === "function" ? to(w, ...g) : w.replace(inner, to)); }); }); return s; }
  window.__adPhr = adPhr;
  const AD_GEN_EN = /\b(he|she|him|her|his|hers|himself|herself|man|woman|men|women|boy|girl|boys|girls|son|daughter|sons|daughters|father|mother|dad|mum|mom|brother|sister|husband|wife|boyfriend|girlfriend|uncle|aunt|grandfather|grandmother|grandma|grandpa|mr|mrs|ms|sir|madam|lady|gentleman)\b/i;
  const AD_PN = { jefe: "jefa", amigo: "amiga", vecino: "vecina", profesor: "profesora", maestro: "maestra", "médico": "médica", doctor: "doctora", "niño": "niña", hijo: "hija", hermano: "hermana", "compañero": "compañera", director: "directora", abogado: "abogada", enfermero: "enfermera", cliente: "clienta", camarero: "camarera", cocinero: "cocinera", novio: "novia", primo: "prima", chico: "chica", "dueño": "dueña", empleado: "empleada", alumno: "alumna", presidente: "presidenta" };
  const AD_PN2 = (() => { const m = {}; Object.entries(AD_PN).forEach(([a, b]) => { m[a] = b; m[b] = a; const pa = /[aeiouáéíóú]$/.test(a) ? a + "s" : a + "es", pb = b + "s"; m[pa] = pb; m[pb] = pa; }); return m; })();
  const AD_DETS = { el: "la", la: "el", un: "una", una: "un", los: "las", las: "los", unos: "unas", unas: "unos", este: "esta", esta: "este", ese: "esa", esa: "ese", nuevo: "nueva", nueva: "nuevo", otro: "otra", otra: "otro", buen: "buena", buena: "buen", mismo: "misma", misma: "mismo", nuevos: "nuevas", nuevas: "nuevos", del: "de la", al: "a la", antiguo: "antigua", antigua: "antiguo", viejo: "vieja", vieja: "viejo", querido: "querida", querida: "querido", primer: "primera", mal: "mala", nuestro: "nuestra", nuestra: "nuestro" };
  function adGenderAlts(ans) {
    const w = String(ans).split(/(\s+)/), out = []; w.forEach((tok, i) => { const bare = tok.toLowerCase().replace(/[^a-záéíóúñü]/g, ""), sw = AD_PN2[bare]; if (!sw) return;
      const v = w.slice(); v[i] = tok.replace(new RegExp(bare, "i"), (m) => (m[0] === m[0].toUpperCase() ? sw[0].toUpperCase() + sw.slice(1) : sw));
      /* v423: an adjective after «ser / estar» that describes this person changes with them («mis amigas son inglesas» → «amigos… ingleses») */
      for (let j = i + 2; j < Math.min(w.length, i + 10); j += 2) { const b = v[j].toLowerCase().replace(/[^a-záéíóúñü]/g, ""), pb = (v[j - 2] || "").toLowerCase().replace(/[^a-záéíóúñü]/g, "");
        if (!/^(es|son|está|están|era|eran|fue|fueron|muy|y|tan|más)$/.test(pb)) { if (j > i + 2) break; continue; }
        let r = null; const sing = /[^s]$/.test(sw);
        if (/esas$/.test(b)) r = b.replace(/esas$/, "eses"); else if (/eses$/.test(b)) r = b.replace(/eses$/, "esas"); else if (/esa$/.test(b)) r = b.replace(/esa$/, "és"); else if (/és$/.test(b)) r = b.replace(/és$/, "esa");
        else if (/as$/.test(b) && b.length > 4) r = b.replace(/as$/, "os"); else if (/os$/.test(b) && b.length > 4) r = b.replace(/os$/, "as"); else if (/[^s]a$/.test(b) && b.length > 3) r = b.replace(/a$/, "o"); else if (/[^s]o$/.test(b) && b.length > 3) r = b.replace(/o$/, "a");
        if (r && sing === !/s$/.test(b)) { try { if (adReadings(b).length) r = null; } catch (e) {} } else r = null;
        if (r) v[j] = v[j].replace(new RegExp(b, "i"), r); }
      for (let j = i - 2, n = 0; j >= 0 && n < 2; j -= 2, n++) { const b = v[j].toLowerCase().replace(/[^a-záéíóúñü]/g, ""), d = AD_DETS[b]; if (!d) break; v[j] = v[j].replace(new RegExp(b, "i"), (m) => (m[0] === m[0].toUpperCase() ? d[0].toUpperCase() + d.slice(1) : d)); }
      out.push(v.join("")); }); return out; }
  window.__adGen = adGen; window.__adGenForm = adGenForm; window.__adGenTrans = adGenTrans; window.__adGenderAlts = adGenderAlts;
  function adGenNote(t, V, P) {
    const tip = { pres: "Present: what happens regularly.", pret: "Preterite: a finished action at a point in the past (ayer, el sábado pasado).", impf: "Imperfect: what used to happen, habits in the past (todos los veranos, antes).", fut: "Future: infinitive + é, ás, á, emos, éis, án (irregular stems: tendr-, har-, saldr-…).", cond: "Conditional: infinitive + ía, ías, ía, íamos, íais, ían (same irregular stems as the future).", perf: "Present perfect: haber (he, has, ha, hemos, han) + participle (-ado, -ido).", plusc: "Pluperfect: había + participle: what had happened before another past event.", subj: "Present subjunctive after «quiero que…» / «es importante que…» (a different subject, a wish or a value judgement).", subjRa: "Imperfect subjunctive after «ojalá» for wishes that aren't real (from the ellos preterite: tuvieron → tuviera).", si: "«Si» + imperfect subjunctive (tuviera), then the conditional (viajaría).", imp: "Imperative: tú = él form of the present (habla, come) with irregulars (ten, ven, haz, pon, sal, di, ve); usted/ustedes = subjunctive (hable, coman); «no» + subjunctive." }[t] || "";
    return tip + (P[0] === "usted" || P[0] === "ustedes" ? " Usted/ustedes take the él/ellos form." : "");
  }

  /* ---------- checking a Spanish answer: what is wrong and where ---------- */
  const AD_ART = new Set(["el", "la", "los", "las", "un", "una", "unos", "unas", "lo", "al", "del"]), AD_PREP = new Set(["a", "en", "de", "con", "por", "para", "desde", "hasta", "sobre", "entre", "sin", "hacia", "al", "del"]), AD_PRON = new Set(["me", "te", "se", "lo", "la", "le", "nos", "os", "los", "las", "les"]);
  const AD_SUBJ = new Set(["yo", "tú", "él", "ella", "nosotros", "nosotras", "vosotros", "vosotras", "ellos", "ellas", "usted", "ustedes"]);
  function adAlign(a, b) { // token edit script: a = learner, b = model (accent-free compare)
    const A = a.map(adAcc), B = b.map(adAcc), n = A.length, m = B.length, D = Array.from({ length: n + 1 }, (_, i) => Array(m + 1).fill(0));
    for (let i = 0; i <= n; i++) D[i][0] = i; for (let j = 0; j <= m; j++) D[0][j] = j;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1));
    const ops = []; let i = n, j = m;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && A[i - 1] === B[j - 1] && D[i][j] === D[i - 1][j - 1]) { ops.unshift({ op: "eq", l: a[i - 1], a: b[j - 1], li: i - 1, aj: j - 1 }); i--; j--; }
      else if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + 1) { ops.unshift({ op: "sub", l: a[i - 1], a: b[j - 1], li: i - 1, aj: j - 1 }); i--; j--; }
      else if (j > 0 && D[i][j] === D[i][j - 1] + 1) { ops.unshift({ op: "ins", a: b[j - 1], li: i, aj: j - 1 }); j--; }
      else { ops.unshift({ op: "del", l: a[i - 1], li: i - 1 }); i--; }
    }
    return { d: D[n][m], ops };
  }
  const adGloss = (w) => { try { const g = TG[adAcc(w).toLowerCase()] || TG[String(w).toLowerCase()]; return g ? new Set(String(g[2] || "").toLowerCase().replace(/\([^)]*\)/g, "").split(/[;,\/]\s*|\s+/).filter((x) => x.length > 2 && !/^(the|to|and|for|with)$/.test(x))) : null; } catch (e) { return null; } };
  function adSyn(a, b) { const A = adGloss(a), B = adGloss(b); if (!A || !B) return false; for (const x of A) if (B.has(x)) return true; return false; }
  function adClassify(o) { // one substituted word: why it's wrong
    const l = o.l, a = o.a, la = adAcc(l), aa = adAcc(a);
    const rl = adReadings(l), ra = adReadings(a); let lem = ra.find((r) => rl.some((x) => x.v === r.v)), got = lem ? rl.find((x) => x.v === lem.v) : null;
    if (!lem) for (const r of ra) { const g = adFormOf(r.v, l); if (g) { lem = r; got = g; break; } } // «como» is also a conjunction: try the model verb's own forms
    if (lem) return { type: "verb", l, a, v: lem.v, got, want: lem };
    if (ra.some((r) => r.v === "ser") && rl.some((r) => r.v === "estar") || ra.some((r) => r.v === "estar") && rl.some((r) => r.v === "ser")) return { type: "serestar", l, a, want: ra[0].v };
    if (ra.length && !rl.length && la.slice(0, 3) === aa.slice(0, 3)) return { type: "verb", l, a, v: ra[0].v, got: null, want: ra[0] };
    if (la.replace(/(os|as|es|o|a|e|s)$/, "") === aa.replace(/(os|as|es|o|a|e|s)$/, "") && la.length > 2) return { type: "agree", l, a };
    if (AD_ART.has(la) && AD_ART.has(aa)) return { type: "article", l, a };
    if ((la === "por" && aa === "para") || (la === "para" && aa === "por")) return { type: "porpara", l, a };
    if (AD_PREP.has(la) && AD_PREP.has(aa)) return { type: "prep", l, a };
    if (AD_PRON.has(la) && AD_PRON.has(aa)) return { type: "pron", l, a };
    if (adSyn(l, a)) return { type: "syn", l, a };
    return { type: "word", l, a };
  }
  // v329: the phone's recogniser writes numbers as digits («me levanto a las 7»): compare them as words, both sides
  const adNumW = (x) => { try { return window.__numsEs && /\d/.test(x) ? window.__numsEs(String(x)) : x; } catch (e) { return x; } };
  /* v381 (Tab S9 FE log: «quizá están en casa» was marked wrong for «Maybe they're at home», model «A lo mejor están en casa»):
     a lo mejor / quizá(s) / tal vez are the same «maybe» (RAE: indicative fine after each when they come first) */
  const adMaybe = (t) => String(t).replace(/(^|[^a-záéíóúñü])(a lo mejor|tal vez|quiz[aá]s?)(?![a-záéíóúñü])/gi, (m, a) => a + "quizá")
    /* v383 (S24 log 8 Dec 19:54: «Yo pienso que…» for «I think…» got «Pista: empieza con Creo que»): «(yo) pienso que» = «(yo) creo que» */
    .replace(/(^|[^a-záéíóúñü])yo (pienso|creo) que(?![a-záéíóúñü])/gi, (m, a, v) => a + v + " que")
    /* v390 (07:14: «para mantenerme saludable» for «to stay fit»): the same idea in other words */
    .replace(/(^|[^a-záéíóúñü])(?:estar|mantenerme|mantenerse|seguir|quedarme|ponerme)\s+(?:saludable|san[oa]|en forma|en buena forma)(?![a-záéíóúñü])/gi, (m, a) => a + "estar en forma")
    /* v389 (05:42: «Es posible que salga tarde» for «…leave late»): «con retraso» = «tarde» */
    .replace(/(^|[^a-záéíóúñü])con retraso(?![a-záéíóúñü])/gi, (m, a) => a + "tarde")
    /* v388 (S24 call 9 Dec 03:55: «Los hoteles grandes están caros» marked wrong): estar + a price word is normal Spanish for prices now */
    .replace(/(^|[^a-záéíóúñü])(est[aá]n?|son|es)\s+(car[oa]s?|barat[oa]s?)(?![a-záéíóúñü])/gi, (m, a, v, adj) => a + (/n$/i.test(v) ? "son " : "es ") + adj.toLowerCase())
    /* v449 (voice lesson 23 Dec): the same for a price in the past, and with demasiado / muy («estaba demasiado cara» = «era demasiado cara») */
    .replace(/(^|[^a-záéíóúñü])(est[aá]n?|son|es|estaban?|eran?)\s+((?:demasiado|muy|tan|bastante|un poco|más)\s+)?(car[oa]s?|barat[oa]s?)(?![a-záéíóúñü])/gi, (m, a, v, ad, adj) => a + (/^e(st[aá]n?|s)$|^son$/i.test(v) ? (/n$/i.test(v) ? "son " : "es ") : (/n$/i.test(v) ? "eran " : "era ")) + (ad || "").toLowerCase() + adj.toLowerCase())
    /* v384 (21:33:38: «Ojalá continúe (el) buen clima» for «Ojalá que continúe el buen tiempo»): «ojalá» with or without «que»;
       «buen / mal clima» = «buen / mal tiempo» (the weather) */
    .replace(/(^|[^a-záéíóúñü])ojal[aá] que(?![a-záéíóúñü])/gi, (m, a) => a + "ojalá").replace(/(^|[^a-záéíóúñü])(buen|mal) clima(?![a-záéíóúñü])/gi, (m, a, b) => a + b + " tiempo");
  /* v397 (Tab S9 FE 9 Dec 22:48: «ya compramos los billetes» for «We've already bought the tickets» got «Revisa compramos» — in Latin
     America the preterite is the normal way to say it): with the Latin American variety, «haber + participle» answers also accept
     the preterite of the same verb and person, with a note */
  const AD_HAB = { he: 0, has: 1, ha: 2, hemos: 3, "habéis": 4, habeis: 4, han: 5 };
  function adPretAlts(a) { const out = []; try { if (!(typeof S !== "undefined" && S.region === "latam")) return out;
      String(a).replace(/(^|[^a-záéíóúñü])(he|has|ha|hemos|hab[eé]is|han)\s+([a-záéíóúñ]+)(?![a-záéíóúñü])/gi, (m, pre, h, part) => { const r = adReadings(part.toLowerCase()).find((x) => x.t === "part"); if (!r) return m; const R = adConj(r.v), pi = AD_HAB[h.toLowerCase()], f = R && R.pret && R.pret[pi];
        if (f) out.push(String(a).replace(m, pre + f)); return m; }); } catch (e) {} return out; }
  /* v398 (Tab S9 FE calls 10 Dec, learner: «look into the solíamos matter — it should accept alternate versions that mean the same»):
     the same meaning built another way counts —
     · a habit in the past: imperfect = soler / acostumbrar (a) + infinitive («íbamos» = «solíamos ir» = «acostumbrábamos (a) ir»), both ways;
     · the future: «iremos» = «vamos a ir» when the English says will / going to, both ways;
     · «my / your / his / her / our / their» in the English: the possessive is right where the model answer has «el / la…»
       («te enviaré mi CV» for «el currículum»). */
  const AD_POSS = { my: ["mi", "mis"], your: ["tu", "tus"], his: ["su", "sus"], her: ["su", "sus"], its: ["su", "sus"], our: ["nuestro", "nuestros", "nuestra", "nuestras"], their: ["su", "sus"] };
  const AD_GER = { decir: "diciendo", venir: "viniendo", pedir: "pidiendo", dormir: "durmiendo", morir: "muriendo", leer: "leyendo", "oír": "oyendo", oir: "oyendo", ir: "yendo", poder: "pudiendo", servir: "sirviendo", seguir: "siguiendo", sentir: "sintiendo", repetir: "repitiendo", preferir: "prefiriendo", vestir: "vistiendo", traer: "trayendo", caer: "cayendo", construir: "construyendo", creer: "creyendo", reír: "riendo", "reir": "riendo", mentir: "mintiendo", divertir: "divirtiendo", competir: "compitiendo", elegir: "eligiendo", corregir: "corrigiendo", conseguir: "consiguiendo", medir: "midiendo", sugerir: "sugiriendo" };
  function adGer(v) { v = String(v).toLowerCase(); if (AD_GER[v]) return AD_GER[v]; if (/ar$/.test(v)) return v.slice(0, -2) + "ando"; if (/[aeo](er|ir)$/.test(v)) return v.slice(0, -2) + "yendo"; return v.slice(0, -2) + "iendo"; }
  function adGerInf(g) { g = String(g).toLowerCase(); const k = Object.keys(AD_GER).find((v) => AD_GER[v] === g); if (k) return k; if (/ando$/.test(g)) return g.slice(0, -4) + "ar"; const st = g.replace(/(iendo|yendo)$/, ""); for (const e of ["er", "ir"]) { const C = adConj(st + e); if (C && C.impf) return st + e; } return null; }
  function adMeanAlts(a, en) { const out = []; try { const A = String(a), E = String(en || "").toLowerCase(), push = (x) => { if (x && x !== A && !out.includes(x)) out.push(x); };
      const habit = /\bused to\b|\bwould (always|often|usually|sometimes)\b|\b(always|usually|often|every|each)\b/.test(E) || /(^|[^a-záéíóúñ])(sol[ií]a\w*|acostumbr\w*)(?![a-záéíóúñ])/i.test(A);
      const prog = /\b(was|were)\s+[a-z]+ing\b/.test(E);
      const fut = /\bwill\b|'ll\b|\bwon[’']t\b|\bgoing to\b|\bgonna\b|\bshall\b/.test(E);
      const toks = []; A.replace(/[a-záéíóúñü]+/gi, (m, i) => { toks.push({ w: m, i }); return m; });
      const at = (k, rep, n) => { const t = toks[k], e = n ? toks[k + n - 1] : t; return A.slice(0, t.i) + rep + A.slice(e.i + e.w.length); };
      toks.forEach((t, k) => { const w = t.w.toLowerCase(), R = adReadings(w), nx = toks[k + 1] && toks[k + 1].w.toLowerCase(), nx2 = toks[k + 2] && toks[k + 2].w.toLowerCase();
        if (habit) { const r = R.find((x) => x.t === "impf" && typeof x.pi === "number" && x.pi >= 0 && !/^(haber|soler|acostumbrar)$/.test(x.v)); const isAux = r && r.v === "haber";
          if (r && !isAux && !(nx && adReadings(nx).some((y) => y.t === "part"))) { const S1 = adConj("soler"), S2 = adConj("acostumbrar"); if (S1 && S1.impf && S1.impf[r.pi]) push(at(k, S1.impf[r.pi] + " " + r.v)); if (S2 && S2.impf && S2.impf[r.pi]) { push(at(k, S2.impf[r.pi] + " " + r.v)); push(at(k, S2.impf[r.pi] + " a " + r.v)); } }
          const sm = /^(?:sol[ií]a|acostumbraba|acostumbr[aá]ba)(s|mos|is|n)?$/.exec(w), so = R.find((x) => x.t === "impf" && (x.v === "soler" || x.v === "acostumbrar") && typeof x.pi === "number") || (sm ? { pi: { "": 0, s: 1, mos: 3, is: 4, n: 5 }[sm[1] || ""] } : null); if (so) { const k2 = nx === "a" ? k + 2 : k + 1, inf = toks[k2] && toks[k2].w.toLowerCase(); if (inf && /(ar|er|ir|ír)$/.test(inf)) { const C = adConj(inf); if (C && C.impf && C.impf[so.pi]) push(at(k, C.impf[so.pi], k2 - k + 1)); } } }
        /* v414 (Tab S9 FE call 12 Dec 10:59: «Eran las diez y estaba lloviendo» for «It was ten o'clock and it was raining» was marked
           wrong): for «was/were …ing» the imperfect and estar (imperfect) + gerund say the same — each accepted for the other */
        if (prog) { const gm = !R.length && /^([a-záéíóúñ]{2,})(aba|ía)$/.exec(w), r = R.find((x) => x.t === "impf" && typeof x.pi === "number" && x.pi >= 0 && !/^(ser|estar|haber|ir|tener|soler)$/.test(x.v)) || (gm && !/^(er|est|hab|t|i)$/.test(gm[1]) ? { v: gm[1] + (gm[2] === "aba" ? "ar" : "er"), pi: 2 } : null); /* a verb outside the list («llovía»): read from its ending, third person */ const E2 = adConj("estar");
          if (r && E2 && E2.impf && E2.impf[r.pi]) push(at(k, E2.impf[r.pi] + " " + adGer(r.v)));
          const er = R.find((x) => x.t === "impf" && x.v === "estar" && typeof x.pi === "number"); if (er && nx && /(ando|iendo|yendo)$/.test(nx)) { const vv = adGerInf(nx); const C = vv && adConj(vv); if (C && C.impf && C.impf[er.pi]) push(at(k, C.impf[er.pi], 2)); } }
        if (fut) { const r = R.find((x) => x.t === "fut" && typeof x.pi === "number" && x.pi >= 0); if (r) { const I = adConj("ir"); if (I && I.pres && I.pres[r.pi]) push(at(k, I.pres[r.pi] + " a " + r.v)); }
          const ir = R.find((x) => x.t === "pres" && x.v === "ir" && typeof x.pi === "number"); if (ir && nx === "a" && nx2 && /(ar|er|ir|ír)$/.test(nx2)) { const C = adConj(nx2); if (C && C.fut && C.fut[ir.pi]) push(at(k, C.fut[ir.pi], 3)); } } });
      /* v401 (S24 11:54: «Tienes que lavarte las manos antes de comer» for «You have to wash your hands before eating» was marked wrong
         three times): an English «you have to / you must / you need to» is general advice — «hay que + infinitive» and «tienes que» (or
         «debes») + the infinitive with «te» say the same; and «mi propia X» = «una X propia» */
      if (/\byou (have to|must|need to|'ve got to|have got to|should)\b/.test(E)) { A.replace(/(^|[^a-záéíóúñü])hay que\s+([a-záéíóúñ]+?)(se)?(?![a-záéíóúñü])/i, (m, pre, inf, se) => { const i2 = inf + (se ? "te" : ""); push(A.replace(m, pre + "tienes que " + i2)); push(A.replace(m, pre + "debes " + i2)); return m; });
        A.replace(/(^|[^a-záéíóúñü])(tienes que|debes)\s+([a-záéíóúñ]+?)(te)?(?![a-záéíóúñü])/i, (m, pre, v, inf, te) => { push(A.replace(m, pre + "hay que " + inf + (te ? "se" : ""))); return m; }); }
      /* v401 (S24 12:18: «La película fue muy exitosa en el festival» for «The film was a resounding success…» — model «cosechó un éxito rotundo») */
      A.replace(/(^|[^a-záéíóúñü])(cosech[oó]|cosecharon)\s+un\s+(gran\s+)?[eé]xito(\s+rotundo)?/i, (m, pre, v) => { const pl = /aron$/i.test(v), f = /^\s*(la|una|esta|esa)\s/i.test(A), adj = "muy exitos" + (f ? "a" : "o") + (pl ? "s" : ""), ser = pl ? "fueron" : "fue", ten = pl ? "tuvieron" : "tuvo";
        [ser + " un éxito rotundo", ten + " un éxito rotundo", ser + " un gran éxito", ten + " un gran éxito", ten + " mucho éxito", ser + " todo un éxito", ser + " " + adj].forEach((x) => push(A.replace(m, pre + x))); return m; });
      A.replace(/(^|[^a-záéíóúñü])(mi|tu|su|nuestr[oa])\s+propi([oa])s?\s+([a-záéíóúñ]+)/i, (m, pre, ps, g, n) => { push(A.replace(m, pre + (g === "a" ? "una " : "un ") + n + " propi" + g)); return m; });
      const pw = Object.keys(AD_POSS).find((p) => new RegExp("\\b" + p + "\\b").test(E)); if (pw && !/(^|[^a-záéíóúñ])(mis?|tus?|sus?|nuestr[oa]s?)(?![a-záéíóúñ])/i.test(A)) { const P = AD_POSS[pw];
        A.replace(/(^|[^a-záéíóúñü])(el|la|los|las)\s+([a-záéíóúñ]+)/i, (m, pre, art, n) => { const pl = /^(los|las)$/i.test(art), f = /^(la|las)$/i.test(art); const poss = pw === "our" ? P[(pl ? 1 : 0) + (f ? 2 : 0)] : P[pl ? 1 : 0]; push(A.replace(m, pre + poss + " " + n)); return m; }); } } catch (e) {} return out; }
  /* v415 (S24 call 12 Dec 13:08–13:25, learner: «seems to have some fixed expectations about what should be said»): more answers that
     mean the same are right —
     · English «you» with no (tú / usted / ustedes) note: any of the three («Les sugiero que duerman…» = «Te sugiero que duermas…» =
       «Le sugiero que duerma…»): the addressee's pronoun, object pronoun, possessive and verb forms are swapped together;
     · sugerir / recomendar / aconsejar + que + subjunctive = + infinitive («te sugiero dormir un poco»);
     · «should» = deber in the conditional or the present («debes hablar con ella»);
     · «I hope» = ojalá (que) = espero que; «since / as / because» first = como = ya que = puesto que = dado que;
     · «lo que necesito son X» = «… es X»; «a holiday» = «unas vacaciones», «un descanso», «un día libre»;
     · time words (mañana, hoy, ayer, esta noche, todos los días…) at the start, after the verb or at the end. */
  const AD_ADDR = { 1: { cl: "te", pr: "tú", po: ["tu", "tus"] }, 2: { cl: "le", pr: "usted", po: ["su", "sus"] }, 5: { cl: "les", pr: "ustedes", po: ["su", "sus"] } };
  const AD_TIMEW = /^(mañana|hoy|ayer|ahora|esta noche|esta tarde|esta mañana|todos los días|cada día|siempre|nunca|pronto|luego|el lunes|el martes|el miércoles|el jueves|el viernes|el sábado|el domingo|el fin de semana|este fin de semana|la semana que viene|la próxima semana|el año que viene|anoche)$/i;
  function adMoreAlts(a, en) { const out = []; if (/\bused to\b/i.test(String(en || "")) && /^antes,? \S+(?:aba|ía)[a-záéíóú]*(?![a-záéíóúñ])/i.test(String(a))) out.push(String(a).replace(/^antes,? (\S)/i, (m, c) => c.toUpperCase())); try { const A = String(a), E = String(en || ""), El = E.toLowerCase(), push = (x) => { /* v453: «antes» is optional for 'used to' */ x = String(x).replace(/\s+/g, " ").replace(/^\s+/, ""); if (x && x !== A && !out.includes(x)) out.push(x.charAt(0).toUpperCase() + x.slice(1)); };
      const toks = []; A.replace(/[a-záéíóúñü]+/gi, (m, i) => { toks.push({ w: m, i }); return m; });
      const lw = toks.map((t) => t.w.toLowerCase());
      /* v463 (S24 29 Dec 11:32: «¿Cómo deletreas tu nombre?» was told that Spanish uses another verb) */
      { const m = /^(¿?[Cc]ómo) (?:se (?:escribe|deletrea)|escribes|deletreas) ((?:tu|el|la|su) .+)$/.exec(A); if (m) ["se escribe", "se deletrea"].concat(/^tu /.test(m[2]) ? ["escribes", "deletreas"] : []).forEach((v) => push(m[1] + " " + v + " " + m[2])); }
      /* v447 (voice lesson 22 Dec): «on Saturdays» = «los sábados» = «todos los sábados»; «couldn't / didn't want to»: the preterite and the
         imperfect are both good Spanish, with a small difference the note explains; «because we had walked» also takes the plain preterite;
         «no pude dormir» = «no pude dormirme» */
      { const DAY = "(lunes|martes|miércoles|jueves|viernes|sábados|domingos)", L0 = "(^|[^a-záéíóúñü])";
        if (/\bon (mon|tues|wednes|thurs|fri|satur|sun)days\b/.test(El)) { const m = new RegExp(L0 + "(todos )?los " + DAY, "i").exec(A); if (m) push(m[2] ? A.replace(m[2], "") : A.replace(new RegExp("los " + m[3], "i"), "todos los " + m[3])); }
        if (/\b(couldn't|could not|didn't want|did not want)\b/.test(El)) toks.forEach((t, k) => { const x = lw[k], R = adReadings(x).find((y) => /^(poder|querer)$/.test(y.v) && /^(pret|impf)$/.test(y.t) && typeof y.pi === "number"); if (!R || lw[k - 1] !== "no" || (R.v === "poder") !== /could/.test(El)) return; if (R.t === "impf" && /\b(as a (child|kid|boy|girl)|when (i|he|she|we|they) (was|were)|used to|never|always)\b/.test(El)) return; const pi = R.t === "impf" && (R.pi === 0 || R.pi === 2) ? (/\bi (couldn't|could not|didn't|did not)\b/.test(El) ? 0 : 2) : R.pi, C = adConj(R.v), f = C && C[R.t === "pret" ? "impf" : "pret"][pi]; if (f) push(A.slice(0, t.i) + f + A.slice(t.i + t.w.length)); });
        if (/\b(because|when|after|since) \w+ had \w+(ed|en|ne|t|de|id|ad)\b/.test(El)) toks.forEach((t, k) => { const h = adReadings(lw[k]).find((y) => y.v === "haber" && y.t === "impf" && typeof y.pi === "number"), nx = toks[k + 1]; if (!h || !nx) return; const p = adReadings(lw[k + 1]).find((y) => y.t === "part"); const C = p && adConj(p.v); if (C && C.pret && C.pret[h.pi]) push(A.slice(0, t.i) + C.pret[h.pi] + A.slice(nx.i + nx.w.length)); });
        if (/\b(couldn't|could not|can't|cannot) sleep\b/.test(El)) { const m = /(^|[^a-záéíóúñü])(pude|podía|puedo|pudo|puede|pudimos|podíamos) dormir(?![a-záéíóúñü])/i.exec(A); if (m) push(A.replace("dormir", "dormir" + ({ pude: "me", "podía": "me", puedo: "me", pudo: "se", puede: "se", pudimos: "nos", "podíamos": "nos" })[m[2].toLowerCase()])); } }
      /* v449 (voice lesson 23 Dec): how long something has been going on is said in several right ways — llevo una hora esperándote = te he esperado
         (por) una hora = te he estado esperando una hora = hace una hora que te espero; «had to» as a reason takes both pasts; 'lost his job' = perder el / su
         trabajo; 'stopped' = lo dejé = dejé de jugar */
      { const DUR = "((?:casi |más de |unos |unas )?(?:[a-záéíóúñ]+|\\d+) (?:años?|mes|meses|semanas?|días?|horas?|minutos?)|mucho tiempo|mucho|un rato)", CL = "(me|te|se|lo|la|le|nos|los|las|les)", HB = ["he", "has", "ha", "hemos", "", "han"], LL = ["llevo", "llevas", "lleva", "llevamos", "", "llevan"], E9 = "(?![a-záéíóúñ])";
        if (/\b(have|has|'ve|'s) (been|lived|worked|studied|waited|known|had|played|taught)\b/.test(El) && /\bfor\b/.test(El)) { const J = (x) => push(x.replace(/\s+/g, " ").trim()), all = (pi, inf, cl, rest, d, pre) => { const C = adConj(inf); let part = C && C.part; if (!part) return; part = Array.isArray(part) ? part[0] : part; let g = ""; try { g = adGer(inf); } catch (e) {} if (!g) return; const c = cl ? cl + " " : "", acc = cl ? g.replace(/ando$/, "ándo").replace(/iendo$/, "iéndo").replace(/yendo$/, "yéndo") + cl : g;
            for (const p of ["", "por ", "durante "]) { J(pre + c + HB[pi] + " " + part + " " + rest + " " + p + d); J(pre + c + HB[pi] + " " + part + " " + p + d + " " + rest); J(pre + c + HB[pi] + " estado " + g + " " + rest + " " + p + d); J(pre + HB[pi] + " estado " + acc + " " + rest + " " + p + d); }
            J(pre + LL[pi] + " " + d + " " + acc + " " + rest); J(pre + c + LL[pi] + " " + d + " " + g + " " + rest); if (C.pres && C.pres[pi]) { J("hace " + d + " que " + pre + c + C.pres[pi] + " " + rest); J(pre + c + C.pres[pi] + " " + rest + " desde hace " + d); } };
          const B = A.replace(/[.,;:!¡¿?]/g, "").toLowerCase(); let m = new RegExp("^(.*?)(llevo|llevas|lleva|llevamos|llevan) " + DUR + " ([a-záéíóúñ]*?(?:[áa]ndo|[ié]?[ée]ndo))" + CL + "?" + E9 + " ?(.*)$").exec(B);
          if (m) { const g0 = m[4].replace("ándo", "ando").replace("iéndo", "iendo").replace("yéndo", "yendo"), r = adReadings(g0).find((x) => x.t === "ger"), inf = (r && r.v) || adGerInf(g0), pc = new RegExp("(?:^| )" + CL + " $").exec(m[1]); if (inf) all(LL.indexOf(m[2]), inf, m[5] || (pc && pc[1]) || "", m[6] || "", m[3], pc ? m[1].slice(0, -pc[1].length - 1) : m[1]); }
          else if ((m = new RegExp("^(.*?)(?:" + CL + " )?(he|has|ha|hemos|han) ([a-záéíóúñ]+) (.*?) ?(?:(?:por|durante) )?" + DUR + "$").exec(B))) { const r = adReadings(m[4]).find((x) => x.t === "part"); if (r && m[4] !== "estado") all(HB.indexOf(m[3]), r.v, m[2] || "", m[5] || "", m[6], m[1]); } } }
      if (/\bhad to\b/.test(El)) toks.forEach((t, k) => { const r = adReadings(lw[k]).find((y) => y.v === "tener" && /^(pret|impf)$/.test(y.t) && typeof y.pi === "number"); if (!r || lw[k + 1] !== "que") return; if (r.t === "impf" && /\b(every|always|used to|usually)\b/.test(El)) return; if (r.t === "pret" && !/\b(because|since|as)\b/.test(El)) return; const pi = r.t === "impf" && r.pi === 2 && /\bi had to\b/.test(El) ? 0 : r.pi, C = adConj("tener"), f = C && C[r.t === "pret" ? "impf" : "pret"][pi]; if (f) push(A.slice(0, t.i) + f + A.slice(t.i + t.w.length)); });
      if (/\b(lost|lose|found|find|left|leave|quit)\b.*\b(my|his|her|your|their) (job|work)\b/.test(El)) { const m = /(^|\s)(mi|tu|su) (trabajo|empleo|puesto)(?![a-záéíóúñ])/i.exec(A); if (m) push(A.replace(m[0], m[1] + "el " + m[3])); else push(A.replace(/(^|\s)el (trabajo|empleo|puesto)(?![a-záéíóúñ])/i, "$1" + (/\bmy\b/.test(El) ? "mi" : /\byour\b/.test(El) ? "tu" : "su") + " $2")); }
      if (/\b(stopped|gave (it )?up|quit)\b/.test(El)) { const m = /(^|\s)lo (dejé|dejaste|dejó|dejamos|dejaron)(?![a-záéíóúñ])/i.exec(A), v0 = toks.map((t, k) => (m && t.i < m.index ? (adReadings(lw[k]).find((y) => /^(impf|inf)$/.test(y.t) && y.v !== "soler") || (/^(jugar|fumar|correr|trabajar|estudiar|nadar|cantar|bailar|tocar)$/.test(lw[k]) ? { v: lw[k] } : null)) : null)).filter(Boolean).pop(); if (m && v0) push(A.replace(m[0], m[1] + m[2] + " de " + v0.v)); else { const q = /(^|\s)(dejé|dejaste|dejó|dejamos|dejaron) de [a-záéíóúñ]+(ar|er|ir)(?![a-záéíóúñ])/i.exec(A); if (q) push(A.replace(q[0], q[1] + "lo " + q[2])); } }
      /* v448 (voice lesson 23 Dec): 'then' with or without «y»; «cuando era joven» for 'when I was younger'; 'I forgot' = olvidé / lo olvidé / me olvidé /
         se me olvidó; «para / por un mes» */
      if (/\bthen\b/.test(El)) { const m = /,? y (después|luego|entonces) /i.exec(A); if (m) push(A.replace(m[0], ", " + m[1] + " ")); else if (/, (después|luego) /i.test(A)) push(A.replace(/, (después|luego) /i, " y $1 ")); }
      if (/\bwhen (i|he|she|we|they|you) (was|were) younger\b/.test(El) && /cuando era[a-z]* más jóv?e?n/i.test(A.normalize("NFC").replace("más joven", "más jóven"))) push(A.replace(/más (joven|jóvenes)/i, "$1"));
      if (/\bforg[oe]t/.test(El)) { const m = /(^|[^a-záéíóúñü])(se (me|te|le|nos|les) olvidó|(?:lo |me |te |se |nos )?(olvidé|olvidaste|olvidó|olvidamos|olvidaron))(?![a-záéíóúñü])(?! de| \p{L})/iu.exec(A); if (m) { const P = ["olvidé", "olvidaste", "olvidó", "olvidamos", "olvidamos", "olvidaron"], D3 = ["me", "te", "le", "nos", "os", "les"], i = m[3] ? D3.indexOf(m[3].toLowerCase()) : P.indexOf((m[4] || "").toLowerCase()); if (i >= 0) { const Z = (x) => push(A.slice(0, m.index + m[1].length) + x + A.slice(m.index + m[0].length)); Z(P[i]); Z("lo " + P[i]); Z("se " + D3[i] + " olvidó"); Z(["me", "te", "se", "nos", "os", "se"][i] + " " + P[i]); } } }
      /* v445: «no es un problema local, sino global» = «…sino un problema global» = «…sino uno global» */
      { const m = /^(.*?(?:^|[^a-záéíóúñ])no [^,]*?)(un|una) ([a-záéíóúñü]+) ([a-záéíóúñü]+),? sino (?:(un|una|uno) (?:([a-záéíóúñü]+) )?)?([a-záéíóúñü]+)([.!?]?)$/i.exec(A);
        if (m && (!m[6] || m[6].toLowerCase() === m[3].toLowerCase())) { const h = m[1] + m[2] + " " + m[3] + " " + m[4] + ", sino "; [m[7], m[2].toLowerCase() + " " + m[3] + " " + m[7], (m[2].toLowerCase() === "un" ? "uno " : "una ") + m[7]].forEach((x) => push(h + x + m[8])); } }
      /* v423 (audit): «Who are you travelling with in December?» — an English «-ing» for a plan can be «ir a» + infinitive, and «usually» can be
         «soler» + infinitive */
      { const tk = A.split(/(\s+)/), CL = /^(me|te|se|nos|os)$/i;
        const ing = /\b(are|is|am|'re|'s|'m) (\w+ )?\w+ing\b/.test(El) && !/going to|\bwill\b/.test(El), plan = ing && /\b(tomorrow|tonight|next|this (weekend|week|summer|year|evening)|in (january|february|march|april|may|june|july|august|september|october|november|december)|on (monday|tuesday|wednesday|thursday|friday|saturday|sunday)|later|soon)\b/.test(El), usu = /\b(usually|normally|generally)\b/.test(El);
        if (ing) for (let i = 0; i < tk.length; i += 2) { const w = tk[i].toLowerCase().replace(/[^a-záéíóúñü]/g, ""); const r = w && adReadings(w).find((x) => x.t === "pres" && typeof x.pi === "number" && !/^(estar|ser|haber|tener|ir|venir|poder|querer|saber|gustar)$/.test(x.v)); if (!r) continue; /* «estamos yendo» is not the natural «vamos» (v417) */
          const E2 = adConj("estar"), C = adConj(r.v); if (E2 && C && C.ger) { const t2 = tk.slice(); t2[i] = tk[i].replace(new RegExp(w, "i"), (m) => { const f = E2.pres[r.pi] + " " + C.ger; return m[0] === m[0].toUpperCase() ? f[0].toUpperCase() + f.slice(1) : f; }); push(t2.join("")); } break; }
        if (/\bwill\b|'ll\b|\bwon[’']t\b|\bgoing to\b/.test(El)) { const I = adConj("ir"); let n = 0; const t2 = tk.map((x, i) => { if (i % 2) return x; const w = x.toLowerCase().replace(/[^a-záéíóúñü]/g, ""); const r = w && adReadings(w).find((y) => y.t === "fut" && typeof y.pi === "number" && y.pi >= 0); if (!r || !I) return x; n++; const f = I.pres[r.pi] + " a " + r.v; return x.replace(new RegExp(w, "i"), (m) => (m[0] === m[0].toUpperCase() ? f[0].toUpperCase() + f.slice(1) : f)); }); if (n > 1) push(t2.join("")); }
        if (plan || usu) for (let i = 0; i < tk.length; i += 2) { const w = tk[i].toLowerCase().replace(/[^a-záéíóúñü]/g, ""); if (!w) continue;
          const r = adReadings(w).find((x) => x.t === "pres" && x.pi != null); if (!r) continue;
          const cl = i >= 2 && CL.test(tk[i - 2].replace(/[^a-záéíóúñü]/gi, "")) ? tk[i - 2].toLowerCase().replace(/[^a-záéíóúñü]/g, "") : "";
          const keep = (rep) => { const t2 = tk.slice(); t2[i] = tk[i].replace(new RegExp(w, "i"), rep); if (cl) { t2[i - 2] = ""; t2[i - 1] = ""; } return t2.join("").replace(/\s+/g, " ").replace(/(^|[¿¡]) /, "$1"); };
          const inf = r.v + (cl ? cl.replace(/^se$/, "se") : "");
          if (plan) { const f = adConj("ir"); if (f && f.pres && f.pres[r.pi]) push(keep(f.pres[r.pi] + " a " + inf)); }
          if (usu) { const f = adConj("soler"), S = { 0: "suelo", 1: "sueles", 2: "suele", 3: "solemos", 4: "soléis", 5: "suelen" }; push(keep((f && f.pres && f.pres[r.pi]) || S[r.pi]).replace(new RegExp("(^|\\s)(normalmente|usualmente|generalmente|por lo general)(?=[\\s.?!,]|$)", "i"), "") .replace(new RegExp((f && f.pres && f.pres[r.pi]) || S[r.pi], "i"), (m) => m + " " + inf).replace(/\s+([?.!])/g, "$1")); }
          break; } }
      /* v423 (audit): «What are you doing?» = «¿Qué haces?» (estar + gerund → the simple present), and a past with no time word
         («Did you like the concert?») can be the present perfect («¿Te ha gustado…?», usual in Spain) */
      { const tk = A.split(/(\s+)/);
        for (let i = 0; i + 2 < tk.length; i += 2) { const w = tk[i].toLowerCase().replace(/[^a-záéíóúñü]/g, ""), g = tk[i + 2].toLowerCase().replace(/[^a-záéíóúñü]/g, "");
          const e = adReadings(w).find((x) => x.v === "estar" && x.t === "pres"), gr = e && adReadings(g).find((x) => x.t === "ger");
          if (gr) { const C = adConj(gr.v), cl = (/(?:ándo|iéndo|yéndo)(me|te|se|nos|os|lo|la|los|las|le|les)$/.exec(g) || [])[1] /* v456: «están alojándose» → «se alojan»: the pronoun was dropped, so «están alojando en un hotel» counted as right */, f0 = C && C.pres && C.pres[e.pi], f = f0 && (cl ? cl + " " : "") + f0; if (f) { const t2 = tk.slice(); t2[i] = tk[i].replace(new RegExp(w, "i"), (m) => (m[0] === m[0].toUpperCase() ? f[0].toUpperCase() + f.slice(1) : f)); t2[i + 1] = ""; t2[i + 2] = tk[i + 2].replace(new RegExp(g, "i"), ""); push(t2.join("").replace(/\s+/g, " ").replace(/ ([?.!])/g, "$1")); } break; } }
        if (!/\b(yesterday|last|ago|in (19|20)\d\d|when|then|on (monday|tuesday|wednesday|thursday|friday|saturday|sunday))\b/.test(El)) for (let i = 0; i < tk.length; i += 2) { const w = tk[i].toLowerCase().replace(/[^a-záéíóúñü]/g, ""); if (!w) continue;
          const r = adReadings(w).find((x) => x.t === "pret" && typeof x.pi === "number" && x.pi >= 0); if (!r) continue; const H = adConj("haber"), C = adConj(r.v); if (!H || !C || !C.part) break;
          const t2 = tk.slice(); t2[i] = tk[i].replace(new RegExp(w, "i"), (m) => { const f = H.pres[r.pi] + " " + C.part; return m[0] === m[0].toUpperCase() ? f[0].toUpperCase() + f.slice(1) : f; }); push(t2.join("")); break; } }
      /* v423 (audit): the imperfect = «estaba + gerund» («mientras dormía» = «mientras estaba durmiendo»), and the conditional for a future in
         the past = «iba a» + infinitive («dijeron que llegarían» = «…que iban a llegar») */
      { const tk = A.split(/(\s+)/);
        for (let i = 0; i < tk.length; i += 2) { const w = tk[i].toLowerCase().replace(/[^a-záéíóúñü]/g, ""); if (!w || w === "había" || w === "era") continue;
          const r = adReadings(w).find((x) => (x.t === "impf" || x.t === "cond") && typeof x.pi === "number" && x.pi >= 0 && x.v !== "estar" && x.v !== "ir" && !(x.t === "impf" && x.v === "ser") && x.v !== "haber"); if (!r) continue;
          const rep = (f) => { const t2 = tk.slice(); t2[i] = tk[i].replace(new RegExp(w, "i"), (m) => (m[0] === m[0].toUpperCase() ? f[0].toUpperCase() + f.slice(1) : f)); push(t2.join("")); };
          const C = adConj(r.v); if (r.t === "impf") { const E2 = adConj("estar"); if (E2 && C && C.ger) rep(E2.impf[r.pi] + " " + C.ger); }
          else { const I = adConj("ir"); if (I && I.impf) rep(I.impf[r.pi] + " a " + r.v); } } }
      /* v423 (audit): «llevo tres años haciendo…» = «hace tres años que hago…» */
      { const m = /(^|\s)(llev(?:o|as|a|amos|an))\s+((?:[a-záéíóúñ0-9]+\s+)?(?:a[ñn]os?|meses|semanas|d[ií]as|horas|mucho tiempo|tiempo))\s+([a-záéíóúñ]+(?:ando|iendo|yendo))/i.exec(A);
        if (m) { const pi = { llevo: 0, llevas: 1, lleva: 2, llevamos: 3, llevan: 5 }[m[2].toLowerCase()], g = adReadings(m[4].toLowerCase()).find((x) => x.t === "ger"); const C = g && adConj(g.v);
          if (C && C.pres && C.pres[pi]) push(A.replace(m[0], m[1] + "hace " + m[3] + " que " + C.pres[pi])); } }
      /* v423: «de niño» = «cuando era / eras… niño», in the person of the sentence's verb */
      { const m = /(^|\s)de (niñ|pequeñ)(o|a|os|as)(?=[\s,.?!]|$)/i.exec(A); if (m) { const tk = A.match(/[a-záéíóúñ]+/gi) || []; let pi = null; for (const t of tk) { const r = adReadings(t.toLowerCase()).find((x) => typeof x.pi === "number" && x.pi >= 0 && /^(pres|pret|impf|fut|cond)$/.test(x.t)); if (r) { pi = r.pi; break; } }
          const S = adConj("ser"); if (pi != null && S && S.impf && S.impf[pi]) push(A.replace(m[0], m[1] + "cuando " + S.impf[pi] + " " + m[2] + m[3])); } }
      /* v423: «A year has 365 days» — a generic «a» can stay «un / una» */
      if (/^an? /.test(El) && /^(El|La) /.test(A)) push(A.replace(/^El /, "Un ").replace(/^La /, "Una "));
      // «you»: swap the addressee
      if (/\byou(r|rs|rself|rselves)?\b/.test(El) && !/\((t[uú]|usted|ustedes|vos|vosotros)(?![a-záéíóúñ])/i.test(E)) { /* v423: «\b» after «ú» never matched, so «(tú)» items took usted forms */ let P = null;
        if (lw.includes("ustedes") || (lw.includes("les") && !/\bthem\b/.test(El))) P = 5; else if (lw.includes("usted")) P = 2; else if (lw.includes("tú") || lw.includes("te") || lw.some((w) => adReadings(w).some((r) => r.pi === 1 && !/^(part|ger|inf)$/.test(r.t)))) P = 1;
        if (P != null) [1, 2, 5].filter((T) => T !== P).forEach((T) => { let B = "", last = 0, changed = 0;
          toks.forEach((t, ti) => { const w = t.w.toLowerCase(); let rep = null;
            /* v423: a reflexive «te» before the tú verb is «se» for usted / ustedes («¿A qué hora se acuesta?»), not «le» */
            const nx = toks[ti + 1] ? toks[ti + 1].w.toLowerCase() : "", refl = P === 1 && w === "te" && adReadings(nx).some((r) => r.pi === 1 && r.t !== "imp");
            if (w === AD_ADDR[P].cl && w !== "le") rep = refl ? "se" : AD_ADDR[T].cl; else if (w === AD_ADDR[P].pr) rep = AD_ADDR[T].pr; else if (P === 1 && (w === "tu" || w === "tus")) rep = AD_ADDR[T].po[w === "tus" ? 1 : 0];
            else { const r = adReadings(w).find((x) => x.pi === P && /^(pres|pret|impf|fut|cond|subj|subjRa)$/.test(x.t)); if (r) { const C = adConj(r.v), f = C && C[r.t] && C[r.t][T]; if (f) rep = f; } }
            if (rep && rep !== w) { B += A.slice(last, t.i) + (t.w[0] === t.w[0].toUpperCase() ? rep.charAt(0).toUpperCase() + rep.slice(1) : rep); last = t.i + t.w.length; changed++; } });
          if (changed) push(B + A.slice(last)); }); }
      /* v422 (S24 13 Dec 23:36: «¿Cuándo empezarás el nuevo trabajo?» for «When do you start the new job?» was told «empezarás is the
         future; here we need the present» and «add en»): an English present about a planned event takes the future too, and «empezar
         el trabajo» needs no «en» */
      if (/^\s*when (do|does) .*\b(start|begin|leave|arrive|finish|come back|return|get back|open|close)\b/i.test(E)) { let B = "", last = 0, ch = 0;
        toks.forEach((t) => { if (ch) return; const r = adReadings(t.w.toLowerCase()).find((x) => x.t === "pres" && x.pi != null); if (!r) return; const C = adConj(r.v), f = C && C.fut && C.fut[r.pi]; if (!f) return; B += A.slice(last, t.i) + f; last = t.i + t.w.length; ch = 1; });
        if (ch) { const F = B + A.slice(last); push(F); push(F.replace(/\b((?:empez|comienz|empiez)[a-záéíóú]*) en (el|la) /i, "$1 $2 ")); } }
      /* v422: «el nuevo trabajo» = «el trabajo nuevo» (nuevo, viejo, pequeño, grande, bonito, buen(o), mal(o) can go before the noun) */
      { const AJ = "nuev[oa]s?|viej[oa]s?|peque[ñn][oa]s?|bonit[oa]s?|grandes?"; const D0 = "el|la|los|las|un|una|unos|unas|mi|tu|su|mis|tus|sus|este|esta|ese|esa|nuestro|nuestra";
        push(A.replace(new RegExp("\\b(" + D0 + ") ([a-záéíóúñ]{3,}) (" + AJ + ")\\b", "i"), (m, d, n, a) => /^(es|son|está|están|muy|más)$/i.test(n) ? m : d + " " + a + " " + n));
        push(A.replace(new RegExp("\\b(" + D0 + ") (" + AJ + ") ([a-záéíóúñ]{3,})\\b", "i"), (m, d, a, n) => d + " " + n + " " + a)); }
      if (/\b(empiez|empez|comienz)[a-záéíóú]* en (el|la) (nuevo |nueva )?(trabajo|empleo|puesto|curso|escuela|universidad)/i.test(A)) push(A.replace(/\b((?:empiez|empez|comienz)[a-záéíóú]*) en (el|la) /i, "$1 $2 "));
      /* v420 (S24 21:26: «De pequeño, vivía en Chitré» was told «de pequeño isn't in this sentence»): «when I was a child / little»
         = «cuando era niño/a / pequeño/a» = «de niño/a» = «de pequeño/a» */
      { const m = /\bcuando (?:yo )?era (niñ|pequeñ)([oa])\b/i.exec(A); if (m) ["de niñ" + m[2], "de pequeñ" + m[2], "cuando era " + (m[1].toLowerCase() === "niñ" ? "pequeñ" : "niñ") + m[2]].forEach((x) => push(A.slice(0, m.index) + x + A.slice(m.index + m[0].length)));
        const m3 = /^cuando (?:yo )?era (niñ|pequeñ)([oa]),?\s+(.+?)([.!?]*)$/i.exec(A); if (m3) ["niñ", "pequeñ"].forEach((k) => push(m3[3] + " de " + k + m3[2] + m3[4])); /* «Vivía en Chitré de pequeño» */
        const m2 = /\bde (niñ|pequeñ)([oa])\b/i.exec(A); if (m2) push(A.slice(0, m2.index) + "cuando era " + m2[1].toLowerCase() + m2[2] + A.slice(m2.index + m2[0].length)); }
      // sugerir / recomendar / aconsejar + que + subjunctive = + infinitive
      A.replace(/(^|[^a-záéíóúñü])((?:le|les|te|os|nos|me)\s+)?(sugiero|recomiendo|aconsejo|sugerimos|recomendamos|aconsejamos)\s+que\s+([a-záéíóúñ]+)/i, (m, pre, cl, v, sub) => { const r = adReadings(sub.toLowerCase()).find((x) => x.t === "subj"); if (r) push(A.replace(m, pre + (cl || "") + v + " " + r.v)); return m; });
      // «should» = deber conditional or present
      if (/\bshould\b/.test(El)) A.replace(/(^|[^a-záéíóúñü])(deber[ií]a(s|mos|n)?)(?![a-záéíóúñü])/i, (m, pre, f) => { const r = adReadings(f.toLowerCase()).find((x) => x.t === "cond"); const C = adConj("deber"); if (r && C && C.pres) push(A.replace(m, pre + C.pres[r.pi])); return m; });
      // «I hope» = ojalá (que) = espero que
      if (/\bi hope\b|\bhopefully\b/.test(El)) A.replace(/(^|[^a-záéíóúñü])ojal[aá](\s+que)?(?![a-záéíóúñü])/i, (m, pre) => { push(A.replace(m, pre + "espero que")); return m; });
      // a cause first: como = ya que = puesto que = dado que
      if (/^\s*(since|as|because|seeing that)\b/.test(El)) A.replace(/^(\s*)como(?![a-záéíóúñü])/i, (m, pre) => { ["ya que", "puesto que", "dado que"].forEach((c) => push(A.replace(m, pre + c))); return m; });
      // «lo que necesito son X» = «… es X»
      A.replace(/(^|[^a-záéíóúñü])(lo que\s+[a-záéíóúñ]+\s+)(son|es)(?![a-záéíóúñü])/i, (m, pre, lq, v) => { push(A.replace(m, pre + lq + (v.toLowerCase() === "son" ? "es" : "son"))); return m; });
      // «a holiday»
      if (/\bholiday|\bvacation/.test(El)) A.replace(/(^|[^a-záéíóúñü])unas vacaciones(?![a-záéíóúñü])/i, (m, pre) => { ["un descanso", "un día libre", "vacaciones"].forEach((x) => push(A.replace(m, pre + x))); return m; });
      /* v416 (Tab S9 FE 12 Dec 21:35–21:46): more answers that mean the same —
         · «will» + a planned time (tomorrow, on Saturday…): the present works for a fixed plan («tenemos que trabajar el sábado»)
         · English object «you» = «te» (tú) or «lo / la» (usted): «la llamaré mañana»
         · «in the centre» = «del centro» = «en el centro» */
      if (/\bwill\b|'ll\b/.test(El) && /\b(tomorrow|tonight|on (monday|tuesday|wednesday|thursday|friday|saturday|sunday)|next (week|month|year|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|this (weekend|afternoon|evening)|later)\b/.test(El)) {
        let B = "", last = 0, ch = 0; toks.forEach((t) => { const r = adReadings(t.w.toLowerCase()).find((x) => x.t === "fut" && typeof x.pi === "number"); if (!r) return; const C = adConj(r.v), f = C && C.pres && C.pres[r.pi]; if (!f) return; B += A.slice(last, t.i) + (t.w[0] === t.w[0].toUpperCase() ? f.charAt(0).toUpperCase() + f.slice(1) : f); last = t.i + t.w.length; ch++; }); if (ch === 1) push(B + A.slice(last)); }
      if (/[a-z] you\b/.test(El) && !/\b(do|are|can|will|would|have|did|were|could|should|thank|see) you\b/.test(El)) A.replace(/(^|[^a-záéíóúñü])te(\s+[a-záéíóúñ]+)/i, (m, pre, rest) => { ["lo", "la"].forEach((x) => push(A.replace(m, pre + x + rest))); return m; });
      /* v417: «¿Qué le pasa a tu hermano?» = «¿Qué tiene tu hermano?» (what's wrong with him); «¿Por dónde vamos?» = «¿Por qué camino vamos?» */
      A.replace(/(^|[^a-záéíóúñü])qu[eé] le pasa a ([a-záéíóúñ]+ [a-záéíóúñ]+|[a-záéíóúñ]+)(?![a-záéíóúñü])/i, (m, pre, who) => { push(A.replace(m, pre + "qué tiene " + who)); return m; });
      A.replace(/(^|[^a-záéíóúñü])por d[oó]nde(?![a-záéíóúñü])/i, (m, pre) => { push(A.replace(m, pre + "por qué camino")); return m; });
      if (/\b(in|at) the (centre|center|city centre|city center)\b|\bdowntown\b/.test(El)) { A.replace(/(^|[^a-záéíóúñü])del centro(?![a-záéíóúñü])/i, (m, pre) => { push(A.replace(m, pre + "en el centro")); return m; }); A.replace(/(^|[^a-záéíóúñü])en el centro(?![a-záéíóúñü])/i, (m, pre) => { push(A.replace(m, pre + "del centro")); return m; }); }
      /* v416: «se están alojando» = «están alojándose»; «se van a quedar» = «van a quedarse»; an English «are …ing» (now, for a while)
         may also be the simple present («se alojan») */
      A.replace(/(^|[^a-záéíóúñü])(me|te|se|nos|os)\s+([a-záéíóúñ]+)\s+((?:a\s+)?)([a-záéíóúñ]+(?:ando|iendo|yendo|ar|er|ir))(?![a-záéíóúñü])/i, (m, pre, cl, aux, a2, v) => { const R = adReadings(aux.toLowerCase()); if (!R.some((r) => /^(estar|ir|seguir|poder|querer|deber|tener|empezar|acabar)$/.test(r.v))) return m;
        const acc = /ndo$/i.test(v) ? v.replace(/ando$/i, "ándo").replace(/iendo$/i, "iéndo").replace(/yendo$/i, "yéndo") : v; push(A.replace(m, pre + aux + " " + a2 + acc + cl.toLowerCase()));
        const g = /ndo$/i.test(v) && R.find((r) => r.v === "estar" && r.t === "pres" && typeof r.pi === "number"); if (g && /\b(are|is|am)\s+\w+ing\b/.test(El)) { const lem = adReadings(v.toLowerCase()).find((r) => r.t === "ger"); const C = lem && adConj(lem.v), f = C && C.pres && C.pres[g.pi]; if (f) push(A.replace(m, pre + cl + " " + f)); } return m; });
      /* v456 (grading audit): more ways of saying the same thing, each a rule about Spanish, not about one sentence */
      { const E9 = "(?![a-záéíóúñü])", tidy = (x) => push(x.replace(/\s+/g, " ").replace(/\s+([.,;:?!])/g, "$1").trim()); let m;
        if (/;/.test(A)) tidy(A.replace(/\s*;\s*/, " y ")); /* two sentences side by side may be joined with «y» */
        if ((m = new RegExp("(^|\\s)a (mí|ti|usted|ustedes|él|ella|ellos|ellas|nosotros|nosotras) (?=(?:no )?(?:me|te|le|les|nos) )", "i").exec(A)) && !/\b(but|though|whereas)\b/.test(El)) tidy(A.replace(m[0], m[1])); /* the pronoun already says who */
        if ((m = new RegExp("(^|\\s)nunca (?:(me|te|se|nos|lo|la|los|las|le|les) )?([a-záéíóúñ]+)( [a-záéíóúñ]+[dt]o)?" + E9, "i").exec(A)) && adReadings(m[3].toLowerCase()).some((r) => typeof r.pi === "number")) { const hb = adReadings(m[3].toLowerCase()).some((r) => r.v === "haber"); if (!m[4] || hb) { const v = (m[2] ? m[2] + " " : "") + m[3] + (hb ? m[4] || "" : ""), tail = hb ? "" : m[4] || ""; if (!hb || m[4]) tidy(A.replace(m[0], m[1] + "no " + v + " nunca" + tail)); } }
        if ((m = new RegExp("(^|\\s)(compr|com|tom|beb)([a-záéíóú]+) (un|una|unos|unas|el|la|los|las|dos|tres) ", "i").exec(A)) && !/(^|\s)(me|te|se|nos|os|lo|la|le|les) $/i.test(A.slice(0, m.index + m[1].length)) && !/\b(for|to) (me|you|him|her|us|them|my|your|his|our|their)\b/.test(El)) { const r = adReadings((m[2] + m[3]).toLowerCase()).find((x) => /^(comprar|comer|tomar|beber)$/.test(x.v) && typeof x.pi === "number" && x.pi >= 0 && !/^(subj|imp)/.test(x.t)); if (r) tidy(A.replace(m[0], m[1] + ["me", "te", "se", "nos", "os", "se"][r.pi] + m[0].slice(m[1].length).replace(/^/, " "))); } /* me compré una camisa */
        if ((m = /(^|\s)([a-záéíóúñ]+[aei]r)( [^,.;]*? es (?:más|menos) [a-záéíóúñ]+ que)(?= (?:en|con|a|por|de) )/i.exec(A))) tidy(A.replace(m[0], m[0] + " " + m[2].toLowerCase()));
        if (/\bgood luck\b/.test(El) && (m = /(^|\s)(teng[a-z]+) suerte/i.exec(A))) tidy(A.replace(m[0], m[1] + m[2] + " buena suerte"));
        if ((m = new RegExp("(^|\\s)a medianoche" + E9, "i").exec(A))) tidy(A.replace(m[0], m[1] + "a la medianoche"));
        if ((m = new RegExp("(^|\\s)(subir|bajar|pagar|reducir|aumentar|recortar) (impuestos|precios|sueldos|salarios|gastos|costes|costos)" + E9, "i").exec(A))) tidy(A.replace(m[0], m[1] + m[2] + " los " + m[3]));
        /* «le subieron el sueldo a todo el equipo»: the person after «a» is normally doubled with le / les */
        if ((m = new RegExp("(^|\\s)(subi|baja|pidi|di|dij|regal|envia|manda|entreg|ofreci|explic|escribi|pregunt|prest|enseñ)([a-záéíóú]+) ((?:[a-záéíóúñ]+ ){1,3}?)a (todo el equipo|todos|todas|mi|mis|tu|tus|su|sus|él|ella|[A-ZÁÉÍÓÚ][a-záéíóúñ]+)" + E9).exec(A.charAt(0).toLowerCase() + A.slice(1))) && !/(^|\s)(me|te|se|nos|os|le|les|lo|la|los|las) $/i.test(A.slice(0, m.index + m[1].length)) && adReadings((m[2] + m[3]).toLowerCase()).some((r) => typeof r.pi === "number")) { const B = A.charAt(0).toLowerCase() + A.slice(1), pl = /^(todos|todas|mis|tus|sus)$/.test(m[5]); tidy(B.replace(m[0], m[1] + (pl ? "les " : "le ") + m[0].slice(m[1].length))); }
        /* a drink ordered or brought: «un té» or just «té» */
        if (/\b(an?) (coffee|tea|beer|water|juice|soda|wine|soft drink)\b/.test(El)) A.replace(new RegExp("(^|\\s)(?:un|una) (café|té|cerveza|agua|jugo|zumo|refresco|vino)" + E9, "gi"), (q, p, d) => { tidy(A.replace(q, p + d)); return q; }); }
      // time words can move
      const TW = []; for (let k = 0; k < toks.length; k++) for (const n of [4, 3, 2, 1]) { if (k + n > toks.length) continue; const ph = lw.slice(k, k + n).join(" "); if (AD_TIMEW.test(ph)) { TW.push([k, n]); k += n - 1; break; } }
      if (TW.length === 1 && toks.length <= 14) { const [k, n] = TW[0], ph = A.slice(toks[k].i, toks[k + n - 1].i + toks[k + n - 1].w.length), rest = (A.slice(0, toks[k].i) + A.slice(toks[k + n - 1].i + toks[k + n - 1].w.length)).replace(/\s+/g, " ").replace(/\s+([.,;!?])/g, "$1").trim(), body = rest.replace(/[.!?]+$/, ""), end = (rest.match(/[.!?]+$/) || [""])[0];
        const rt = []; body.replace(/[a-záéíóúñü]+/gi, (m, i) => { rt.push([i + m.length, m]); return m; });
        /* v423 (audit): only right after a verb — «Estás en Hoy las nubes» was accepted */
        rt.forEach(([pos, w], q) => { if (q === rt.length - 1) return; if (!adReadings(w.toLowerCase()).some((r) => !/^(part|ger)$/.test(r.t))) return; push(body.slice(0, pos) + " " + ph + body.slice(pos) + end); });
        push(body + " " + ph.toLowerCase() + end); push(ph + " " + body.charAt(0).toLowerCase() + body.slice(1) + end); }
    } catch (e) {} return out; }
  window.__adMoreAlts = adMoreAlts; window.__adRegW = (t) => adRegW(t);
  window.__adMeanAlts = adMeanAlts; window.__adReadings = (w) => adReadings(w); window.__adGer = adGer; window.__adConjX = (v) => adConj(v);
  /* v423: one block moved to another place (a phrase that starts with a preposition, an article + time word, or a time word), or a subject
     pronoun swapped with its verb */
  const AD_MV0 = new Set(["un", "una", "sin", "durante", "alguna", "algún", "en", "por", "de", "a", "al", "con", "desde", "hasta", "los", "las", "el", "este", "esta", "mañana", "hoy", "ayer", "aquí", "allí", "también", "siempre", "nunca", "todos", "cada", "normalmente"]);
  function adMoveOk(L, M) { if (L.join(" ") === M.join(" ")) return true; const n = M.length;
    for (let i = 0; i < n; i++) for (let k = 1; k <= Math.min(5, n - i); k++) { const blk = M.slice(i, i + k), rest = M.slice(0, i).concat(M.slice(i + k));
      if (!(AD_MV0.has(blk[0]) || AD_MV0.has(adAcc(blk[0])) || [...AD_MV0].some((x) => adAcc(x) === blk[0]) || (k === 1 && /^(usted|ustedes|el|ella|ellos|ellas|tu|yo|nosotros)$/.test(blk[0])))) continue;
      for (let j = 0; j <= rest.length; j++) { if (j === i) continue; const c = rest.slice(0, j).concat(blk, rest.slice(j)); if (c.join(" ") === L.join(" ")) return true; } }
    return false; }
  /* v423 (audit): the phrasings table is used only when it turns a wrong-looking answer into a right one; otherwise the learner's own words
     are kept for the breakdown (it said «You got these words right: «buen», «día»» for «buenos días») */
  /* ==ANSWER-JUDGE (v443)== the learner asked for a FRAMEWORK for answers that mean the same, not one rule per log.
     Four layers, one rule: «a different answer is wrong only with evidence».
     1. Known: the lesson's answers + the generated alternatives (adMoreAlts…) + what was CONFIRMED before (this item, or a word swap
        confirmed on two different sentences: ajLearned / ajPairs).
     2. Evidence of a mistake: the checker (quickFixes), a wrong form of the right verb, agreement, articles, prepositions, ser/estar,
        por/para, word order, a known wrong usage, a word that isn't Spanish, or meaning the English doesn't have.
     3. Meaning frame (ajFrame): the English sentence's content words vs the learner's words through the dictionary's glosses. No
        evidence + every content word of the learner's anchored in the English + ≥ 80 % of the English covered → «says the same in
        other words» (accepted, «maybe»). A weaker match → «unsure» → the AI examiner (cloud brain only; Gemma isn't trusted to pass
        an answer) → its «yes» is learned for next time, its «no» comes with the reason.
     4. The learner can contest («pero significa lo mismo», «that's also correct»): the AI examiner looks at the last try.
     Everything learned is logged («answer judge: …») so I can turn it into general rules. */
  const AJ_FN = new Set("muy mucho mucha muchos muchas bien también tampoco ya aún todavía siempre nunca solo sólo más menos tan tanto que y o pero si no sí como cuando donde porque pues entonces así".split(" "));
  const AJ_CONTEST = /(significa lo mismo|es lo mismo|tambi[eé]n (es correct|est[aá] bien|se puede|vale|funciona)|eso (es|est[aá]) (correct|bien)|no est[aá] mal|it'?s (also )?(right|correct|fine)|that'?s (also )?(right|correct)|means the same|same (thing|meaning)|also (right|correct|works)|that works too|isn'?t that (right|correct))/i;
  function ajKey(it) { return String((it && (it.ck || it.id)) || adAcc(String(((it && it.ans) || [""])[0]).toLowerCase())); }
  function ajNorm(s) { return adToks(adAcc(String(s || "").toLowerCase())).filter((w) => !AD_SUBJ.has(w)).join(" "); }
  function ajSt() { const A = (S.adAlt = S.adAlt || {}); A.it = A.it || {}; A.no = A.no || {}; A.pr = A.pr || {}; A.log = A.log || []; return A; }
  function ajCloud() { try { return typeof resolveTB === "function" && resolveTB() === "api" && typeof aiText === "function"; } catch (e) { return false; } }
  function ajKnownW(w) { w = String(w).toLowerCase(); if (AD_ART.has(w) || AD_PREP.has(w) || AD_PRON.has(w) || AD_SUBJ.has(w) || AJ_FN.has(w) || /^\d+$/.test(w)) return true;
    try { if (TG[w] || TG[adAcc(w)]) return true; } catch (e) {} try { if (adReadings(w).length) return true; } catch (e) {}
    try { const L = window.__raLex && window.__raLex(); if (L && L.es && L.es.has(w)) return true; } catch (e) {} if (ajWmap().has(w)) return true;
    try { if (typeof LEX !== "undefined" && LEX && typeof lexIdx === "function" && lexIdx(w) >= 0) return true; } catch (e) {} return false; }
  /* glosses from every dictionary the app has: the course glossary (TG), the word bank (W), the big dictionary (LEX, when loaded),
     the synonyms list (a listed synonym's English counts too), and the lemma of any verb form or inflected adjective/noun */
  let AJ_W = null; function ajWmap() { if (AJ_W) return AJ_W; AJ_W = new Map(); try { W.forEach((e) => String(e[0]).split(/,\s*/).forEach((x) => { x = x.toLowerCase().trim(); if (x && !AJ_W.has(x)) AJ_W.set(x, String(e[2] || "")); })); } catch (e) {} return AJ_W; }
  let AJ_SA = null; function ajSAmap() { if (AJ_SA) return AJ_SA; AJ_SA = new Map(); try { SA_DATA.forEach((e) => { const ws = [e[0]].concat(String(e[4] || "").split("|")).filter(Boolean).map((x) => x.toLowerCase()); ws.forEach((x) => { const g = AJ_SA.get(x) || []; g.push(String(e[1] || "")); AJ_SA.set(x, g); }); }); } catch (e) {} return AJ_SA; }
  const AJ_GC = new Map();
  function ajGloss(w) { w = String(w || "").toLowerCase(); if (AJ_GC.has(w)) return AJ_GC.get(w); const out = new Set();
    const addS = (t) => String(t || "").toLowerCase().replace(/\([^)]*\)/g, " ").split(/[^a-z]+/).forEach((x) => { if (x.length > 2 && !AD_ENSTOP.has(x) && !/^(something|someone|somebody|one's|oneself|thing|way|kind|person|act|form|sense|very)$/.test(x)) out.add(adEnStem(x)); });
    const F = new Set([w, adAcc(w)]); try { adReadings(w).forEach((r) => F.add(r.v)); } catch (e) {}
    [w.replace(/(ísim)(o|a|os|as)$/, "o"), w.replace(/os$|as$/, "o"), w.replace(/a$/, "o"), w.replace(/es$/, ""), w.replace(/s$/, "")].forEach((x) => { if (x.length > 2) F.add(x); });
    let lexOk = false; try { lexOk = typeof LEX !== "undefined" && LEX && typeof lexIdx === "function"; } catch (e) {}
    F.forEach((f) => { try { const g = TG[f]; if (g) addS(g[2]); } catch (e) {} const wb = ajWmap().get(f); if (wb) addS(wb);
      if (lexOk) { try { const k = LEX.F.get(f); if (k != null) addS(String(LEX.L[k][2]).split(/;\s*/).slice(0, 3).join(" ")); } catch (e) {} }
      (ajSAmap().get(f) || []).forEach(addS); });
    if (lexOk && !out.size) { try { const k = lexIdx(w); if (k >= 0) addS(String(LEX.L[k][2]).split(/;\s*/).slice(0, 3).join(" ")); } catch (e) {} }
    AJ_GC.set(w, out); if (AJ_GC.size > 4000) AJ_GC.clear(); return out; }
  const ajContent = (s) => adToks(s).filter((w) => !AD_ART.has(w) && !AD_PREP.has(w) && !AD_PRON.has(w) && !AD_SUBJ.has(w) && !AJ_FN.has(w) && !/^(es|son|era|fue|está|están|estoy|soy|hay|he|ha|has|han|hemos)$/.test(w));
  const ajLem = (w) => { const S0 = new Set([adAcc(w)]); try { adReadings(w).forEach((r) => S0.add(adAcc(r.v))); } catch (e) {} return S0; };
  const ajSame = (a, b) => { if (adAcc(a) === adAcc(b)) return true; const A = ajLem(a), B = ajLem(b); for (const x of A) if (B.has(x)) return true; const ga = ajGloss(a), gb = ajGloss(b); for (const x of ga) if (gb.has(x)) return true; return false; };
  /* the meaning frame, against the lesson's answer (what each of its content words means) and the English sentence */
  const AJ_LIGHT = new Set(["hacer", "dar", "tener", "poner", "llevar", "echar", "tomar", "pasar", "estar", "ser", "ir", "quedar", "haber"]);
  /* the meaning frame: the learner's content words are paired one to one with the lesson answer's (same word or lemma first, then a
     shared meaning); what is left over on either side is meaning added or missing. A left-over pair whose meanings the dictionaries
     know and that share none is evidence of a different word, not a synonym. */
  function ajFrame(said, en, model) { const E = [...new Set(adEnNorm(String(en || "").replace(/\([^)]*\)/g, " ")).filter((w) => !AD_ENSTOP.has(w) && w.length > 2).map(adEnStem))];
    const L = ajContent(said), M = ajContent(model || ""); let unk = 0; L.forEach((w) => { if (!ajKnownW(w)) unk++; });
    const pl = new Array(L.length).fill(-1), pm = new Array(M.length).fill(-1);
    const lem = (w) => ajLem(w), eq = (a, b) => { if (adAcc(a) === adAcc(b)) return true; const A = lem(a), B = lem(b); for (const x of A) if (B.has(x)) return true; return false; };
    L.forEach((w, i) => { const k = M.findIndex((m, j) => pm[j] < 0 && eq(w, m)); if (k >= 0) { pl[i] = k; pm[k] = i; } });
    L.forEach((w, i) => { if (pl[i] >= 0) return; const gw = ajGloss(w); const k = M.findIndex((m, j) => { if (pm[j] >= 0) return false; const gm = ajGloss(m); for (const x of gw) if (gm.has(x)) return true; return false; }); if (k >= 0) { pl[i] = k; pm[k] = i; } });
    /* a left-over learner word that names a word of the English sentence pairs with a left-over answer word that names the same
       English word, or names none of them (the dictionaries miss senses: «obtuvo» / «sacó» both 'got') */
    { const hitE = (w) => { const g = ajGloss(w); return E.filter((e) => g.has(e)); };
      L.forEach((w, i) => { if (pl[i] >= 0) return; const he = hitE(w); if (!he.length) return; const k = M.findIndex((m, j) => { if (pm[j] >= 0) return false; const hm = hitE(m); return !hm.length || hm.some((e) => he.includes(e)); }); if (k >= 0) { pl[i] = k; pm[k] = i; } }); }
    /* pairs that are one word in another form: a change of number is always a mistake; a change of gender only follows a swapped noun */
    const st = (x) => adAcc(x).replace(/(es|s)$/, "").replace(/[oa]$/, ""), pl_ = (x) => /[^aeiouáéíóú]s$|[aeiou]s$/.test(adAcc(x)) && !/(is|us|sis)$/.test(adAcc(x));
    let infNum = 0, infGen = 0, swapped = 0; L.forEach((w, i) => { if (pl[i] < 0) return; const m = M[pl[i]]; if (adAcc(w) === adAcc(m)) return; if (st(w) === st(m)) { if (pl_(w) !== pl_(m)) infNum++; else infGen++; } else if (!eq(w, m)) swapped++; });
    const uL = L.filter((_, i) => pl[i] < 0), uM = M.filter((_, j) => pm[j] < 0); let clash = false;
    uL.forEach((l) => { const gl = ajGloss(l); if (!gl.size) return; uM.forEach((m) => { const gm = ajGloss(m); if (gm.size) clash = true; }); });
    const covE = new Set(); L.forEach((w) => { const g = ajGloss(w); E.forEach((e) => { if (g.has(e)) covE.add(e); }); });
    const light = uL.filter((w) => [...ajLem(w)].some((x) => AJ_LIGHT.has(x))).length, uLe = uL.some((w) => { const g = ajGloss(w); return E.some((e) => g.has(e)); });
    return { E: E.length, M: M.length, L: L.length, uL: uL.length, uM: uM.length, light, uLe, clash, infNum, infGen, swapped, covM: M.length ? (M.length - uM.length) / M.length : 1, anch: L.length ? (L.length - uL.length) / L.length : 1, covE: E.length ? covE.size / E.length : 0, unk, uLw: uL, uMw: uM }; }
  function ajFinite(s) { const out = []; adToks(s).forEach((w, k, T) => { let R = []; try { R = adReadings(w).filter((r) => !/^(inf|ger|part)$/.test(r.t)); } catch (e) {} if (R.length) out.push({ w, k, R, dat: /^(me|te|le|nos|os|les|se)$/.test(T[k - 1] || "") || /^(me|te|le|nos|os|les)$/.test(T[k - 2] || "") }); }); return out; }
  function ajUnsure(r, said, it) { if (!r || r.ok || !it || it.dir !== "en-es" || !r.best) return null; const I = r.issues || [];
    if (!I.length || I.length > 6) return null; if (r.fx && r.fx.length) return null;
    if (I.some((x) => /^(serestar|porpara|usage|suporder|ennum|cj|sino)$/.test(x.type))) return null; // hard evidence
    { const w = String(said).toLowerCase().match(/[a-záéíóúñü]+/g) || []; if (w.some((x, i) => i && /^(est(oy|ás|á|amos|án)|estaba[sn]?|estábamos|estuv(e|iste|o|imos|ieron))$/.test(w[i - 1]) && /(ar|er|ir)(me|te|se|lo|la|le|nos)?$/.test(x) && adReadings(x.replace(/(me|te|se|lo|la|le|nos)$/, "")).some((r) => r.t === "inf"))) return null; } /* v448: «estaba llamarte»: estar never goes before an infinitive */
    if (I.some((x) => x.type === "missing" && /^(que|si|sino|no)$/i.test(String(x.a || "")))) return null; /* v445: «me pide le mande» — a joining word left out is a mistake, not another way to say it */
    let cap = ""; const accSe = /(^|\s)se (me|te|le|nos|les)\s/i.test(said);
    if (I.some((x) => x.type === "verb")) { if (!accSe) return null; cap = "ai"; } // a wrong form of the right verb — except the «se me olvidó» construction
    said = (r.best.L || adToks(said)).join(" "); const model = (r.best.M || adToks(r.best.ans || it.ans[0])).join(" "); // both as the grader compared them (regional words normalised)
    const content = I.some((x) => x.type === "word" || x.type === "syn") || (() => { const L = ajContent(said).map(adAcc), M = new Set(ajContent(model).map(adAcc)); return L.some((w) => !M.has(w)); })(), FW = (w) => { w = String(w || "").toLowerCase(); return AD_ART.has(w) || AD_PREP.has(w) || AD_PRON.has(w); };
    if (!content && I.some((x) => /^(article|agree|prep|pron)$/.test(x.type) || (x.type === "missing" && FW(x.a)) || (x.type === "extra" && FW(x.l)))) return null; // only small words changed: a real mistake
    if (!adToks(said).every(ajKnownW)) return null;
    /* agreement changes only when the noun they agree with was swapped («el cuarto es pequeño» for «la habitación es pequeña»):
       «mucho agua», «la casa es bonito» are mistakes */
    { const T = adToks(said), MS = new Set(adToks(model).map(adAcc)); for (const x of I) { if (x.type !== "agree" && x.type !== "article") continue; const k = T.findIndex((w) => adAcc(w) === adAcc(String(x.l || "").toLowerCase()));
        const noun = (w) => { if (!w || MS.has(adAcc(w)) || AD_ART.has(w) || AD_PREP.has(w) || AJ_FN.has(w)) return false; try { if (adReadings(w).length) return false; } catch (e) {} return true; };
        const near = [T[k + 1], T[k - 1], /^(es|son|está|están|era|eran|fue|fueron|estaba|estaban)$/.test(T[k - 1] || "") ? T[k - 2] : null].filter(noun);
        if (k < 0 || !near.length) return null; } }
    /* every finite verb of the lesson's answer needs one in the learner's with the same tense and person (a «me/nos…» construction may change the person) */
    { const TC = (t) => (t === "perf" ? "pret" : t), MV = ajFinite(model), LV = ajFinite(said); if (MV.length && !LV.length) return null;
      const used = new Set(); /* one learner verb for each answer verb: «…fue increíble, pero al final lluvia» has no verb for «llovió» */
      for (const m of MV) { let ok = -1, soft = -1; LV.forEach((l, li) => { if (used.has(li)) return; for (const a of l.R) for (const b of m.R) { if (TC(a.t) !== TC(b.t)) continue; if (a.pi == null || b.pi == null || a.pi === b.pi) { if (ok < 0) ok = li; } else if (l.dat && soft < 0) soft = li; } });
        if (ok < 0 && soft < 0) return null; used.add(ok >= 0 ? ok : soft); if (ok < 0) cap = "ai"; } }
    const F = ajFrame(said, it.src || it.q || "", model); if (F.unk || !F.M) return null;
    if (F.infNum || (F.infGen && !F.swapped && !F.uL)) return null; // «mercados» for «mercado», «pequeña» with the same noun: a form mistake
    if (!cap && content && !F.uL && !F.uM) return { level: "maybe", F }; // every content word paired: the same meaning in other words
    /* the examiner only for a real rephrase: at most one word left over on each side (a support verb like «hacer» extra), and no
       left-over pair the dictionaries know to mean different things */
    if (F.uM > 1 || F.uL - F.light > 1 || F.light > 1 || (F.uM && !F.uL)) return null;
    /* one word swapped for a word the dictionaries give another meaning: they often miss a sense («obtuvo» / «sacó», «castellano» /
       «español»), so only the examiner may decide («aiq»: asked when there is one, otherwise the usual correction) */
    if (F.clash) return F.uL === 1 && F.uM === 1 && !cap ? { level: "aiq", F } : null;
    if (!F.uM && F.uL > F.light && !F.uLe) return null; // a word added that the English doesn't have: added meaning
    if (F.covM >= 0.5) return { level: "ai", F }; return null; }
  /* confirmed before: this sentence for this item, or each swapped word confirmed on two different sentences */
  function ajLearned(said, it) { if (!it || it.dir !== "en-es" || !S) return null; const A = ajSt(), n = ajNorm(said), k = ajKey(it);
    if (!(A.it[k] || []).includes(n)) return null; const ans = String(it.ans[0]);
    return { ok: true, alt: true, learned: true, issues: [], accents: [], fx: [], best: { d: 0, ops: [], L: adToks(said), M: adToks(ans), ans }, usage: ["Yes — that says the same thing (checked before); the lesson's version is «" + ans.replace(/[.!]+$/, "") + "»."] }; }
  function ajPairs(r) { try { const A = ajSt(); const P = (r.issues || []); if (!P.length || !P.every((x) => x.type === "word" && x.l && x.a)) return false;
      if (!P.every((x) => ((A.pr[adAcc(String(x.l).toLowerCase()) + ">" + adAcc(String(x.a).toLowerCase())] || {}).k || []).length >= 2)) return false;
      r.ok = true; r.alt = true; r.issues = []; r.usage = ["Yes — «" + P.map((x) => x.l).join("», «") + "» works here too (it was confirmed on other sentences)."]; return true; } catch (e) { return false; } }
  function ajLearn(it, said, r, by, why) { try { const A = ajSt(), k = ajKey(it), n = ajNorm(said); A.it[k] = (A.it[k] || []).filter((x) => x !== n).concat(n).slice(-12);
      const ks = Object.keys(A.it); if (ks.length > 1500) delete A.it[ks[0]];
      ((r && r.issues) || []).forEach((x) => { if (x.type === "word" && x.l && x.a) { const pk = adAcc(String(x.l).toLowerCase()) + ">" + adAcc(String(x.a).toLowerCase()); const e = (A.pr[pk] = A.pr[pk] || { k: [] }); if (!e.k.includes(k)) e.k.push(k); e.k = e.k.slice(-6); } });
      A.log.push({ t: Date.now(), en: it.src || it.q || "", model: it.ans[0], said, by, why: why || "" }); A.log = A.log.slice(-200);
      try { window.__vlog("profe", "answer judge: ACCEPTED (" + by + ") «" + said + "» for «" + (it.src || "").slice(0, 60) + "» — lesson «" + it.ans[0] + "»" + (why ? " · " + why : "")); } catch (e) {} try { adSave(); } catch (e) {} } catch (e) {} }
  function ajReject(it, said, why) { try { const A = ajSt(), k = ajKey(it), n = ajNorm(said); A.no[k] = (A.no[k] || []).filter((x) => x.n !== n).concat({ n, why: why || "" }).slice(-12); const ks = Object.keys(A.no); if (ks.length > 800) delete A.no[ks[0]];
      try { window.__vlog("profe", "answer judge: not accepted «" + said + "» for «" + (it.src || "").slice(0, 60) + "»" + (why ? " · " + why : "")); } catch (e) {} } catch (e) {} }
  function ajRejected(it, said) { try { const A = ajSt(); return (A.no[ajKey(it)] || []).find((x) => x.n === ajNorm(said)) || null; } catch (e) { return null; } }
  const AJ_SYS = "You are a strict, fair DELE examiner for Spanish (Spain and Latin America). A learner translated an English sentence into Spanish. Decide whether the learner's Spanish is CORRECT: grammatical, natural enough for a native speaker to accept, and saying the same thing as the English (same tense or time, same people and number, nothing important added or left out). Accept synonyms, regional words, other natural word orders and other natural structures. Spoken answers have no punctuation or accents: ignore those. Reply with ONE line of JSON only: {\"ok\":true|false,\"why\":\"<one short sentence in English>\",\"better\":\"<the most natural Spanish, or empty>\"}. If not ok, name the exact problem in «why».";
  async function ajAsk(it, said, ms) { if (!ajCloud()) return null; const user = "English: " + (it.src || it.q || "") + "\nThe lesson's answers: " + (it.ans || []).slice(0, 3).join(" | ") + "\nThe learner said: " + said;
    try { ajAsk.n = (ajAsk.n || 0) + 1; aiText.cap = 160; aiText.fast = 1; const pr = aiText(AJ_SYS, user); aiText.fast = 0; const t = await Promise.race([pr, new Promise((r) => setTimeout(() => r(""), ms || 8000))]); aiText.cap = 0;
      const m = /\{[\s\S]*\}/.exec(t || ""); if (!m) return null; const j = JSON.parse(m[0]); return { ok: j.ok === true, why: String(j.why || "").trim(), better: String(j.better || "").trim() }; } catch (e) { aiText.cap = 0; aiText.fast = 0; return null; } }
  /* judge (and remember) one answer: true / false / null (no examiner) */
  async function ajJudge(it, said, ms) { if (!it || !said) return null; if (window.__ajStub) { const v = window.__ajStub(it, said); if (v) { if (v.ok) ajLearn(it, said, adCheckEs0(said, it, true), "AI", v.why); else ajReject(it, said, v.why); } return v; }
    const v = await ajAsk(it, said, ms); if (!v) return null; if (v.ok) ajLearn(it, said, adCheckEs0(said, it, true), "AI", v.why); else ajReject(it, said, v.why); return v; }
  /* v445 (Tab 22 Dec 19:18: «no es un problema local pero un problema global» got «¡Perfecto! All correct»): after a negative, the word that
     brings the replacement is «sino», never «pero». Evidence when every accepted answer uses «sino» and the learner's negative sentence has
     «pero» instead («pero sí / también / tampoco…» adds, it doesn't replace). */
  /* v447: «me dormía cuando llamaste» is «I was falling asleep», not «I was sleeping» */
  function adSleepErr(said, it) { if (!/\b(sleep|sleeps|sleeping|slept)\b/i.test(String((it && it.src) || "")) || /asleep|couldn't|could not|can't/i.test(String(it.src))) return null; const RX = /(^|[^a-záéíóúñ])(me|te|se|nos)\s+(estaba\w*\s+durmiendo|d[uo]e?rm[a-záéíóúñ]+)/i, m = RX.exec(String(said || "")); if (!m || ((it && it.ans) || []).some((a) => RX.test(a))) return null; return { type: "extra", l: m[2].toLowerCase(), sleep: m[2].toLowerCase() + " " + m[3].toLowerCase() }; }
  window.__adSleepErr = adSleepErr;
  function adSinoErr(said, it) { const A = (it && it.ans) || []; if (!A.length || !A.every((a) => /(^|[^a-záéíóúñ])sino(?![a-záéíóúñ])/i.test(a))) return null; const t = String(said || "").toLowerCase();
    if (/(^|[^a-záéíóúñ])sino(?![a-záéíóúñ])|si no /.test(t)) return null; const m = /(?:^|[^a-záéíóúñ])(?:no|nunca|tampoco|nada|ni)(?![a-záéíóúñ]).*?[^a-záéíóúñ]pero\s+([a-záéíóúñ]+)/.exec(t);
    return m && !/^(s[ií]|tambi[eé]n|tampoco|no|al|por|para)$/.test(m[1]) ? { type: "sino", l: "pero", a: "sino" } : null; }
  /* v458: words the phone split or joined («a Dios» = «adiós») count only when that makes the answer better («va a contratar a veinte» is not «contratará») */
  function adCheckEs(said, it) { const r = adCheckEs1(said, it); if (r.ok || !it || it.dir === "es-en") return r; try { const j = spkJoin(said, it.ans); if (j !== said) { const r2 = adCheckEs1(j, it); if (r2.ok || (r2.issues || []).length < (r.issues || []).length) return r2; } } catch (e) {} return r; }
  function adCheckEs1(said, it) { try { if (typeof LEX !== "undefined" && !LEX && typeof loadLex === "function") loadLex().catch(() => {}); } catch (e) {} const lr = ajLearned(said, it); if (lr) return lr;
    const sn0 = it && it.dir === "en-es" ? adSinoErr(said, it) || adSleepErr(said, it) : null; /* v445 */
    const r1 = adCheckEs0(said, it, false); if (r1.ok && !sn0) return r1; const r2 = sn0 ? r1 : adCheckEs0(said, it, true); if (r2.ok && !sn0) return r2;
    const r = r1; if (!(it && it.dir === "en-es")) return r; { const sn = adSinoErr(said, it) || adSleepErr(said, it); if (sn) { r.ok = false; r.issues = [sn].concat((r.issues || []).filter((x) => x.type !== "suporder")); r.sino = 1; return r; } } if (ajPairs(r)) return r;
    /* v448: a known rule broken against the closest answer («visitaron nos», «no sé lo que hacer») is evidence, never «that may work too» */
    try { const a0 = r.best && it.ans.includes(r.best.ans) ? r.best.ans : it.ans[0]; if (window.__mr && window.__mr.hit(said, a0, String(it.src || ""))) return r; } catch (e) {}
    const u = ajUnsure(r, said, it); if (u) { r.unsure = u.level; r.frame = u.F; const no = ajRejected(it, said);
      if (no) { r.unsure = null; r.judged = no; }
      else if (u.level === "maybe" && !window.__ajStrict) { r.ok = true; r.alt = true; r.maybe = true; r.issues = []; r.usage = ["That says the same thing in other words — it looks right to me. The lesson's version: «" + String(it.ans[0]).replace(/[.!]+$/, "") + "»."]; } }
    return r; }
  window.__aj = { why: (s, it) => { const r1 = adCheckEs0(s, it, false); const model = r1.best && r1.best.ans; return { issues: (r1.issues || []).map((x) => x.type), fx: r1.fx, F: ajFrame(s, it.src, model), fin: [ajFinite(model).map((x) => x.w + ':' + x.R.map((r) => r.t + r.pi).join('/')), ajFinite(s).map((x) => x.w + ':' + x.R.map((r) => r.t + r.pi).join('/'))], known: adToks(s).filter((w) => !ajKnownW(w)), g: adToks(s).concat(adToks(model)).map((w) => w + '=' + [...ajGloss(w)].slice(0, 8).join(',')) }; }, warm: () => { try { return loadLex(); } catch (e) { return Promise.resolve(); } }, judge: ajJudge, unsure: (s, it) => { const r = adCheckEs(s, it); return r.unsure || (r.maybe ? "maybe" : r.ok ? "ok" : "wrong"); }, frame: ajFrame, learned: () => ajSt(), contest: AJ_CONTEST, cloud: ajCloud, check: (s, it) => adCheckEs(s, it), key: ajKey, reset: () => { S.adAlt = null; } };
  /* ==/ANSWER-JUDGE== */
  function adCheckEs0(said, it, PH) { const adPhr2 = PH ? adPhr : (t) => t;
    let A0 = it.ans; if (it.dir === "en-es" && !AD_GEN_EN.test(String(it.src || ""))) { const ex = []; A0.forEach((a) => adGenderAlts(a).forEach((g) => { if (!A0.includes(g) && !ex.includes(g)) ex.push(g); })); A0 = A0.concat(ex); }
    const PA = []; if (it.dir === "en-es") A0.forEach((a) => adPretAlts(a).forEach((g) => { if (!A0.includes(g) && !PA.includes(g)) PA.push(g); })); A0 = A0.concat(PA);
    const MA = []; if (it.dir === "en-es") A0.forEach((a) => adMeanAlts(a, it.src).forEach((g) => { if (window.__mr && window.__mr.hit(g, a, String(it.src || ""))) return; /* v449: an alternative that breaks a rule («me lastimé mi rodilla») is not one */ if (!A0.includes(g) && !MA.includes(g)) MA.push(g); })); A0 = A0.concat(MA);
    if (it.dir === "en-es") { const add = (g) => { if (!A0.includes(g) && !MA.includes(g) && MA.length < 260) MA.push(g); }; const base = A0.slice(); base.forEach((a) => adMoreAlts(a, it.src).forEach(add)); MA.slice().forEach((a) => adMoreAlts(a, it.src).forEach(add)); MA.slice().forEach((a) => adMoreAlts(a, it.src).forEach(add)); A0 = A0.concat(MA.filter((g) => !A0.includes(g))); }
    const said0 = String(said); said = adPhr2(adRegW(adMaybe(adNumW(said)))); it = Object.assign({}, it, { ans: A0.map((a) => adPhr2(adRegW(adMaybe(adNumW(a))))) });
    try { said = spokenAs(said, it.ans[0]); } catch (e) {}
    const L0 = adToks(said); let best = null;
    const dropSubj = (t) => (t.length > 1 && AD_SUBJ.has(t[0]) ? t.slice(1) : t);
    it.ans.forEach((ans) => { const M0 = adToks(ans);
      [[L0, M0], [dropSubj(L0), dropSubj(M0)], [L0, dropSubj(M0)], [dropSubj(L0), M0]].forEach(([L, M]) => { const r = adAlign(L, M); if (!best || r.d < best.d) best = Object.assign(r, { L, M, ans }); }); });
    const issues = [], accents = [];
    /* v401 (S24 12:01: «es el más bonito vestido en la tienda» — only «en» was flagged): in a superlative the noun comes before «más» */
    try { const sm = /(^|\s)(el|la|los|las)\s+(más|menos)\s+([a-záéíóúñ]+)\s+([a-záéíóúñ]+)/i.exec(said); if (sm) { const n = sm[5].toLowerCase(), adj = sm[4].toLowerCase(), A1 = String(it.ans.find((a) => new RegExp("(^|\\s)" + n + "\\s+(más|menos)\\s", "i").test(adAcc(a))) || it.ans.find((a) => /\s(más|menos)\s/i.test(a)) || "");
        const am = /(^|\s)(el|la|los|las)\s+([a-záéíóúñ]+)\s+(más|menos)\s+([a-záéíóúñ]+)/i.exec(A1); if (am && adAcc(am[3].toLowerCase()).slice(0, 4) === adAcc(n).slice(0, 4)) issues.push({ type: "suporder", l: sm[2] + " " + sm[3] + " " + adj + " " + n, a: am[2] + " " + am[3] + " " + am[4] + " " + am[5] }); } } catch (e) {}
    best.ops.forEach((o) => { if (o.op === "eq" && o.l !== o.a) accents.push(o); });
    // the same words in another order
    let same = best.d > 0 && best.L.map(adAcc).sort().join(" ") === best.M.map(adAcc).sort().join(" ");
    /* v423 (audit): the same words in another order that Spanish allows — a time or place phrase moved («por la noche estudio inglés»),
       a subject after its verb in a question («¿es usted el profesor?»), a dropped subject pronoun with a moved phrase — are right */
    let moved = false; if (best.d > 0) { const L1 = dropSubj(L0).map(adAcc); for (const ans of it.ans) { const M1 = dropSubj(adToks(ans)).map(adAcc);
      if (L1.slice().sort().join(" ") === M1.slice().sort().join(" ") && adMoveOk(L1, M1)) { moved = true; best = Object.assign({}, best, { L: L0, M: adToks(ans), ans }); break; } } }
    if (moved) { same = false; best = Object.assign({}, best, { d: 0, ops: best.ops.filter((o) => o.op === "eq") }); }
    if (same) issues.push({ type: "order" });
    else best.ops.forEach((o, k) => {
      if (o.op === "sub") issues.push(adClassify(o));
      else if (o.op === "ins") { if (!AD_SUBJ.has(o.a.toLowerCase())) issues.push({ type: "missing", a: o.a, after: best.L[o.li - 1] || null, before: best.L[o.li] || null }); } // subject pronouns are optional either way
      else if (o.op === "del") { if (!AD_SUBJ.has(o.l.toLowerCase())) issues.push({ type: "extra", l: o.l }); }
    });
    // v296: Profe's usage knowledge on each swapped word: a synonym that fits is accepted (with a note on where it is said or what
    // is more usual), one that doesn't fit this context is a real mistake with the reason
    const usage = []; issues.forEach((x) => { if ((x.type !== "syn" && x.type !== "word" && x.type !== "verb") || !window.__us) return; const lem = (w) => { try { return [...new Set((adReadings(w) || []).map((r) => r.v))]; } catch (e) { return []; } };
      const lL = lem(x.l), lA = lem(x.a); if (lL.some((v) => lA.includes(v))) return; if (x.type === "verb" && (!lL.length || !lA.length)) return; // a wrong form of the right verb stays a form mistake
      const r = window.__us.word(x.l, x.a, it.q || (it.dir === "en-es" ? it.src : "") || "", lL, lA); if (!r) return; if (x.type === "verb" && r.v !== "no" && !r.note) return; if (r.v === "no") { x.type = "usage"; x.note = r.note; } else { x.type = "syn"; if (r.note) usage.push(r.note); } });
    /* v397 (Tab S9 FE: «…pero al final lluvia» for «…llovió» was accepted as a synonym): a «synonym» of another part of speech — a noun for
       a verb — is a mistake */
    { const pos = (w) => { w = String(w || "").toLowerCase(); let p = ""; try { if (adReadings(w).length) return "verb"; } catch (e) {} try { p = (TG[w] || [])[1] || ""; } catch (e) {} /* v416: an infinitive is a verb even when the dictionary also lists it as a noun («beber», «tomar») */ if (!p) { try { if (adReadings(w).some((r) => r.t !== "inf")) p = "verb"; } catch (e) {} } return p; };
      issues.forEach((x) => { if (x.type === "syn" && x.l && x.a) { const a = pos(x.l), b = pos(x.a); if (a && b && a !== b && (a === "verb" || b === "verb")) x.type = "word"; } }); }
    /* v423 (grading audit: «pedí works too: it means the same as «pidieron»»): two forms of one verb are never synonyms */
    issues.forEach((x) => { if ((x.type === "syn" || x.type === "word") && x.l && x.a) { const rl = adReadings(String(x.l).toLowerCase()), ra = adReadings(String(x.a).toLowerCase()); const v = rl.find((r) => ra.some((q) => q.v === r.v));
        if (v) { const w = ra.find((q) => q.v === v.v); x.type = "verb"; x.v = v.v; x.got = v; x.want = w; } } });
    /* v447 («andamos en el parque» was praised as the same as «caminábamos»): another verb that fits is a synonym only in the same tense and person */
    issues.forEach((x) => { if (x.type === "syn" && x.l && x.a) { const F = (w) => adReadings(String(w).toLowerCase()).filter((r) => typeof r.pi === "number" && r.pi >= 0 && r.t !== "inf"), rl = F(x.l), ra = F(x.a); if (rl.length && ra.length && !rl.some((r) => ra.some((q) => q.t === r.t))) { x.type = "verb"; x.tn = 1; x.got = rl.find((r) => /^(pret|impf)$/.test(r.t)) || rl[0]; x.want = ra[0]; } } });
    /* v456 («están quedando / quedándoles en un hotel» counted as right for «están alojándose»): another verb is a synonym only with the same
       pronoun on the end — without it (or with another one) it is a different verb */
    { const enc = (w) => (/(?:ándo|iéndo|yéndo|[aeií]r)(me|te|se|nos|os|lo|la|los|las|le|les)$/.exec(String(w || "").toLowerCase()) || [])[1] || ""; issues.forEach((x) => { if ((x.type === "syn" || x.type === "word") && x.l && x.a && enc(x.l) !== enc(x.a)) x.type = "verb"; }); }
    /* v457 (known gap since v401: «tienes que lavarse» was right for «hay que lavarse»): with yo / tú / nosotros the pronoun on the infinitive
       is never «se» */
    if (it.dir === "en-es") { const E1 = "(?:^|[^a-záéíóúñü])", m = new RegExp(E1 + "(tengo que|tienes que|tenemos que|debo|debes|debemos|puedo|puedes|podemos|quiero|quieres|queremos|voy a|vas a|vamos a|necesito|necesitas|necesitamos) (no )?([a-záéíóúñ]+(?:ar|er|ir))se(?![a-záéíóúñü])", "i").exec(said0);
      if (m) { const c = /^(tengo|debo|puedo|quiero|voy|necesito)( |$)/i.test(m[1]) ? "me" : /mos( |$)/i.test(m[1]) ? "nos" : "te"; issues.push({ type: "verb", l: m[3] + "se", a: m[3] + c }); } }
    // synonyms the dictionary agrees on are accepted; one other word in a sentence with a single model answer is accepted if nothing else is wrong
    const real = issues.filter((x) => x.type !== "syn");
    let fx = []; try { fx = quickFixes(said) || []; } catch (e) {}
    let ok = real.length === 0, alt = issues.length > 0 && ok;
    /* v397 (Tab S9 FE: «…pero al final lluvia» for «…llovió» was praised): the one-word leniency never covers a verb — its form carries the tense */
    /* v423 (audit): never for a verb on either side, nor two forms of one word («oí» / «oyó») */
    if (!ok && it.single && real.length === 1 && real[0].type === "word" /* v453 (Tab 28 Dec 17:26: «qué piensas sobre tu nuevo» — no «trabajo» — was «All correct»): a word left out or added is never waved through */ && !fx.length && best.M.length >= 5 && !((real[0].a && adReadings(String(real[0].a).toLowerCase()).some((r) => r.t !== "inf"))) && !(real[0].l && real[0].a && (() => { const a = new Set(adReadings(String(real[0].a).toLowerCase()).map((r) => r.v)); if (adReadings(String(real[0].l).toLowerCase()).some((r) => a.has(r.v))) return true;
        const x = adAcc(String(real[0].l).toLowerCase()), y = adAcc(String(real[0].a).toLowerCase()); let k = 0; while (k < x.length && x[k] === y[k]) k++; const VE = /(o|a|e|as|es|an|en|amos|emos|imos|é|aste|iste|ó|ió|aron|ieron|aba|ía|ías|ían|ará|erá|irá|ré|rás|rá)$/; return k >= 3 && k >= Math.min(x.length, y.length) - 4 && VE.test(x) && VE.test(y); })())) { ok = true; alt = true; }
    if (ok && MA.some((x) => adPhr2(adRegW(adMaybe(adNumW(x)))) === best.ans)) { const mm = MA.find((x) => adPhr2(adRegW(adMaybe(adNumW(x)))) === best.ans); usage.push(/sol[ií]a|acostumbr/i.test(said) ? "Yes — «soler» + infinitive says the same as the imperfect for a past habit; «" + it.ans[0] + "» works too." : /sol[ií]a|acostumbr/i.test(it.ans[0]) ? "Yes — the imperfect says the same as «soler» + infinitive for a past habit; «" + it.ans[0] + "» works too." : /(^|\s)(voy|vas|va|vamos|van) a /i.test(said) ? "Yes — «ir a» + infinitive is a natural way to talk about the future; «" + it.ans[0] + "» works too." : "Yes, that means the same; «" + A0[0] + "» works too."); void mm; }
    if (ok && /\bshould\b/i.test(String(it.src || "")) && /(^|\s)(debes|debe|deben)\s/i.test(said) && !/(^|\s)(debes|debe|deben)\s/i.test(A0[0])) usage.length = 0, usage.push("Yes — «debes» works; «" + A0[0] + "» with the conditional is a little softer, more like advice.");
    if (ok && /(^|\s)(un descanso|un d[ií]a libre)(\s|[.!?]|$)/i.test(said) && /vacaciones/i.test(A0[0])) usage.length = 0, usage.push("That works; for «a holiday» Spanish usually says «unas vacaciones» («un día libre» is a day off).");
    if (ok && /\byou\b/i.test(String(it.src || "")) && (!usage.length || (usage.length === 1 && /that means the same/.test(usage[0])))) { const ad = (t) => (String(t).toLowerCase().match(/(^|[^a-záéíóúñ])(te|les|tú|usted|ustedes|tu|tus)(?![a-záéíóúñ])/) || [])[2] || ""; const a1 = ad(said), a2 = ad(A0[0]); if (a1 && a2 && a1 !== a2) usage.length = 0, usage.push("Yes — English «you» can be «tú», «usted» or «ustedes»; «" + A0[0] + "» is " + (/^(les|ustedes)$/.test(a2) ? "the plural" : /^(usted)$/.test(a2) ? "the polite form" : "the «tú» form") + "."); }
    if (ok && /\b(couldn't|could not|didn't want|did not want)\b/i.test(String(it.src || ""))) { const f = (t, re) => (re.exec(String(t).toLowerCase()) || [])[2], RP = /(^|\s)no (pud\w+|quis\w+)/i, RI = /(^|\s)no (pod[ií]a\w*|quer[ií]a\w*)/i, p = f(said, RP), i = f(said, RI), p0 = f(A0[0], RP), i0 = f(A0[0], RI); if ((p && !p0) || (i && !i0)) usage.length = 0, usage.push(/^(pud|quis)/.test(p || "") ? (/^quis/.test(p) ? "Good Spanish, with a small difference: «no " + p + "» says it was refused; «no " + (i0 || "quería") + "» is only how someone felt." : "Yes, and «no " + p + "» says it was tried and it didn't work.") : /^quer/.test(i || "") ? "Good Spanish: «no " + i + "» is how someone felt; «no " + (p0 || "quiso") + "» says it was refused." : "That's possible: «no " + i + "» describes the situation; «no " + (p0 || "pude") + "» says it was tried and it didn't work, the usual way here."); }
    if (ok && /\bhad \w+(ed|en|ne|t|de|id|ad)\b/i.test(String(it.src || "")) && /(^|\s)hab[ií]a\w* \w+[dt]o/i.test(A0[0]) && !/(^|\s)hab[ií]a\w* /i.test(said)) usage.length = 0, usage.push("Yes, the plain preterite works; «" + String(A0[0]).replace(/[.!?]+$/, "") + "» goes one step further back, like the English 'had'.");
    if (ok && /(^|\s)espero que\s/i.test(said) && /ojal/i.test(A0[0])) usage.length = 0, usage.push("Yes — «espero que» says the same as «ojalá (que)», and both take the subjunctive.");
    if (ok && MA.some((x) => adPhr2(adRegW(adMaybe(adNumW(x)))) === best.ans) && /(^|\s)(tienes que|debes)\s/i.test(said) && !/\bshould\b/i.test(String(it.src || ""))) usage.length = 0, usage.push("Yes — «tienes que» works for «you have to»; «" + A0[0] + "» says it as general advice (anyone has to).");
    if (ok && /dentro de/i.test(A0[0]) && !/dentro de/i.test(said) && /(^|\s)en\s+\S+\s+(años?|meses|semanas?|d[ií]as?|horas?|minutos?)/i.test(said)) usage.push("Yes — «en cinco años» works; «dentro de» is the most usual way to say 'in … from now'.");
    /* v416: notes for the new alternatives — always a true statement about why the learner's version works */
    if (ok && /\bwill\b|'ll\b/i.test(String(it.src || "")) && !adToks(said).some((w) => adReadings(w).some((r) => r.t === "fut")) && adToks(A0[0]).some((w) => adReadings(w).some((r) => r.t === "fut"))) usage.splice(0, usage.length, ...usage.filter((u) => !/that means the same/.test(u))), usage.push("Yes — the present works for something already planned; «" + String(A0[0]).replace(/[.!?]+$/, "") + "» uses the future, which matches 'will' exactly.");
    if (ok && /(^|\s)(lo|la)\s/i.test(said) && /(^|\s)te\s/i.test(A0[0]) && /[a-z] you\b/i.test(String(it.src || ""))) usage.splice(0, usage.length, ...usage.filter((u) => !/that means the same/.test(u))), usage.push("Yes — «" + (said.match(/(^|\s)(lo|la)\s/i) || [])[2] + "» is the polite «usted» way to say it to one person; with «tú» it's «" + String(A0[0]).replace(/[.!?]+$/, "") + "».");
    if (ok && /\b(are|is|am)\s+\w+ing\b/i.test(String(it.src || "")) && /(^|\s)(est[aá]n|est[aá]s|est[aá]|estoy|estamos)\s/i.test(A0[0]) && !/(^|\s)(est[aá]n|est[aá]s|est[aá]|estoy|estamos)\s/i.test(said)) usage.splice(0, usage.length, ...usage.filter((u) => !/that means the same/.test(u))), usage.push("Yes — the simple present works too; «" + String(A0[0]).replace(/[.!?]+$/, "") + "» (estar + -ndo) stresses that it is happening right now.");
    if (ok && /qu[eé] tiene/i.test(said) && /le pasa a/i.test(A0[0])) usage.splice(0, usage.length, "Yes — «¿Qué tiene…?» is a natural way to ask what's wrong with someone; «¿Qué le pasa a…?» says the same.");
    if (ok && /por qu[eé] camino/i.test(said) && /por d[oó]nde/i.test(A0[0])) usage.splice(0, usage.length, "Yes — «por qué camino» works; «por dónde» is the short, everyday way to ask which way.");
    if (ok && /en el centro/i.test(said) && /del centro/i.test(A0[0])) usage.splice(0, usage.length, ...usage.filter((u) => !/that means the same/.test(u))), usage.push("Yes — «en el centro» works; «un hotel del centro» says the same, 'a downtown hotel'.");
    if (ok && PA.some((x) => adRegW(adMaybe(adNumW(x))) === best.ans)) usage.push("In Latin America the preterite is the usual way to say this; in Spain you'd hear the perfect, «" + it.ans[0] + "».");
    return { ok, alt, issues: real, accents, best, fx, usage, synOk: issues.filter((x) => x.type === "syn").map((x) => [adAcc(String(x.l || "").toLowerCase()), adAcc(String(x.a || "").toLowerCase())]) }; /* v416: swaps the usage knowledge accepted, so the breakdown never calls them wrong */
  }
  const adPers = (pi) => (typeof pi === "number" ? ["yo", "tú", "él/ella/usted", "nosotros", "vosotros", "ellos/ustedes"][pi] : { tu: "tú", ud: "usted", uds: "ustedes", vosotros: "vosotros", nos: "nosotros", vos: "vos" }[pi] || pi);
  function adWhy(x, level) { // level 1: what and where; 2: + a clue
    const q = (w) => "«" + w + "»";
    if (x.type === "verb") {
      const want = AD_TN[x.want.t] || x.want.t, wp = x.want.pi != null && x.want.pi !== -1 ? " (" + adPers(x.want.pi) + ")" : "";
      const s1 = x.got ? q(x.l) + " is the " + (AD_TN[x.got.t] || x.got.t) + (x.got.pi !== -1 ? " (" + adPers(x.got.pi) + ")" : "") + " of " + q(x.v) + ". Here the sentence needs the " + want + wp + "." : q(x.l) + " isn't the right form of " + q(x.v) + ": the sentence needs the " + want + wp + ".";
      return s1 + (level >= 2 ? " 💡 Clue: it starts with " + q(x.a.slice(0, Math.min(x.a.length - 1, Math.max(3, Math.ceil(x.a.length / 2))))) + "…" : "");
    }
    if (x.type === "usage") return x.note;
    if (x.type === "serestar") return "Check " + q(x.l) + ": ser or estar? " + (level >= 2 ? "💡 Clue: this one needs " + q(x.want) + (x.want === "estar" ? " (states, location, results)." : " (identity, origin, time, characteristics).") : "");
    if (x.type === "agree") return "Check the ending of " + q(x.l) + ": it must agree in gender and number with the word it goes with." + (level >= 2 ? " 💡 Clue: " + q(x.a.slice(0, -1) + "_") + "." : "");
    if (x.type === "article") return "Check the article " + q(x.l) + "." + (level >= 2 ? " 💡 Clue: look at the gender and number of the noun after it (or whether it needs one at all)." : "");
    if (x.type === "porpara") return "Por or para? Check " + q(x.l) + "." + (level >= 2 ? " 💡 Clue: para = purpose, destination, deadline; por = cause, through, exchange, duration." : "");
    if (x.type === "prep") return "Check the preposition " + q(x.l) + "." + (level >= 2 ? " 💡 Clue: the right one starts with " + q(x.a.charAt(0)) + "." : "");
    if (x.type === "pron") return "Check the pronoun " + q(x.l) + "." + (level >= 2 ? " 💡 Clue: direct object lo/la/los/las, indirect le/les; se when le meets lo." : "");
    if (x.type === "missing") return "A word is missing " + (x.after ? "after " + q(x.after) : x.before ? "before " + q(x.before) : "at the start") + "." + (level >= 2 ? " 💡 Clue: it starts with " + q(x.a.charAt(0)) + " (" + x.a.length + " letters)." : "");
    if (x.type === "extra") return q(x.l) + " shouldn't be there." + (level >= 2 && AD_SUBJ.has(adAcc(x.l)) ? " (Spanish usually leaves out the subject pronoun.)" : "");
    if (x.type === "sino") return "After «no», when the second part replaces the first, 'but' is «sino», not «pero» («pero» only adds something).";
    if (x.type === "suporder") return "«" + x.l + "»: in Spanish the noun comes first, then «más» and the adjective — «" + x.a + "».";
    if (x.type === "order") return "All the right words, but the order needs changing." + (level >= 2 ? " 💡 Clue: in Spanish, adjectives usually follow the noun and object pronouns go before the conjugated verb." : "");
    return q(x.l) + " doesn't fit here." + (level >= 2 ? " 💡 Clue: the word we need starts with " + q(x.a.charAt(0)) + "." : "");
  }
  function adMainKey(it, chk) {
    const x = (chk && chk.issues || [])[0];
    if (x && x.type === "verb" && x.want && x.want.t && !/^(part|ger|inf)$/.test(x.want.t)) return "v:" + (it.tags.includes("v:perf") && x.want.t === "pres" ? "perf" : x.want.t);
    if (x && x.type === "serestar") return "g:serestar"; if (x && x.type === "porpara") return "g:porpara"; if (x && x.type === "pron" && it.tags.includes("g:pron")) return "g:pron";
    const pref = ["g:si", "v:subjRa", "v:plusc", "v:subj", "v:cond", "v:perf", "v:imp", "v:impf", "v:pret", "v:fut", "r:formal"];
    for (const p of pref) if (it.tags.includes(p)) return p;
    return it.topic || it.tags.find((t) => /^v:/.test(t)) || "d:" + it.dir;
  }

  /* ---------- checking an English answer ---------- */
  const AD_ENSYN = [["film", "movie"], ["shop", "store"], ["holiday", "holidays", "vacation"], ["flat", "apartment"], ["mum", "mom", "mother"], ["dad", "father"], ["big", "large"], ["small", "little"], ["begin", "start"], ["finish", "end"], ["trousers", "pants"], ["autumn", "fall"], ["rubbish", "garbage", "trash"], ["biscuit", "cookie"], ["phone", "telephone"], ["kid", "child"], ["kids", "children"], ["fast", "quick"], ["glad", "happy"], ["centre", "center"], ["neighbour", "neighbor"], ["neighbours", "neighbors"], ["colour", "color"], ["favourite", "favorite"], ["travelled", "traveled"], ["theatre", "theater"], ["present", "gift"], ["town", "city"], ["job", "work"], ["near", "close"], ["pretty", "beautiful", "lovely", "nice"], ["buy", "purchase"], ["boss", "manager"], ["bill", "check"], ["dinner", "supper"], ["tired", "exhausted"], ["very", "really"], ["lots", "lot", "much", "many"], ["like", "enjoy"], ["go", "head"], ["want", "would like"]];
  const AD_SYNMAP = {}; AD_ENSYN.forEach((g) => g.forEach((w) => (AD_SYNMAP[w] = g[0])));
  const AD_IRR = { went: "go", gone: "go", ate: "eat", eaten: "eat", drank: "drink", drunk: "drink", wrote: "write", written: "write", bought: "buy", had: "have", has: "have", did: "do", done: "do", does: "do", saw: "see", seen: "see", slept: "sleep", told: "tell", brought: "bring", spoke: "speak", spoken: "speak", came: "come", met: "meet", chose: "choose", chosen: "choose", was: "be", were: "be", been: "be", is: "be", are: "be", am: "be", got: "get", gotten: "get", made: "make", took: "take", taken: "take", gave: "give", given: "give", left: "leave", felt: "feel", thought: "think", knew: "know", known: "know", found: "find", said: "say", put: "put", ran: "run", sat: "sit", stood: "stand", lost: "lose", paid: "pay", sent: "send", spent: "spend", began: "begin", begun: "begin", children: "child", men: "man", women: "woman", people: "person" };
  const AD_ENSTOP = new Set("a an the to of in on at for with and or but my your his her our their its this that these those it there be do will would have shall should can could may might must i you he she we they me him us them very so just also not no really".split(" "));
  function adEnNorm(s) {
    let t = " " + String(s || "").toLowerCase().replace(/[’‘`]/g, "'") + " ";
    t = t.replace(/\bwon't\b/g, "will not").replace(/\bcan't\b/g, "can not").replace(/\bcannot\b/g, "can not").replace(/\bshan't\b/g, "shall not").replace(/n't\b/g, " not").replace(/'m\b/g, " am").replace(/'re\b/g, " are").replace(/'ve\b/g, " have").replace(/'ll\b/g, " will").replace(/'d\b/g, " would").replace(/\b(it|he|she|that|what|there|who|where|here)'s\b/g, "$1 is").replace(/'s\b/g, "");
    return t.replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  }
  function adEnStem(w) { if (AD_IRR[w]) return AD_IRR[w]; if (AD_SYNMAP[w]) return AD_SYNMAP[w]; let s = w.replace(/(ies)$/, "y").replace(/(ied)$/, "y").replace(/([^aeiou])\1(ed|ing)$/, "$1").replace(/(ing|ed|es|s)$/, ""); if (s.length < 3) s = w; return AD_SYNMAP[s] || s; }
  function adEnTense(tk) { const t = " " + tk.join(" ") + " ";
    if (/ (will|shall) | going to /.test(t)) return "future"; if (/ would /.test(t)) return "conditional"; if (/ (have|has) (not )?(\w+ed|been|\w+en|done|gone|had|made|bought|brought|told|met|read|put|set|slept|come|left|found|said|sent|spent|lost|paid|sat|stood|thought|felt|known|taken|given|chosen|written|eaten|drunk|seen) /.test(t)) return "present perfect";
    if (/ had /.test(t) && / had (not )?(\w+ed|been|\w+en|done|gone|had|made|bought|told|met|read|put|set|slept|come|left|found|said) /.test(t)) return "past perfect";
    if (/ used to | (was|were|did) /.test(t) || tk.some((w) => (AD_IRR[w] && !/^(is|are|am|has|does|have|do|children|men|women|people|put|read|set)$/.test(w)) || (/ed$/.test(w) && w.length > 4 && !/^(need|feed|seed|speed|bleed|breed|bed|red|shed|wed|weed|indeed)$/.test(w)))) return "past";
    return "present"; }
  // v330 (S24 14:24: «I start work at 8:00 and finish at 5:00» marked «part of the meaning is missing»): the phone writes English
  // numbers and times as digits; compare them as words on both sides (8:00 → eight, 5:30 → five thirty, 9 → nine)
  const AD_EN1 = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "), AD_EN10 = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  const adEnN = (n) => (n < 20 ? AD_EN1[n] : AD_EN10[Math.floor(n / 10)] + (n % 10 ? " " + AD_EN1[n % 10] : ""));
  const adEnNum = (x) => String(x).replace(/\b(\d{1,2}):(\d{2})\b/g, (m, h, mm) => adEnN(+h % 24 > 12 && +h % 24 !== 0 ? +h % 12 : +h) + (+mm ? " " + (+mm < 10 ? "oh " + adEnN(+mm) : adEnN(+mm)) : "")).replace(/\b(\d{1,2})\b(?!:)/g, (m, d) => adEnN(+d));
  function adCheckEn(said, it) {
    said = adEnNum(said); it = Object.assign({}, it, { ans: it.ans.map(adEnNum) });
    const L = adEnNorm(said); let best = null;
    it.ans.forEach((ans) => { const M = adEnNorm(ans), mc = M.filter((w) => !AD_ENSTOP.has(w)).map(adEnStem), lc = new Set(L.filter((w) => !AD_ENSTOP.has(w)).map(adEnStem));
      const hit = mc.filter((w) => lc.has(w)), rec = mc.length ? hit.length / mc.length : 1, prec = lc.size ? hit.length / lc.size : 0;
      const isNeg = (x) => x.some((w) => /^(not|never|no|nothing|nobody|none|nowhere|neither|nor)$/.test(w)), tM = adEnTense(M), tL = adEnTense(L), neg = isNeg(M), negL = isNeg(L);
      const r = { ans, M, mc, miss: [...new Set(mc.filter((w) => !lc.has(w)))], rec, prec, tM, tL, negBad: neg !== negL, score: rec + prec * 0.3 - (tM !== tL ? 0.3 : 0) - (neg !== negL ? 0.3 : 0) };
      if (!best || r.score > best.score) best = r; });
    const issues = [];
    const tenseOk = best.tM === best.tL || (best.tM === "past" && best.tL === "past perfect") || (/present/.test(best.tM) && /present/.test(best.tL) && it.dir === "es-en" && !it.tags.includes("v:perf"));
    if (!tenseOk) issues.push({ type: "entense", got: best.tL, want: best.tM });
    if (best.negBad) issues.push({ type: "enneg", want: best.M.some((w) => /^(not|never|no|nothing|nobody|none|nowhere|neither|nor)$/.test(w)) });
    if (best.rec < 0.75) issues.push({ type: "enmiss", miss: best.miss });
    // v330: numbers must match exactly (one wrong number passed the 75 % meaning check: «at 9:00» for «a las ocho»)
    { const NW = new Set(AD_EN1.concat(AD_EN10.filter(Boolean), ["hundred", "thousand", "half", "quarter"])), nums = (t) => t.filter((w) => NW.has(w)).sort().join(" ");
      if (nums(best.M) !== nums(L)) issues.push({ type: "ennum", want: best.M.filter((w) => NW.has(w)) }); }
    if (best.prec < 0.45 && L.length > 2) issues.push({ type: "enextra" });
    return { ok: !issues.length, alt: false, issues, best, accents: [], fx: [] };
  }
  function adWhyEn(x, it, level) {
    if (x.type === "entense") { const v = adSpanishVerb(it.src, x.want); return "Check the tense: " + (v ? "«" + v + "» is " + (x.want === "past" ? "in the past" : "the " + x.want) : "the Spanish is " + (x.want === "past" ? "in the past" : "in the " + x.want)) + ", but your English is " + (x.got === "past" ? "in the past" : "in the " + x.got) + "." + (level >= 2 ? " 💡 Clue: " + ({ past: "past simple (-ed / went) or «used to» for habits", future: "will + verb (or going to)", conditional: "would + verb", "present perfect": "have/has + participle", "past perfect": "had + participle", present: "present simple" }[x.want] || x.want) + "." : ""); }
    if (x.type === "enneg") return x.want ? "The Spanish sentence is negative (no…)." : "The Spanish sentence isn't negative.";
    if (x.type === "enmiss") { const pts = adSpanishFor(it.src, x.miss); return "Part of the meaning is missing" + (pts.length ? ": think about " + pts.map((w) => "«" + w + "»").join(", ") : "") + "." + (level >= 2 && x.miss.length ? " 💡 Clue: " + x.miss.slice(0, 3).map((w) => w.charAt(0) + "…").join(", ") + "." : ""); }
    if (x.type === "ennum") { const n = (it.src.match(/\b(cero|una?|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieci\w+|veinti?\w*|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien|media|cuarto|\d+)\b/gi) || []); return "Check the numbers" + (n.length ? ": the Spanish says " + n.map((w) => "«" + w + "»").join(", ") : "") + "."; }
    if (x.type === "enextra") return "Your sentence says more than the Spanish does: keep only what's there.";
    return "";
  }
  function adSpanishVerb(es, tense) { const want = { past: ["pret", "impf"], future: ["fut"], conditional: ["cond"], "present perfect": ["part"], "past perfect": ["part"], present: ["pres"] }[tense] || [];
    for (const w of adToks(es)) { const rd = adReadings(w); if (rd.some((r) => want.includes(r.t))) return w; } return ""; }
  function adSpanishFor(es, missEn) { const out = []; adToks(es).forEach((w) => { const g = adGloss(w); if (g && missEn.some((m) => [...g].some((x) => adEnStem(x) === m))) out.push(w); }); return out.slice(0, 3); }

  /* ---------- choosing the next item ---------- */
  function adWeak(st, k) { const s = st.sk[k]; if (!s) return 0.5; return (s.miss + 0.5) / (s.n + 1); }
  function adPickTr(lv) {
    if (PR && PR.pat) { const f = frPick(lv); if (f) return f; }
    const st = adSt("tr", lv), B = adBank(lv), recent = new Set((PR && PR.recent) || []);
    const maxLen = Math.round(7 + st.diff * 13), nL = (LXS[lv] || []).length || 1, maxUi = Math.max(1, Math.ceil((0.4 + st.diff * 0.6) * nL));
    const fits = (it) => !recent.has(it.id) && !(it.ck && ((PR && PR.recentCk) || []).includes(it.ck)) && (it.len <= maxLen || st.diff > 0.85) && it.ui < maxUi + 1;
    // v329: «the same translations over and over» — a focus topic often has only a handful of sentences, and every set (today's 10,
    // «Another 10», a bonus session) started with an empty memory. Now: sentences asked in the last 20 h are kept back across sets
    // and days, the least recently seen come first, and when the topic runs dry generated sentences / other topics fill in.
    // v355: seen = this sentence either way round; a sentence you got right rests 4 days, a missed one comes back after 20 h;
    // a set takes at most half its questions from the focus topic (29 sentences, ~17 different ones, filled whole sets day after day)
    const SN = S.adSeen || {}, OK = S.adOk || {}, sv = (k) => { const v = SN[k]; return typeof v === "number" ? (v > 1 ? v : 1) : 0; };
    const seenAt = (it) => Math.max(sv(it.id), it.ck ? sv(it.ck) : 0), now = Date.now(), fresh = (it) => now - seenAt(it) > (OK[it.ck || it.id] ? 96 : 20) * 3600e3;
    const rck = new Set((PR && PR.recentCk) || []), notRecent = (it) => !recent.has(it.id) && !(it.ck && rck.has(it.ck));
    const fCap = PR && PR.limit && (PR.fc || 0) >= Math.min(Math.ceil(PR.limit / 2), Math.ceil((PR.k || 1) / 2)); /* every other question */
    if (st.focus && !fCap) {
      const f = st.focus, cand0 = B.filter((it) => it.tags.includes(f) && notRecent(it)), cand = cand0.filter(fresh);
      const genOK = /^v:|^g:si$|^r:formal$/.test(f) && (AD_GT[lv] || []).concat(["pres"]).includes(f.split(":")[1] === "formal" ? "imp" : f.split(":")[1]);
      if (genOK && (!cand.length || Math.random() < 0.5)) { const g = adGen(lv, f === "r:formal" ? (Math.random() < 0.5 ? "imp" : "pres") : f.split(":")[1]); if (f === "r:formal" && !g.tags.includes("r:formal")) return adGenFormal(lv); return g; }
      if (cand.length) return adNear(cand.sort((a, b) => seenAt(a) - seenAt(b)).slice(0, Math.max(4, Math.ceil(cand.length / 2))), maxLen);
      if (genOK) return adGen(lv, f.split(":")[1]);
      // the topic is used up for today: one in five still from it (the longest ago), the rest from the whole bank below
      if (cand0.length && Math.random() < 0.2) return cand0.sort((a, b) => seenAt(a) - seenAt(b))[0];
    }
    // no focus: weak skills weigh more, unseen items a little more, generated sentences now and then; directions stay balanced
    if (Math.random() < 0.25) return adGen(lv, null);
    const dirW = { "en-es": 1 + adWeak(st, "d:en-es"), "es-en": 1 + adWeak(st, "d:es-en") };
    const pool = B.filter(fits); if (!pool.length) return adGen(lv, null);
    const w = pool.map((it) => dirW[it.dir] * (1 + it.tags.reduce((m, k) => Math.max(m, st.mastered[k] ? 0 : adWeak(st, k)), 0) * 2) * (!seenAt(it) ? 1.2 : fresh(it) ? 0.6 : 0.03));
    let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < pool.length; i++) { r -= w[i]; if (r <= 0) return pool[i]; } return pool[0];
  }
  function adGenFormal(lv) { for (let i = 0; i < 8; i++) { const g = adGen(lv, Math.random() < 0.5 ? "imp" : null); if (g.tags.includes("r:formal")) return g; } return adGen(lv, "imp"); }
  function adNear(cand, maxLen) { const ok = cand.filter((c) => c.len <= maxLen + 3); const p = ok.length ? ok : cand; return p[Math.floor(Math.random() * p.length)]; }

  /* ---------- conjugation: verbs grouped by how they behave, so similar ones follow a mistake ---------- */
  const AD_GRP = { "reg-ar": "regular -ar", "reg-er": "regular -er", "reg-ir": "regular -ir", go: "yo form in -go (tengo, salgo, hago)", "e>ie": "stem change e → ie (quiero, empiezo)", "o>ue": "stem change o → ue (puedo, duermo)", "e>i": "stem change e → i (pido, sigo)", uv: "-uve preterites (tuve, estuve, anduve)", u: "u-stem preterites (pude, puse, supe)", i: "i-stem preterites (hice, quise, vine)", j: "j-stem preterites (dije, traje, conduje)", y: "y in the 3rd person (leyó, cayó)", "3p": "stem change in the 3rd person (pidió, durmió)", stem: "irregular future/conditional stem (tendr-, har-, saldr-)", irr: "irregular" };
  const AD_REGEND = { ar: { pres: ["o", "as", "a", "amos", "áis", "an"], pret: ["é", "aste", "ó", "amos", "asteis", "aron"], impf: ["aba", "abas", "aba", "ábamos", "abais", "aban"], subj: ["e", "es", "e", "emos", "éis", "en"], subjRa: ["ara", "aras", "ara", "áramos", "arais", "aran"] },
    er: { pres: ["o", "es", "e", "emos", "éis", "en"], pret: ["í", "iste", "ió", "imos", "isteis", "ieron"], impf: ["ía", "ías", "ía", "íamos", "íais", "ían"], subj: ["a", "as", "a", "amos", "áis", "an"], subjRa: ["iera", "ieras", "iera", "iéramos", "ierais", "ieran"] },
    ir: { pres: ["o", "es", "e", "imos", "ís", "en"], pret: ["í", "iste", "ió", "imos", "isteis", "ieron"], impf: ["ía", "ías", "ía", "íamos", "íais", "ían"], subj: ["a", "as", "a", "amos", "áis", "an"], subjRa: ["iera", "ieras", "iera", "iéramos", "ierais", "ieran"] } };
  const adGrpCache = {};
  function adGroup(v, t) {
    const k = v + "|" + t; if (adGrpCache[k]) return adGrpCache[k];
    const R = adConj(v), end = v.slice(-2).replace("í", "i"), st = v.slice(0, -2); let g = "reg-" + end;
    const reg = (tt, pi) => (tt === "fut" ? v + ["é", "ás", "á", "emos", "éis", "án"][pi] : tt === "cond" ? v + ["ía", "ías", "ía", "íamos", "íais", "ían"][pi] : AD_REGEND[end] && AD_REGEND[end][tt] ? st + AD_REGEND[end][tt][pi] : null);
    const differs = (tt) => (R[tt] || []).some((f, pi) => reg(tt, pi) && adAcc(f) !== adAcc(reg(tt, pi)));
    const subjLike = t === "subj" || t === "subjRa";
    const tt = t === "subjRa" ? "pret" : t === "subj" ? "pres" : t;
    if (t === "fut" || t === "cond") g = differs(t) ? "stem" : g;
    else if (t === "impf") g = differs("impf") ? "irr" : g;
    else if (differs(t) || (subjLike && differs(tt))) {
      if (tt === "pres") { const y = R.pres[0], t3 = R.pres[2]; g = /go$/.test(y) && !/go$/.test(reg("pres", 0)) ? "go" : /ie/.test(adAcc(t3)) && !/ie/.test(adAcc(reg("pres", 2))) ? "e>ie" : /ue/.test(adAcc(t3)) && !/ue/.test(adAcc(reg("pres", 2))) ? "o>ue" : adAcc(t3).replace(/i/g, "e") === adAcc(reg("pres", 2)) ? "e>i" : "irr"; }
      else if (tt === "pret") { const y = adAcc(R.pret[0]), t3 = adAcc(R.pret[2]); g = /uve$/.test(y) ? "uv" : /je$/.test(y) ? "j" : /u[^aeiou]e$/.test(y) ? "u" : /i[^aeiou]e$/.test(y) ? "i" : /yo$/.test(t3) ? "y" : adAcc(reg("pret", 2)) !== t3 ? "3p" : "irr"; }
      else g = "irr";
    }
    return (adGrpCache[k] = g);
  }
  function adCjPool(lv) { const n = { a1: 40, a2: 120, b1: 300, b2: 600, c1: 1000, c2: 1500 }[lv] || 300; return VI ? VI.slice(0, n).filter((r) => r[2] !== "X" && !/se$/.test(r[0])).map((r) => r[0]) : ["ser", "tener", "hablar", "comer", "vivir", "ir", "hacer"]; }
  function adCjPersons() { return S.region === "es" ? [["yo", 0], ["tú", 1], ["él", 2], ["ella", 2], ["usted", 2], ["nosotros", 3], ["vosotros", 4], ["ellos", 5], ["ustedes", 5]] : [["yo", 0], ["tú", 1], ["él", 2], ["ella", 2], ["usted", 2], ["nosotros", 3], ["ellos", 5], ["ustedes", 5]]; }
  function adPickCj(lv) {
    const st = adSt("cj", lv), ts = TENSES_BY[lv] || TENSES_BY.a2, pool = adCjPool(lv), P = adCjPersons(), recent = new Set((PR && PR.recent) || []);
    const mk = (v, t) => { const p = adPick1(P), R = adConj(v), g = adGroup(v, t); return { v, t, p: p[0], pi: p[1], ans: R[t][p[1]], grp: g, tags: ["c:" + t + ":" + g, "v:" + t, "c:" + t], id: "cj-" + v + "-" + t + "-" + p[0] }; };
    /* v457 (tools/LEARNING_RESEARCH.md): tenses are mixed in practice, so the learner has to decide which ending each one takes — a focus gave
       the same tense every time. The focus tense still comes up most; never three of one tense in a row when the level has more than one. */
    const had = (PR && PR.cjT) || [], twice = had.length > 1 && had[had.length - 1] === had[had.length - 2] ? had[had.length - 1] : "", more = ts.length > 1;
    const keep = (it) => { if (PR) PR.cjT = had.concat(it.t).slice(-6); return it; };
    const fT = st.focus && /^c:/.test(st.focus) ? st.focus.split(":")[1] : "";
    if (fT && more && had.length && (twice === fT || (had[had.length - 1] === fT && Math.random() < 0.4))) {
      const pal = { pret: "impf", impf: "pret", fut: "cond", cond: "fut", subj: "pres", pres: "pret" }[fT], oth = ts.filter((x) => x !== fT), t = oth.includes(pal) && Math.random() < 0.6 ? pal : adPick1(oth), V = pool.filter((v) => !recent.has("v-" + v)).slice(0, 80);
      if (V.length) return keep(mk(adPick1(V), t));
    }
    if (fT) {
      const [, t, g] = st.focus.split(":");
      const same = pool.filter((v) => !recent.has("v-" + v) && (!g || adGroup(v, t) === g)).slice(0, 400);
      if (same.length) return keep(mk(adPick1(same.slice(0, 60)), t));
    }
    // weakest tense and group of the level, mostly common verbs, harder groups as accuracy grows
    const cand = []; for (let i = 0; i < 24; i++) { const v = pool[Math.floor(Math.pow(Math.random(), 1.4 - st.diff * 0.6) * pool.length)], t = adPick1(more && twice ? ts.filter((x) => x !== twice) : ts); if (!recent.has("v-" + v)) cand.push(mk(v, t)); }
    if (!cand.length) return keep(mk(adPick1(pool), adPick1(ts)));
    cand.forEach((c) => (c.w = (1 + adWeak(st, "c:" + c.t + ":" + c.grp) * 2 + adWeak(st, "c:" + c.t)) * (st.mastered["c:" + c.t + ":" + c.grp] ? 0.4 : 1)));
    let r = Math.random() * cand.reduce((a, c) => a + c.w, 0); for (const c of cand) { r -= c.w; if (r <= 0) return keep(c); } return keep(cand[0]);
  }

  /* ---------- the drill ---------- */
  async function adStart(kind, opts) {
    try { await loadIndex(); } catch (e) {}
    const lv = PRL || curLvl(), st = adSt(kind, lv);
    tCur = null; PR = { kind, lv, recent: [], done: 0, first: 0, fb: null, autoMic: true, hist: adHistLoad(kind, lv), view: null, att: [], pat: (opts && opts.pat) || null,
      limit: (opts && opts.limit) || 0, hoy: (opts && opts.hoy) || null, k: 0 }; // v303: a set of `limit` questions (today's session: 10), then a summary
    if (PR.limit) PR.hist = []; // a set starts clean
    ensureSession(PR.pat ? "Survival Kit" : kind === "tr" ? "Sentence translation" : "Conjugation drill", (PR.pat ? "Survival Kit · " : kind === "tr" ? "Sentence translation · " : "Conjugation · ") + lv.toUpperCase()); tView = "practice";

    adNext(true);
  }
  // the session's earlier questions stay on screen (scroll up, or ‹ Back): kept for an hour, or until the session ends
  const AD_HKEY = "ruta-adhist", AD_HOUR = 3600000;
  function adHistLoad(kind, lv) { try { const j = JSON.parse(localStorage.getItem(AD_HKEY) || "null"); if (!j || j.kind !== kind || j.lv !== lv) return []; return (j.items || []).filter((x) => Date.now() - x.t < AD_HOUR); } catch (e) { return []; } }
  function adHistSave() { try { if (!PR || !PR.hist) return; PR.hist = PR.hist.filter((x) => Date.now() - x.t < AD_HOUR).slice(-60); window.lsSet(AD_HKEY, JSON.stringify({ kind: PR.kind, lv: PR.lv, items: PR.hist })); } catch (e) {} }
  function adHistEnd() { try { localStorage.removeItem(AD_HKEY); } catch (e) {} }
  function adHistPush() {
    if (!PR || !PR.it || !(PR.att.length || PR.over)) return; const it = PR.it, fb = PR.fb || {};
    PR.hist.push({ t: Date.now(), kind: PR.kind, dir: PR.kind === "cj" ? "cj" : it.dir, prompt: adPrompt(it), att: PR.att.slice(), ok: !!(PR.over && fb.ok), skipped: !PR.over, model: PR.kind === "cj" ? it.ans : it.ans[0], diff: fb.diff || "", notes: (fb.notes || []).slice(0, 4) });
    adHistSave();
  }
  function adNext(first) {
    if (!PR) return; const lv = PR.lv;
    if (PR.limit && !first && PR.k >= PR.limit) { adHistPush(); PR.fin = true; PR.view = null; PR.ask = null; try { stopListening(); } catch (e) {} window.__sttOver = null; if (PR.hoy && window.__hoyDone) { const st = adSt(PR.kind, PR.lv), bad = PR.hist.filter((x) => !x.ok), good = PR.hist.filter((x) => x.ok);
      const wk = st.focus && adLabel(st.focus) ? adLabel(st.focus) : bad.length ? "«" + bad[0].prompt + "» → " + bad[0].model : "";
      window.__hoyProg && window.__hoyProg(null); window.__hoyDone(PR.hoy, { ok: PR.first, n: PR.limit, weak: wk, best: good.length >= 3 && !bad.length ? "every question" : "" }); } tRender(); try { speakMixed([["¡Terminamos la serie!", true], [PR.first + " of " + PR.limit + " right first time.", false]], () => {}); } catch (e) {} return; }
    PR.k = (PR.k || 0) + 1;
    if (!first) adHistPush(); PR.att = []; PR.view = null; PR.um = null;
    PR.it = PR.kind === "tr" ? adPickTr(lv) : adPickCj(lv); PR.tries = 0; PR.fb = null; PR.over = false; PR.ask = null; if (!first) PR.note = PR.note2 || ""; PR.note2 = "";
    PR.recent.push(PR.it.id); if (PR.it.ck) (PR.recentCk = PR.recentCk || []).push(PR.it.ck);
    if (PR.kind === "tr" && PR.limit) { const fo = adSt("tr", lv).focus; if (fo && (PR.it.tags || []).includes(fo)) PR.fc = (PR.fc || 0) + 1; }
    if (PR.kind === "cj") PR.recent.push("v-" + PR.it.v); if (PR.recent.length > 40) PR.recent.splice(0, PR.recent.length - 40);
    tRender(); adAsk();
  }
  // English answers: the phone's recogniser listens for English first, Spanish as a fallback where it can do both (some phones have no offline English)
  function adEnLang() { try { if (window.AndroidSTT && window.AndroidSTT.multiLang) return "en-US|" + (TS.sttLang || (regLang())); } catch (e) {} return "en-US"; }
  function adPrompt(it) { return PR.kind === "cj" ? it.v + " · " + it.p + " · " + AD_TN_ES[it.t] : it.src; }
  function adAsk() {
    if (!PR || !PR.it) return; const it = PR.it; window.__sttOver = PR.kind === "tr" && it.dir === "es-en" ? adEnLang() : null;
    const go = () => { if (PR && PR.autoMic && CAN_MIC && !PR.over && !PR.ask) listen(prAnswer); };
    /* v455: the question lights up in its card while Profe reads it */
    psSay([{ id: "q", q: 1, t: PR.kind === "cj" ? it.v + ". " + it.p + ". " + AD_TN_ES[it.t] + "." : it.src, es: PR.kind === "cj" || it.dir !== "en-es" }], go);
  }
  const AD_YES = /^(s[ií]|yes|yeah|yep|sure|ok(ay)?|vale|claro|venga|dale|of course|por supuesto|let'?s go|why not)(?![\p{L}])/iu, AD_NO = /^(no|nope|not yet|todav[ií]a no|mejor no|keep going|sigamos|same|more)(?![\p{L}])/iu;
  const AD_NEW = /^(something new|try something new|algo nuevo|otra cosa|change|cambia|switch|new topic)(?![\p{L}])/iu, AD_SHOW = /^(show( me)?( the)? answer|i don'?t know|no s[eé]|dime( la respuesta)?|reveal|give up|me rindo)(?![\p{L}])/iu, AD_SKIP = /^(skip|next|siguiente|pasa|salta|otra)(?![\p{L}])/iu;
  function adAnswer(said) {
    if (PR && PR.fin) return; // v303: the set is over
    window.__sttOver = null; if (!PR || !PR.it) return; const s = String(said || "").trim(); if (!s) return;
    if (PR.ask) { if (AD_YES.test(s) || AD_NEW.test(s)) return adNew(true); if (AD_NO.test(s)) return adNew(false); }
    if (AD_NEW.test(s)) return adNew(true);
    if (/^(end( the)? (session|practice)|stop( the)? (practice|session)|that'?s all|i'?m done|terminar|termina( la sesi[oó]n)?|basta)$/i.test(s)) return adEnd();
    if (/^(back|go back|previous( question)?|atr[aá]s|anterior)$/i.test(s)) return adBack();
    if (PR.over) { if (AD_SKIP.test(s) || AD_YES.test(s)) return adNext(); }
    else if (AD_SHOW.test(s)) return adFinish(false, null, true);
    else if (AD_SKIP.test(s) && s.split(" ").length <= 2) return adSkip();
    if (PR.over) return;
    logMsg("u", s);
    try { const um = tCur.msgs[tCur.msgs.length - 1]; PR.um = um; um.own = 1; if (PR.kind === "cj" || PR.it.dir === "en-es") checkMsg(um); } catch (e) {}
    const it = PR.it; let chk;
    if (PR.kind === "cj") { const ok = (" " + nrm(s) + " ").includes(" " + nrm(it.ans) + " ") || nrm(s) === nrm(it.ans) || (" " + sounds(s) + " ").includes(" " + sounds(it.ans) + " ");
      const accent = ok && !(" " + s.toLowerCase() + " ").includes(" " + it.ans.toLowerCase() + " ") && adAcc(s.toLowerCase()).includes(adAcc(it.ans.toLowerCase()));
      chk = { ok, issues: ok ? [] : [{ type: "cj", said: s.split(/\s+/).pop() }], accents: accent ? [{ l: s.split(/\s+/).pop(), a: it.ans }] : [] }; }
    else chk = it.dir === "en-es" ? adCheckEs(s, it) : adCheckEn(s, it);
    /* v443 answer judge: a contested try, or a try that is unsure (no evidence of a mistake, not a known answer) → the AI examiner */
    if (PR.kind === "tr" && it.dir === "en-es" && ajCloud() && !PR.ajBusy) { const last = PR.att.length ? PR.att[PR.att.length - 1].said : "";
      const contest = AJ_CONTEST.test(s) && last && !chk.ok, unsure = !chk.ok && (chk.unsure === "ai" || chk.unsure === "aiq");
      if (contest || unsure) { const try0 = contest ? last : s, fb0 = PR.fb; PR.ajBusy = 1; PR.fb = Object.assign({}, fb0 || {}, { ok: false, said: try0, lines: ["🔎 Checking your version…"], look: 1 }); tRender();
        ajJudge(it, try0, 15000).then((v) => { PR.ajBusy = 0; if (!PR || PR.it !== it || PR.over) return;
          if (v && v.ok) { const c2 = adCheckEs(try0, it); c2.ok = true; c2.alt = true; c2.usage = ["You're right — that works too." + (v.why ? " " + v.why : "")]; PR.tries++; return adFinish(true, c2); }
          if (contest) { PR.fb = Object.assign({}, fb0 || {}, { lines: [v ? "I checked it: " + (v.why || "it doesn't quite say the same thing.") : "I couldn't check it right now."].concat((fb0 && fb0.lines) || []) }); tRender(); return; }
          if (v) chk.judged = { why: v.why }; adAnswer2(s, it, chk); }); return; } }
    adAnswer2(s, it, chk);
  }
  function adAnswer2(s, it, chk) {
    // the answer policy: accents count in typed Spanish (one hint, one retry); spoken answers are never judged on accents
    if (chk.ok && chk.accents && chk.accents.length && (PR.kind === "cj" || it.dir === "en-es")) {
      if (!window.__prTyped) chk.accents = [];
      else if (!PR.accHint) { PR.accHint = 1; PR.tries++; const low = /^a/.test(PR.lv || "a1"), ws = chk.accents.map((x) => "«" + x.l + "»");
        const line = "💡 " + (low ? "Check the accents on " + ws.join(" and ") + "." : chk.accents.length + (chk.accents.length > 1 ? " words need" : " word needs") + " an accent or ñ.") + " The DELE counts accents as spelling.";
        PR.fb = { ok: false, said: s, lines: [line], left: AD_TRIES - PR.tries, chk }; PR.att.push({ said: s, lines: [line] }); logMsg("a", "**¡Casi!** " + line); psSay([{ id: "v", t: "¡Casi!" }, { id: "t", t: "Revisa los acentos.", with: ["x"] }], () => {}); PR.fb.praise = ["¡Casi!", "Almost!"]; PR.fb.lead = "Revisa los acentos."; tRender(); return; }
      else { PR.tries++; return adFinish(false, chk); } }
    PR.tries++;
    if (chk.ok) return adFinish(true, chk);
    if (PR.tries >= AD_TRIES) return adFinish(false, chk);
    // feedback: what is wrong and where; a clue from the second try on
    const lvl = PR.tries >= 2 ? 2 : 1;
    let lines = PR.kind === "cj" ? [adCjWhy(it, chk.issues[0].said, lvl)] : chk.issues.slice(0, 3).map((x) => (it.dir === "en-es" ? adWhy(x, lvl) : adWhyEn(x, it, lvl)));
    /* v443: the examiner's reason replaces guessed ones; with no examiner and no evidence of a mistake, say so honestly */
    if (chk.judged && chk.judged.why) lines = ["Not quite: " + chk.judged.why];
    else if (chk.unsure === "ai" && PR.kind === "tr") lines = ["That may work too — it's another way of saying it, and I can't check it for sure. The lesson's version: «" + String(it.ans[0]).replace(/[.!]+$/, "") + "». Say that one, or tap Next."];
    if (lvl >= 2 && it.note && PR.kind === "tr" && !lines.some((l) => /💡/.test(l))) lines.push("💡 Clue: " + it.note);
    lines = [...new Set(lines)];
    if (PR.kind === "tr" && chk.issues.length > 3 && !chk.judged && chk.unsure !== "ai") lines = ["That's quite different from the sentence: check the whole thing, word by word." + (lvl >= 2 && it.note ? " 💡 Clue: " + it.note : "")];
    // the most useful clue: the sentence itself, with gaps where yours differs
    if (PR.kind === "tr" && chk.unsure !== "ai") { const sh = adShape(it, chk, lvl); if (sh) { lines = lines.map((l) => l.replace(/\s*💡 Clue: (it|the right one|the word we need) starts with «[^»]*»(…)?( \(\d+ letters\))?\.?/g, "")); lines.push(sh); } }
    else if (PR.kind === "cj") lines.push("🧩 " + it.ans.split(" ").map((w) => adGap(w, lvl)).join(" ") + " (" + it.ans.replace(/\s/g, "").length + " letters)");
    PR.fb = { ok: false, said: s, lines, left: AD_TRIES - PR.tries, chk }; PR.att.push({ said: s, lines });
    const [pes, pen] = tpick(TEACH.retry); logMsg("a", pes + " " + lines.join(" "));
    /* v455: one card, one thing to fix (the same word-by-word teacher as the call), said and shown together */
    Object.assign(PR.fb, adTeach(it, s, chk, lines, lvl)); PR.fb.praise = PR.kind === "tr" && it.dir === "en-es" && chk.issues && chk.issues.length > 3 && !PR.fb.good && !chk.unsure ? ["Todavía no.", "Not yet."] : psRetry(pes); PR.fb.lead = PR.fb.clue && lvl >= 2 ? PS_ES.clue : PS_ES.retry; const F = PR.fb;
    psSay([{ id: "v", t: F.praise[0] }, ...psTeach(F), { id: "t", t: F.lead, with: ["c"] }], () => { if (PR && PR.autoMic && CAN_MIC && !PR.over) { window.__sttOver = PR.kind === "tr" && it.dir === "es-en" ? adEnLang() : null; listen(prAnswer); } }); tRender();
  }
  /* what to put on the card after a miss: {good, fix, clue, why[]} — one right thing, ONE thing to fix, the clue; the rest under «Why?» */
  function adTeach(it, s, chk, lines, lvl) { const clue = lines.find((l) => /^🧩/.test(l)) || "", rest = lines.filter((l) => l !== clue); let good = "", fix = rest[0] || "", why = rest.slice(1);
    if (PR.kind === "tr" && it.dir === "en-es" && !chk.judged && chk.unsure !== "ai" && !/^(💡|🔎)/.test(fix)) { try { const old = window.__explEs; window.__explEs = 0; let b; try { b = trdBreak(s, { it }, chk, lvl); } finally { window.__explEs = old; }
        if (b && b.bad && b.bad.length) { fix = b.bad[0]; why = b.bad.slice(1).concat(rest.filter((l) => /💡/.test(l))); good = (b.good || []).slice(0, 1)[0] || ""; if (good && !/[.!]$/.test(good)) good += "."; } } catch (e) {} }
    /* v460: the same teacher in Spanish when English is off */
    let goodEs = "", fixEs = ""; try { if (PR.kind === "cj") fixEs = hCj(it, s.split(/\s+/).pop()); else if (it.dir === "en-es") { if (chk.judged) fixEs = "Todavía no dice lo mismo."; else if (chk.unsure === "ai") fixEs = "Puede que también esté bien, pero no lo puedo comprobar. En la lección: «" + String(it.ans[0]).replace(/[.!]+$/, "") + "»."; else { const h = hEs(s, { it }, chk); goodEs = h.good; fixEs = h.fix; } } else fixEs = "Compara tu frase con la española, palabra por palabra."; } catch (e) {}
    return { good, fix, clue, why, goodEs, fixEs }; }
  function adGap(w, lvl) { const m = String(w).match(/^([^\p{L}]*)([\p{L}'’]+)(.*)$/u); if (!m) return w; const core = m[2], k = lvl >= 2 ? Math.max(1, Math.ceil(core.length / 2)) : 1; return m[1] + core.slice(0, k) + "_".repeat(Math.max(1, core.length - k)) + m[3]; }
  function adShape(it, chk, lvl) { // the answer with the words you have right shown, and gaps for the rest
    try {
      const b = chk && chk.best; if (!b || !b.ans) return "";
      const W = String(b.ans).split(/\s+/).filter(Boolean); let bad = new Set();
      if (it.dir === "en-es") { const full = adToks(b.ans); if (W.length !== full.length || !b.ops) return ""; b.ops.forEach((o) => { if ((o.op === "sub" || o.op === "ins") && o.aj != null) bad.add(o.aj); }); }
      else { const miss = new Set(b.miss || []); W.forEach((w, k) => { const t = adEnNorm(w)[0]; if (t && !AD_ENSTOP.has(t) && miss.has(adEnStem(t))) bad.add(k); }); }
      if (!bad.size || bad.size > Math.max(3, Math.ceil(W.length * 0.7))) { if (lvl < 2 && bad.size) return ""; }
      if (!bad.size) return "";
      return "🧩 " + W.map((w, k) => (bad.has(k) ? adGap(w, lvl) : w)).join(" ");
    } catch (e) { return ""; }
  }
  function adCjWhy(it, said, lvl) {
    let why; try { why = formWhy(it.v, said, it.t, it.pi, null).replace(/\n.*$/, ""); } catch (e) { why = "We need **" + it.p + "** · **" + AD_TN_ES[it.t] + "**."; }
    if (lvl >= 2) why += " 💡 Clue: " + (AD_GRP[it.grp] && !/^reg/.test(it.grp) ? "this verb is one of the " + AD_GRP[it.grp] + "." : "«" + it.v + "» is a regular -" + it.v.slice(-2) + " verb: same endings as «" + ({ ar: "hablar", er: "comer", ir: "vivir" }[it.v.slice(-2)] || "hablar") + "».");
    return why;
  }
  function adRecord(it, pass, key) {
    try { window.__tm && window.__tm(PR.kind === "cj" ? window.__tmTense(it.t) : (/^(a1|a2|b1|b2|c1|c2)-u\d+/.exec(it.id || "") || ["tr-" + PR.lv])[0], !!pass, "profe", it.src || it.v); } catch (e) {}
    const st = adSt(PR.kind, PR.lv); const keys = new Set((it.tags || []).concat(key ? [key] : []));
    keys.forEach((k) => { const s = (st.sk[k] = st.sk[k] || { n: 0, miss: 0, streak: 0 }); s.n++; if (pass) s.streak++; else { s.miss++; s.streak = 0; } });
    st.n++; if (pass && PR.tries <= 1) st.first++;
    st.diff = Math.max(0, Math.min(1, st.diff + (pass ? (PR.tries <= 1 ? 0.05 : 0.01) : -0.07)));
    S.adSeen = S.adSeen || {}; S.adSeen[it.id] = Date.now(); /* v329: when, not just whether (1 = seen before v329) */
    if (it.ck) { S.adSeen[it.ck] = Date.now(); S.adOk = S.adOk || {}; if (pass && PR.tries <= 1) S.adOk[it.ck] = 1; else delete S.adOk[it.ck]; }
    const ks = Object.keys(S.adSeen); if (ks.length > 4000) ks.sort((a, b) => S.adSeen[a] - S.adSeen[b]).slice(0, 1500).forEach((k) => delete S.adSeen[k]);
    adSave();
  }
  function adFinish(pass, chk, gaveUp) {
    if (PR) PR.accHint = 0;
    const it = PR.it, st = adSt(PR.kind, PR.lv), firstTry = pass && PR.tries <= 1;
    const key = PR.kind === "cj" ? "c:" + it.t + ":" + it.grp : adMainKey(it, chk);
    adRecord(it, pass && PR.tries <= 2, key);
    PR.over = true; PR.done++; if (firstTry) PR.first++;
    const model = PR.kind === "cj" ? it.ans : it.ans[0];
    const [pes, pen] = tpick(pass ? (PR.tries > 1 ? TEACH.again : TEACH.first) : TEACH.reveal);
    if (chk && PR.um && PR.um.c && (!PR.att.length || PR.att[PR.att.length - 1].said !== PR.um.c)) PR.att.push({ said: PR.um.c, lines: pass ? ["✓"] : [] });
    const notes = []; if (chk && chk.accents && chk.accents.length) notes.push("Accent: " + chk.accents.map((x) => "«" + x.l + "» → «" + x.a + "»").join(", ") + " (the DELE marks accents as spelling).");
    if (chk && chk.alt) notes.push("Also correct. The lesson's version: «" + model + "».");
    if (pass && chk && chk.usage && chk.usage.length) notes.push(...chk.usage.slice(0, 2).map((x) => "💬 " + x));
    if (!pass && chk && chk.issues && PR.kind === "tr") notes.push(...chk.issues.slice(0, 3).map((x) => (it.dir === "en-es" ? adWhy(x, 1) : adWhyEn(x, it, 1))));
    if (it.note && PR.kind === "tr") notes.push("Rule: " + it.note);
    PR.fb = { ok: pass, said: chk ? (PR.um && PR.um.c) || "" : "", model, praise: [psEmo(pes), pen], notes, gaveUp, diff: !pass && chk && chk.best && chk.best.ops ? adDiffHtml(chk.best) : "" };
    // v296: a second look from Profe's AI (when the learner has one): a rejected Spanish answer may still be right, and an accepted
    // alternative may not be the natural way to say it
    if (PR.kind === "tr" && it.dir === "en-es" && chk && window.__us && (!pass || chk.alt || (chk.usage && chk.usage.length))) { const fb = PR.fb, said0 = fb.said || (PR.att.length ? PR.att[PR.att.length - 1].said : "");
      if (said0) { fb.look = 1; window.__us.ask({ en: it.q, said: said0, model, kind: "sentence" }).then((j) => { if (!PR || PR.fb !== fb) return; fb.look = 0;
        if (j) { if (!pass && j.ok) { fb.ok = true; fb.second = true; fb.praise = ["¡Correcto!", "Right — that works too."];
            // v329: the checker's complaints and the AI's reasoning no longer stand beside a «right» (it said «7 doesn't fit here» and
            // «'a las siete' is more natural than 'a las siete'»): keep only the rule line
            fb.notes = fb.notes.filter((x) => /^Rule:/.test(x)); fb.diff = "";
            fb.notes.unshift("Second look: your sentence is right too."); try { adRecord(it, true, key); } catch (e) {} }
          else if (!pass && j.why) fb.notes.push("💬 " + j.why);
          if (j.ok && !j.natural && j.better && adAcc(j.better.toLowerCase()) !== adAcc(said0.toLowerCase())) fb.notes.push("💬 Correct, but a native speaker would say «" + j.better + "»." + (j.why && pass ? " " + j.why : "")); }
        tRender(); }); } }
    // adaptive: a struggle makes that skill the focus; three right first time in a row masters it, then Profe offers something new
    let ask = null;
    if (!pass || PR.tries >= 2) { if (st.focus !== key) { st.focus = key; st.fstreak = 0; PR.note2 = ""; } else st.fstreak = 0; }
    else if (st.focus && (it.tags || []).includes(st.focus) || st.focus === key) { st.fstreak = (st.fstreak || 0) + (firstTry ? 1 : 0); if (st.fstreak >= AD_MASTER) { st.mastered[st.focus] = Date.now(); ask = st.focus; } }
    else if (!st.focus && PR.done % 8 === 0) ask = "_";
    adSave();
    logMsg("a", pes + " " + (pass ? "✓ " : "") + "**" + model + "**" + (notes.length ? " — " + notes.join(" ") : ""));
    const B = [{ id: "v", t: psEmo(pes) }, { id: "a", t: model, es: !(PR.kind === "tr" && it.dir === "es-en") }];
    if (ask) { PR.ask = ask; tRender();
      psSay(B.concat([{ id: "n", t: (ask === "_" ? "" : "¡Dominado! ") + "¿Probamos algo nuevo?" }]), () => { if (PR && PR.ask && CAN_MIC && PR.autoMic) listen(prAnswer); }); return; }
    tRender(); const at = it.id;
    // the question stays until you move on: time to read the correction (say «siguiente» / "next", or tap Next)
    // v221: the answer stays on screen and the mic stays off: review it, then tap Next (or say "next" with hands-free)
    try { stopListening(); } catch (e) {} window.__sttOver = null;
    psSay(B, () => {});
  }
  function adNew(yes) {
    const st = adSt(PR.kind, PR.lv), was = st.focus; PR.ask = null;
    if (yes) { st.focus = null; st.fstreak = 0; const next = adFreshSkill(st, was); if (next) { st.focus = next; st.fstreak = 0; } PR.note2 = next ? "Something new: " + adLabel(next) + "." : "Something new: a mix of everything at this level."; }
    else { st.fstreak = 0; PR.note2 = was ? "OK, more " + adLabel(was) + "." : "OK, let's keep going."; }
    adSave(); adNext();
  }
  function adFreshSkill(st, avoid) { // a skill of this level not mastered yet and not the one just practised; the least practised first
    let keys;
    if (PR.kind === "cj") { const ts = TENSES_BY[PR.lv] || TENSES_BY.a2; keys = []; ts.forEach((t) => ["go", "e>ie", "o>ue", "e>i", "uv", "u", "i", "j", "stem", "reg-ar", "reg-er", "reg-ir"].forEach((g) => keys.push("c:" + t + ":" + g)));
      keys = keys.filter((k) => { const [, t, g] = k.split(":"); return adCjPool(PR.lv).slice(0, 300).some((v) => adGroup(v, t) === g); }); }
    else { const B = adBank(PR.lv), set = new Set(); B.forEach((it) => it.tags.forEach((k) => /^(v|g|r|t):/.test(k) && set.add(k))); (AD_GT[PR.lv] || []).forEach((t) => set.add(t === "si" ? "g:si" : t === "imp" ? "v:imp" : "v:" + t)); keys = [...set]; }
    keys = keys.filter((k) => k !== avoid && !st.mastered[k] && !(avoid && avoid.split(":")[1] === k.split(":")[1] && PR.kind === "cj" && Math.random() < 0.7));
    if (!keys.length) return null;
    keys.sort((a, b) => ((st.sk[a] || { n: 0 }).n - (st.sk[b] || { n: 0 }).n) || (Math.random() - 0.5));
    return keys[Math.floor(Math.random() * Math.min(3, keys.length))];
  }
  function adSkip() { if (!PR || !PR.it || PR.over) return; adRecord(PR.it, false, PR.kind === "cj" ? "c:" + PR.it.t + ":" + PR.it.grp : adMainKey(PR.it, null)); adNext(); }
  function adDiffHtml(best) { // the model answer as written, with the words the learner got wrong or left out in bold
    const W = String(best.ans || "").split(/\s+/).filter(Boolean), full = adToks(best.ans);
    if (W.length !== full.length || full.join(" ") !== best.M.join(" ")) return esc(best.ans || "");
    const bad = new Set(); best.ops.forEach((o) => { if ((o.op === "sub" || o.op === "ins") && !AD_SUBJ.has(String(o.a).toLowerCase())) bad.add(o.aj); });
    return W.map((w, k) => (bad.has(k) ? '<b class="addiff">' + esc(w) + "</b>" : esc(w))).join(" ");
  }
  function adHTML() {
    const it = PR.it, st = adSt(PR.kind, PR.lv); if (!it) return '<div class="tscroll"><p class="muted">Loading…</p></div>';
    const title = PR.pat ? "Survival Kit" : PR.kind === "tr" ? "Sentence translation" : "Conjugation";
    if (PR.limit && PR.hoy && !PR.fin && window.__hoyProg) setTimeout(() => { if (PR && PR.limit && !PR.fin) window.__hoyProg(PR.hoy, PR.over ? PR.k : PR.k - 1, PR.limit); }, 0);
    if (PR.fin) { // v303: the set is over
      const r = PR.first, n = PR.limit, star = r === n ? "⭐" : r >= n * 0.7 ? "🎉" : "💪";
      return '<div class="tscroll adwrap"><div class="row adexit" style="justify-content:space-between;align-items:center"><button class="btn small" data-act="pr-exit">‹ All practice</button><span class="small muted adstat">' + PR.lv.toUpperCase() + "</span></div><h3>" + title + '</h3><div class="prbox ok adfin"><p class="dr-big" aria-hidden="true">' + star + '</p><p><b>Set complete</b></p><p class="result">' + r + " of " + n + ' right first time</p><p class="small muted">Scroll up to look back at every question and its answer.</p></div>' +
        (PR.hist.length ? '<div class="adhist">' + PR.hist.map((x, k) => adHistCard(x, k)).join("") + "</div>" : "") + '<p style="text-align:center"><button class="btn small" data-act="ad-more">Another ' + n + "</button></p></div>" +
        (PR.hoy && window.__hoyNextBtn ? '<div class="prnextbar hoybar2">' + window.__hoyNextBtn(PR.hoy) + "</div>" : "");
    }
    let h = '<div class="tscroll adwrap psw">' + (PR.limit ? psTop(PR.over ? PR.k : PR.k - 1, PR.limit, Math.min(PR.k, PR.limit) + " of " + PR.limit) : psTop(0, 0, PR.done ? PR.first + " of " + PR.done + " right first time" : title + " · " + PR.lv.toUpperCase()));
    if (PR.hist.length) h += '<div class="adhist">' + PR.hist.map((x, k) => adHistCard(x, k)).join("") + '</div><hr class="adnow" id="ad-now" aria-hidden="true">';
    if (PR.note) h += '<p class="small muted">' + esc(PR.note) + "</p>";
    /* v455: the question card: what to do in a few words (with the point in focus), then the question, lit while Profe reads it */
    const dirL = PR.kind === "cj" ? "Say the form" : it.dir === "en-es" ? "Say it in Spanish" : "Say it in English", foc = st.focus && (PR.kind === "cj" ? "c:" + it.t + ":" + it.grp === st.focus : (it.tags || []).includes(st.focus)) && adLabel(st.focus);
    h += '<div class="prbox adq psq"><p class="small muted adfocus">' + dirL + (foc ? ' <span class="psfoc">· ' + esc(foc) + "</span>" : "") + '</p><p class="prsay"><b' + psCls("q") + '><span class="ps-t"' + (PR.kind === "tr" && it.dir === "en-es" ? "" : ' lang="es"') + ">" + esc(adPrompt(it)) + "</span></b>" + (PR.kind === "cj" ? "" : it.dir === "es-en" ? " " + sayBtn(it.src) : "") + "</p></div>";
    const fb = PR.fb, SAID = (t) => t || (PR.att.length ? PR.att[PR.att.length - 1].said : "");
    if (fb && !fb.ok && !PR.over) h += psFb({ ok: false, praise: fb.praise || ["¡Casi!", "Almost!"], left: fb.look ? 0 : fb.left, said: fb.said, good: fb.good, goodEs: fb.goodEs, fixEs: fb.fixEs, fix: fb.fix || (fb.clue ? "" : (fb.lines || []).filter((l) => !/^🧩/.test(l))[0]), clue: fb.clue, why: fb.why, lead: fb.lead });
    if (PR.over && fb) { const N = fb.notes || [], note = N.find((n) => /^(💬|Second look|Accent|Also correct)/.test(n)) || (!fb.ok && !fb.gaveUp && PR.kind === "tr" ? N.find((n) => !/^Rule:/.test(n)) : "");
      h += psFb({ ok: fb.ok, show: !fb.ok, praise: fb.praise, said: fb.ok ? (fb.said && adAcc(String(fb.said).toLowerCase().replace(/[^\p{L}\d ]/gu, "")) !== adAcc(String(fb.model).toLowerCase().replace(/[^\p{L}\d ]/gu, "")) ? fb.said : "") : fb.gaveUp ? "" : SAID(fb.said), ans: fb.model, ansHtml: fb.diff || "", ansSay: PR.kind === "cj" || it.dir === "en-es" ? undefined : false, note, look: fb.look,
        why: N.filter((n) => n !== note).concat(!fb.ok && PR.kind === "tr" && it.ans.length > 1 ? ["Also right: " + it.ans.slice(1, 3).map((x) => "«" + x + "»").join(" · ")] : []) }); }
    if (PR.ask) h += '<div class="prbox adask">' + psL("n", (PR.ask === "_" ? "" : "¡Dominado! ") + "¿Probamos algo nuevo?", (PR.ask === "_" ? "" : "You’ve mastered " + adLabel(PR.ask) + ". ") + "Shall we try something new?") + '<div class="row"><button class="btn primary small" data-act="ad-new" data-v="1">Yes, something new</button><button class="btn small" data-act="ad-new" data-v="0">No, more of this</button></div></div>';
    h += "</div>";
    const ph = PR.ask ? "Say or type yes / no" : CAN_MIC ? "Say or type it" : "Type your answer";
    const fwd = PR.view != null ? "Next ›" : PR.ask || PR.over ? "" : "Skip ›";
    /* one quiet row: back (when there is something to go back to), help, skip — and End for an open-ended session */
    h += '<div class="adnav" role="toolbar" aria-label="Questions">' + (PR.hist.length && PR.view !== 0 ? '<button class="btn small" data-act="ad-back">‹ Back</button>' : "") + (PR.over || PR.ask ? (PR.ask ? "" : '<button class="btn small" data-act="ad-new" data-v="1">Something new</button>') : '<button class="btn small" data-act="ad-show">Show the answer</button>') + '<button class="btn small adendb" data-act="ad-end">End</button>' + (fwd ? '<button class="btn small" data-act="ad-fwd">' + fwd + "</button>" : "") + "</div>";
    if (PR.over && !PR.ask && PR.view == null) return h + '<div class="prnextbar"><button class="btn primary prnext" data-act="ad-fwd">' + (PR.limit && PR.k >= PR.limit ? "See results" : "Next") + ' <span aria-hidden="true">›</span></button></div>';
    return h + '<div class="t-live" id="t-live" hidden></div><form class="tform" id="pr-form">' + (CAN_MIC ? '<button class="micbtn" type="button" data-act="pr-mic" aria-label="Speak">' + MIC + "</button>" : "") + '<label class="sr" for="pr-input">Type your answer</label><input id="pr-input" autocomplete="off" autocapitalize="off" placeholder="' + ph + '"><button class="btn primary" type="submit">OK</button></form>';
  }
  function adHistCard(x, k) {
    const dl = x.dir === "cj" ? "Conjugation" : x.dir === "en-es" ? "English → Spanish" : "Spanish → English";
    return '<div class="prbox adh' + (x.ok ? " ok" : " bad") + (PR.view === k ? " adsel" : "") + '" id="adh-' + k + '"><p class="small muted">' + (k + 1) + " · " + dl + (x.skipped ? " · skipped" : "") + '</p><p><b>' + esc(x.prompt) + "</b></p>" +
      x.att.map((a, i) => '<p class="small">' + (x.att.length > 1 ? "Try " + (i + 1) + ": " : "You: ") + "«" + esc(a.said) + "»" + (a.lines && a.lines.length && a.lines[0] !== "✓" ? '<br><span class="muted">' + a.lines.map((l) => esc(l).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")).join("<br>") + "</span>" : a.lines && a.lines[0] === "✓" ? " ✓" : "") + "</p>").join("") +
      '<p class="adans">✓ ' + (x.diff || esc(x.model)) + "</p>" + [...new Set(x.notes || [])].map((n) => '<p class="small muted">' + esc(n) + "</p>").join("") + "</div>";
  }
  // ending: a short summary in the chat, history cleared, back to the list of practices
  function adEnd() {
    if (!PR) return; const done = PR.done, first = PR.first, kind = PR.kind, st = adSt(PR.kind, PR.lv);
    try { stopListening(); } catch (e) {} window.__sttOver = null; adHistEnd();
    try { logMsg("a", "Session ended: " + done + " done, " + first + " right first time." + (st.focus ? " Next time we'll pick up with " + adLabel(st.focus) + "." : "")); } catch (e) {}
    PR = null; tCur = null; TS.prType = ""; tView = "practice"; tRender();
    try { coachToast((kind === "tr" ? "Translation" : "Conjugation") + " session ended · " + done + " done, " + first + " first try"); } catch (e) {}
  }
  function adBack() { if (!PR || !PR.hist.length) return; PR.view = PR.view == null ? PR.hist.length - 1 : Math.max(0, PR.view - 1); tRender(); }
  function adFwd() {
    if (!PR) return;
    if (PR.view != null) { PR.view = PR.view + 1 >= PR.hist.length ? null : PR.view + 1; tRender(); return; }
    if (PR.ask || PR.fin) return; if (PR.over) adNext(); else adSkip();
  }
  // after each render: show the question you're looking at (the current one, or the one ‹ Back selected)
  function adScroll() { const box = document.querySelector("#tutor .adwrap"); if (!box || !PR) return; const el = PR.view != null ? document.getElementById("adh-" + PR.view) : document.getElementById("ad-now");
    if (el) { const top = el.offsetTop - box.offsetTop - 8; box.scrollTop = PR.view != null ? top : Math.max(top, 0); } }
  window.__ad = { answer: (s) => adAnswer(s), bank: adBank, gen: adGen, checkEs: adCheckEs, checkEn: adCheckEn, enNum: adEnNum, why: adWhy, whyEn: adWhyEn, st: adSt, group: adGroup, pickTr: adPickTr, pickCj: adPickCj, start: adStart, pool: adCjPool, tags: adTags, pr: () => PR, end: () => adEnd(), enLang: adEnLang, back: () => adBack(), fwd: () => adFwd(), render: () => tRender(), label: adLabel, key: adMainKey };
  /* ==/ADAPTIVE== */
