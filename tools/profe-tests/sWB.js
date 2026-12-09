// v336 — Library › Word Builder and Profe › Word Builder: lists with explanation, entries (word + listen, English, source → result
// with the changed part marked, example + listen, note), the list reader, Practise with Profe from a list, Profe's sequence
// (introduce with two examples → build → hint → answer → use in a sentence → recall missed words), and ONE review state shared with
// the Library and Flashcards (deck «wordbuild», graded by the flashcards' schedule()).
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 400))); };
  const H = await open({ hash: "#biblioteca", noOpen: true }); const p = H.p;
  await p.evaluate(() => { window.__noWin = 1; location.hash = "#inicio"; }); await H.wait(300); await p.evaluate(() => { location.hash = "#biblioteca"; }); await H.wait(900);
  rec("Library has a Word Builder tile", await p.evaluate(() => !!document.querySelector('a[href="#wordbuilder"]')));
  // data
  const D = await p.evaluate(() => { const bad = [], d = __wb.data(); d.forEach((L) => { const ws = L.items.map((i) => i.w); L.items.forEach((it, i) => {
    if (!it.w || !it.en || !it.ex[0] || !it.ex[1] || !it.src) bad.push("fields " + it.w); if (L.mode !== "ff" && !/\[/.test(it.wm)) bad.push("mark " + it.w);
    if (ws.indexOf(it.w) !== i) bad.push("dup " + it.w); if (!__wb.used(it.ex[0], it.w)) bad.push("example " + it.w); }); });
    return { bad, en: d.filter((L) => L.g === "en").length, es: d.filter((L) => L.g === "es").length, n: __wb.all(), min: Math.min(...d.map((L) => L.items.length)) }; });
  rec("Two groups (15 English → Spanish pattern lists, 10 Spanish word families), " + D.n + " entries, at least 9 per list", D.en === 15 && D.es === 10 && D.min >= 9 && D.n >= 1000, JSON.stringify(D));
  rec("Every entry is complete: word, meaning, source, example + translation; the changed part is marked; no duplicates; each example really uses its word", !D.bad.length, D.bad.join(", "));
  // hub
  await p.evaluate(() => { document.body.classList.remove("tutor-open"); location.hash = "#wordbuilder"; }); await H.wait(700);
  const hub = await p.evaluate(() => ({ groups: [...document.querySelectorAll(".wbg h2")].map((x) => x.textContent), lists: document.querySelectorAll(".wbl").length, ring: !!document.querySelector(".wb .syn-ring"), prac: !!document.querySelector('.wb [data-act="wb-prac"]'), cards: !!document.querySelector('.wb a[href="#repaso-wordbuild"]') }));
  rec("Hub: the two groups with their lists, progress ring, Practise with Profe and Flashcards", hub.groups.length === 2 && /English/.test(hub.groups[0]) && /Spanish word families/.test(hub.groups[1]) && hub.lists === 25 && hub.ring && hub.prac && hub.cards, JSON.stringify(hub));
  // a list page
  await p.evaluate(() => { location.hash = "#wordbuilder/oso"; }); await H.wait(700);
  const lp = await p.evaluate(() => { const e = document.querySelector(".wbe"); return { rule: [...document.querySelectorAll(".wbmore .wbrule p > b")].map((x) => x.textContent), egs: document.querySelectorAll(".wbrule2 .wbx-r").length, egMarks: [...document.querySelectorAll(".wbrule2 .wbx-r")].slice(0, 1).map((r) => [...r.querySelectorAll("mark")].map((m) => m.textContent).join("|"))[0], pts: [...document.querySelectorAll(".wbpts li")].map((li) => li.className + ":" + li.innerText.replace(/\s+/g, " ")), moreOpen: document.querySelector(".wbmore").open, ruleWords: document.querySelector(".wbrule2 .wbx").innerText.split(/\s+/).length + document.querySelector(".wbpts").innerText.split(/\s+/).length, n: document.querySelectorAll(".wbe").length, say: e.querySelectorAll('[data-act="say"]').length, w: e.querySelector(".wbe-w").textContent, en: e.querySelector(".wbe-en").textContent, marks: [...e.querySelectorAll(".wbe-tr mark")].map((x) => x.textContent), ex: e.querySelector(".wbe-ex").innerText, st: e.querySelector(".wbst").textContent, prac: (document.querySelector('.wbacts [data-act="wb-prac"]') || {}).dataset, notes: document.querySelectorAll(".wbe-n").length }; });
  rec("Rule card (v338, «too wordy»): three worked examples with the change marked (ous|oso), 3–4 one-line points with badges, the full explanation folded under «More about this pattern»; under 60 words in view", lp.egs === 3 && lp.egMarks === "ous|oso" && lp.pts.length >= 3 && lp.pts.length <= 5 && lp.pts.every((x) => /^k-[rsgwxt]:/.test(x)) && lp.rule.join("|") === "How it works|Watch out|Spelling" && !lp.moreOpen && lp.ruleWords < 60, JSON.stringify(lp));
  rec("Every entry has a listen button for the word and the example", lp.n === 32 && lp.say === 2, JSON.stringify(lp));
  rec("Entry: «famoso / famosa», English, famous → famoso with «ous» and «oso» marked, example with translation, status «New»", lp.w === "famoso / famosa" && lp.en === "famous" && lp.marks.join("|") === "ous|oso" && /famoso/.test(lp.ex) && /famous singer/.test(lp.ex) && lp.st === "New", JSON.stringify(lp));
  rec("Usage notes only where needed (1 of 11 in -ous); the list's Practise with Profe button carries the list", lp.notes === 1 && lp.prac && lp.prac.l === "oso", JSON.stringify(lp));
  await p.evaluate(() => { location.hash = "#wordbuilder/falsos"; }); await H.wait(600);
  const ff = await p.evaluate(() => (document.querySelector(".wbe .wbe-tr") || {}).innerText);
  rec("False friends: «Looks like actual · but means current»", /Looks like/.test(ff) && /actual/.test(ff) && /current/.test(ff), ff);
  await p.evaluate(() => { location.hash = "#wordbuilder/oficios"; }); await H.wait(600);
  const fam = await p.evaluate(() => ({ fam: [...document.querySelectorAll(".wbfam")].map((x) => x.textContent).slice(0, 2), infam: document.querySelectorAll(".wbe.infam").length }));
  rec("Related forms stay together under their family (pan → panadero, panadería)", /pan/.test(fam.fam[0] || "") && fam.infam >= 10, JSON.stringify(fam));
  // the list reader
  await p.evaluate(() => scrollTo(0, 0)); await p.click('[data-act="wb-ra"]'); await H.wait(2600);
  const ra = await p.evaluate(() => ({ st: __wb.ra(), lit: !!document.querySelector(".wbe.on"), bar: !!document.getElementById("wb-player"), tab: getComputedStyle(document.querySelector(".tabbar") || document.body).display }));
  const sq = ra.st.seq.slice(0, 3).join(" | ");
  rec("Listen to the list: the word (es), its meaning (en), the example (es); card lit, player at the bottom, no tab bar", ra.st.on && ra.lit && ra.bar && /^es:panadero \| en:baker \| es:El panadero/.test(sq) && ra.tab === "none", sq + " " + JSON.stringify(ra));
  await p.click('[data-act="wb-ra-x"]'); await H.wait(200);
  rec("✕ stops the reader", await p.evaluate(() => !__wb.ra().on && !document.getElementById("wb-player")));
  // answer rules
  const A = await p.evaluate(() => ({ fem: __wb.forms("famoso").includes("famosa"), pl: __wb.forms("información").includes("informaciones"), used1: __wb.used("Yo recalenté la sopa", "recalentar"), used2: __wb.used("Mañana deshago la maleta", "deshacer"), not: __wb.used("Me gusta la sopa", "recalentar"), m1: __wb.means("it means current", "actual"), m2: __wb.means("to carry out", "realizar"), m3: __wb.means("actual", "actual") }));
  rec("Answers: other gender and plural count; a verb in any form counts in a sentence; false friends judged by their English meaning", A.fem && A.pl && A.used1 && A.used2 && !A.not && A.m1 && A.m2 && !A.m3, JSON.stringify(A));
  // Profe: icon, chooser
  await p.evaluate(() => { location.hash = "#inicio"; }); await H.wait(400);
  await p.evaluate(() => { document.body.classList.add("tabs-peek"); document.querySelector('[data-act="t-open"]').click(); }); await H.wait(600);
  rec("Profe's practice icons include Word Builder (with its tile colours)", await p.evaluate(() => { const i = document.querySelector('#tutor [data-act="pr-wb"] .pa-wb'); return !!i && getComputedStyle(i).getPropertyValue("--pa1").trim() !== ""; }));
  await p.evaluate(() => document.querySelector('#tutor [data-act="pr-wb"]').click()); await H.wait(500);
  const ch = await p.evaluate(() => ({ last: (document.querySelector('#tutor .wbpick.main') || {}).innerText, mix: document.querySelector('#tutor [data-act="wb-mix"]').disabled, lists: document.querySelectorAll('#tutor [data-act="wb-pick"]').length }));
  rec("Chooser: continue the list that was open (People and places), a mix of studied words (none yet → disabled), any list", /People and places/.test(ch.last || "") && ch.mix && ch.lists === 26, JSON.stringify(ch));
  // a session on -ous
  await H.tts(); await p.evaluate(() => document.querySelector('#tutor [data-act="wb-pick"][data-l="oso"]').click()); await H.wait(4500);
  const q1 = await p.evaluate(() => ({ it: __wb.pr().it.w, egs: [...document.querySelectorAll("#tutor .wbegs p")].map((x) => x.innerText), q: document.querySelector("#tutor .wbq").innerText }));
  const s1 = (await H.tts()).map((e) => e.text).join(" | ");
  rec("Introduce: the pattern with two examples, then «How would you say …?» (said aloud: «Curious becomes curioso…»)", q1.it === "famoso" && q1.egs.length === 2 && /How would you say famous/.test(q1.q) && /becomes \| curioso/.test(s1) && /How would you say «?famous»?\?/.test(s1), JSON.stringify(q1) + " / " + s1);
  await p.evaluate(() => __wb.answer("famous")); await H.wait(300);
  const h1 = await p.evaluate(() => document.querySelector("#tutor .prbox.bad").innerText);
  rec("Support: saying the source word → «That's the starting word», the pattern, and a first-letter clue", /starting word/.test(h1) && /-ous/.test(h1) && /f_+/.test(h1.replace(/\s/g, "")), h1);
  await p.evaluate(() => __wb.answer("famosa")); await H.wait(4500);
  const u1 = await p.evaluate(() => ({ step: __wb.pr().step, box: document.querySelector("#tutor .prbox").innerText, ans: document.querySelector("#tutor .wbans").innerText, st: __wb.st("famoso") }));
  const s2 = (await H.tts()).map((e) => e.text).join(" | ");
  rec("Right on the second try (another gender counts) → the answer and «Now use famoso or famosa …»", u1.step === "use" && /Now use famoso or famosa/.test(u1.box) && /famous/.test(u1.ans) && /Now use \| famoso \| or \| famosa/.test(s2), JSON.stringify(u1) + " / " + s2);
  rec("The word's review state is the flashcard deck's: the Library shows it as Learning", u1.st === "learning", u1.st);
  await p.evaluate(() => __wb.answer("Me gusta mucho la playa")); await H.wait(300);
  const u2 = await p.evaluate(() => ({ over: __wb.pr().over, line: document.querySelector("#tutor .prbox").innerText }));
  rec("Use: a sentence without the word → «I didn't hear «famoso»», try again", !u2.over && /didn't hear «?famoso»?/.test(u2.line), JSON.stringify(u2));
  await p.evaluate(() => __wb.answer("Mi tía es una pintora famosa")); await H.wait(300);
  const u3 = await p.evaluate(() => ({ over: __wb.pr().over, box: document.querySelector("#tutor .wbuse").innerText, next: !!document.querySelector('#tutor .prnextbar [data-act="pr-next"]'), form: !!document.querySelector("#tutor #pr-form") }));
  rec("Then «¡Bien usado!» with an example sentence (listen button), one big Next, no answer box", u3.over && /Bien usado/.test(u3.box) && /cantante muy famoso/.test(u3.box) && u3.next && !u3.form, JSON.stringify(u3));
  // next word: no intro again, typed without the tilde
  await p.click('#tutor [data-act="pr-next"]'); await H.wait(600);
  const q2 = await p.evaluate(() => ({ it: __wb.pr().it.w, intro: document.querySelectorAll("#tutor .wbegs").length }));
  rec("The next word: no second introduction for the same pattern", q2.intro === 0 && q2.it !== "famoso", JSON.stringify(q2));
  await p.evaluate((w) => { window.__prTyped = true; __wb.answer(w.normalize("NFD").replace(/[̀-ͯ]/g, "")); window.__prTyped = false; }, q2.it); await H.wait(300);
  const t2 = await p.evaluate(() => ({ step: __wb.pr().step, ok: __wb.pr().fb.ok, tilde: __wb.pr().fb.tilde }));
  rec("Right first time; typed without a tilde it counts (shown with «Watch the tilde» when the word has one)", t2.step === "use" && t2.ok && (!/[áéíóú]/.test(q2.it) || /Watch the tilde/.test(t2.tilde || "")), JSON.stringify(t2));
  await p.evaluate(() => document.querySelector('#tutor [data-act="wb-skip"]').click()); await H.wait(300);
  rec("Skip the sentence → an example, then Next", await p.evaluate(() => __wb.pr().over && /example/i.test(document.querySelector("#tutor .wbuse").innerText)));
  // recall: a revealed word comes back after three others
  await p.click('#tutor [data-act="pr-next"]'); await H.wait(500);
  const k1 = await p.evaluate(() => __wb.pr().it.w);
  await p.evaluate(() => document.querySelector('#tutor [data-act="wb-show"]').click()); await H.wait(300);
  const rv = await p.evaluate(() => ({ step: __wb.pr().step, ok: __wb.pr().fb.ok }));
  const order = []; for (let i = 0; i < 4; i++) { await p.evaluate(() => { __wb.answer("skip"); __wb.next(); }); await H.wait(120); const w = await p.evaluate(() => __wb.pr().it.w); order.push(w); await p.evaluate(() => { const it = __wb.pr().it; __wb.answer(it.w); }); await H.wait(80); }
  rec("Recall: «Show the answer» → the word comes back after three other words", rv.step === "use" && !rv.ok && order.indexOf(k1) === 3, k1 + " → " + order.join(", "));
  // v337: the sentence is said back, checked and every correction is said
  let T0 = 0; const tail = async () => (await H.tts()).slice(T0).map((e) => e.text).join(" ");
  await p.evaluate(() => __wb.start({ mode: "list", id: "cion" })); await H.wait(500);
  await p.evaluate(() => { const P = __wb.pr(); P.it = P.pool.find((x) => x.w === "educación"); P.step = "build"; P.tries = 0; __wb.answer("educación"); }); await H.wait(400); T0 = (await H.tts()).length;
  await p.evaluate(() => __wb.answer("Mi hermana estudia educación")); await H.wait(5000);
  const ok1 = await p.evaluate(() => ({ said: (document.querySelector("#tutor .wbsaid") || {}).textContent, note: !!document.querySelector("#tutor .wbnoai"), res: __wb.pr().ufb.res }));
  const sp1 = await tail();
  rec("Use: Profe says it back («¡Bien usado! Dijiste: Mi hermana estudia educación.») and shows «you said»; no AI → the offline checker, said so on screen", ok1.said === "Mi hermana estudia educación" && /Bien usado! Dijiste: Mi hermana estudia educación\./.test(sp1) && ok1.note && ok1.res && ok1.res.by === "checker", JSON.stringify(ok1) + " / " + sp1);
  await p.evaluate(() => { __wb.next(); const it = __wb.pr().it; __wb.answer(it.w); }); await H.wait(400); T0 = (await H.tts()).length;
  const w2 = await p.evaluate(() => __wb.pr().it.w);
  await p.evaluate((w) => __wb.answer("Yo tiene una " + w + " importante"), w2); await H.wait(9000);
  const ok2 = await p.evaluate(() => ({ res: __wb.pr().ufb.res, fix: (document.querySelector("#tutor .wbfix") || {}).innerText }));
  const sp2 = await tail();
  rec("A slip the checker knows («yo tiene») is shown (tiene → tengo, the corrected sentence) and said: «Say | tengo | instead of | tiene» … «So the sentence is:»", ok2.res && ok2.res.fixes.some((f) => /tengo/.test(f.to)) && /tengo/.test(ok2.fix || "") && /Say [^|]*tengo[^|]* instead of [^|]*tiene/.test(sp2) && /So the sentence is: Yo tengo/.test(sp2), JSON.stringify(ok2) + " / " + sp2);
  // with an AI brain: the S24 sentence
  await p.evaluate(() => { window.__wbAI = async () => JSON.stringify({ ok: false, fixed: "Cada día me enfoco en la educación, especialmente en el español.", fixes: [{ from: "yo foco", to: "me enfoco", why: "enfocarse is reflexive; «foco» is a noun" }, { from: "en educación", to: "en la educación", why: "abstract nouns take the article" }, { from: "sobre español", to: "en el español", why: "enfocarse en, and languages take el" }], better: "Todos los días me concentro en la educación, sobre todo en el español." }); });
  await p.evaluate(() => { __wb.start({ mode: "list", id: "cion" }); }); await H.wait(400);
  await p.evaluate(() => { const P = __wb.pr(); P.it = P.pool.find((x) => x.w === "educación"); P.step = "build"; P.tries = 0; __wb.answer("educación"); }); await H.wait(400); T0 = (await H.tts()).length;
  await p.evaluate(() => __wb.answer("Cada día yo foco en educación especialmente sobre español")); await H.wait(20000);
  const ai = await p.evaluate(() => ({ res: __wb.pr().ufb.res, fix: (document.querySelector("#tutor .wbfix") || {}).innerText, more: document.querySelector("#tutor .wbuse").innerText, noai: !!document.querySelector("#tutor .wbnoai") }));
  const sp3 = await tail();
  rec("With an AI brain («Cada día yo foco en educación…»): three fixes with reasons, the corrected sentence and a more natural one, on screen", ai.res && ai.res.by === "ai" && ai.res.fixes.length === 3 && /me enfoco/.test(ai.fix) && /article/.test(ai.fix) && /Cada día me enfoco en la educación/.test(ai.fix) && /Even more natural/.test(ai.more) && !ai.noai, JSON.stringify(ai));
  rec("…and all of it said aloud: Dijiste + the sentence, «Let's fix 3 things», each «Say X instead of Y» + why, «So the sentence is», «Even more natural»", /Dijiste: Cada día yo foco/.test(sp3) && /Let's fix 3 things/.test(sp3) && /Say me enfoco instead of yo foco\. enfocarse is reflexive/.test(sp3) && /Say en la educación instead of en educación/.test(sp3) && /So the sentence is: Cada día me enfoco en la educación/.test(sp3) && /Even more natural: Todos los días me concentro/.test(sp3), sp3);
  await p.evaluate(() => { window.__wbAI = async () => JSON.stringify({ ok: true, fixed: "Mi madre trabaja en educación.", fixes: [], better: "" }); __wb.start({ mode: "list", id: "cion" }); }); await H.wait(400);
  await p.evaluate(() => { const P = __wb.pr(); P.it = P.pool.find((x) => x.w === "educación"); P.step = "build"; P.tries = 0; __wb.answer("educación"); }); await H.wait(400); T0 = (await H.tts()).length;
  await p.evaluate(() => __wb.answer("Mi madre trabaja en educación")); await H.wait(5000);
  const sp4 = await tail();
  rec("A correct sentence with the AI: «¡Perfecto! No hay errores.» said and shown", /Perfecto! No hay errores/.test(sp4) && await p.evaluate(() => /No mistakes/.test(document.querySelector("#tutor .wbuse").innerText)), sp4);
  await p.evaluate(() => { delete window.__wbAI; });
  // false friends: English meaning
  await p.evaluate(() => __wb.start({ mode: "list", id: "falsos" })); await H.wait(600);
  const f0 = await p.evaluate(() => ({ it: __wb.pr().it.w, q: document.querySelector("#tutor .wbq").innerText, intro: (document.querySelector("#tutor .wbintro") || {}).textContent }));
  await p.evaluate(() => __wb.answer("actual")); await H.wait(250);
  const f1 = await p.evaluate(() => document.querySelector("#tutor .prbox.bad").innerText);
  await p.evaluate(() => __wb.answer("current")); await H.wait(250);
  const f2 = await p.evaluate(() => ({ step: __wb.pr().step, ok: __wb.pr().fb.ok }));
  rec("False friends: «What does actual mean in English?»; «actual» is called a false friend; «current» is right", f0.it === "actual" && /mean in English/.test(f0.q) && /look like English/.test(f0.intro || "") && /false friend/.test(f1) && f2.step === "use" && f2.ok, JSON.stringify([f0, f1, f2]));
  // Spanish families: the source and the meaning
  await p.evaluate(() => __wb.start({ mode: "list", id: "diminutivos" })); await H.wait(600);
  const d0 = await p.evaluate(() => ({ q: document.querySelector("#tutor .wbq").innerText, egs: document.querySelectorAll("#tutor .wbegs p").length }));
  rec("Families: «casa (house) → ?» with the meaning, after two examples", /casa/.test(d0.q) && /\?/.test(d0.q) && d0.egs === 2, JSON.stringify(d0));
  // mix of studied words
  await p.evaluate(() => __wb.start(null)); await H.wait(400);
  const mx = await p.evaluate(() => ({ dis: document.querySelector('#tutor [data-act="wb-mix"]').disabled, txt: document.querySelector('#tutor [data-act="wb-mix"]').innerText }));
  await p.evaluate(() => document.querySelector('#tutor [data-act="wb-mix"]').click()); await H.wait(600);
  const mx2 = await p.evaluate(() => ({ mode: __wb.pr().src.mode, max: __wb.pr().max, it: __wb.pr().it && __wb.pr().it.w }));
  rec("Mix of studied words: enabled once words were practised, uses only those words", !mx.dis && mx2.mode === "mix" && mx2.max >= 5 && mx2.it, JSON.stringify([mx, mx2]));
  // Library and Flashcards share the state
  await p.evaluate(() => { document.querySelector('[data-act="t-close"]') && document.querySelector('[data-act="t-close"]').click(); document.body.classList.remove("tutor-open"); location.hash = "#wordbuilder/oso"; }); await H.wait(700);
  const lib = await p.evaluate(() => ({ st: (document.querySelector('.wbe[data-w="famoso"] .wbst') || {}).textContent, head: document.querySelector("#app h1").parentElement.innerText }));
  rec("Back in the Library, «famoso» shows its review status and the list counts started words", /Learning|Due|Reviewing/.test(lib.st || "") && /started/.test(lib.head), JSON.stringify(lib));
  await p.evaluate(() => { location.hash = "#repaso-wordbuild"; }); await H.wait(800);
  const fc = await p.evaluate(() => document.querySelector("#app").innerText.slice(0, 300));
  rec("Flashcards has the Word Builder deck (same cards)", /Word Builder|Formación de palabras/.test(fc), fc);
  // Practise with Profe from a list
  await p.evaluate(() => { location.hash = "#wordbuilder/cion"; }); await H.wait(600);
  await p.evaluate(() => document.querySelector('.wbacts [data-act="wb-prac"]').click()); await H.wait(900);
  rec("A list's Practise with Profe opens Profe on that list", await p.evaluate(() => __wb.pr() && __wb.pr().kind === "wb" && __wb.pr().src.id === "cion" && document.body.classList.contains("tutor-open")));
  const n = R.filter(Boolean).length; console.log((n === R.length ? "ALL " + n + " PASS" : n + "/" + R.length + " passed")); await H.b.close(); process.exit(n === R.length ? 0 : 1);
})();
