// v323 item-writer check (S24: «Plural of lápiz: lápi___es» under «Type the stressed syllable…»): every Mastery question in
// every unit and guide shows ONE instruction that fits it — never a vague «Write the answer», never another task's instruction.
const { chromium, devices } = require("playwright");
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage();
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto("http://localhost:8766/#inicio"); await p.waitForTimeout(1500);
  const guides = await p.evaluate(() => [...new Set([...document.querySelectorAll("a[href^='#guia-']")].map((a) => a.getAttribute("href").slice(1)))]);
  const routes = []; ["a1","a2","b1","b2","c1","c2"].forEach((l) => { for (let i = 1; i <= 12; i++) routes.push(l + "-u" + i); }); routes.push(...guides);
  const all = [];
  for (const r of routes) { await p.evaluate((r) => { location.hash = "#" + r; }, r); await p.waitForTimeout(700);
    const got = await p.evaluate(async (r) => { if (!document.getElementById("runner")) { window.__lf && window.__lf.mOpen && window.__lf.mOpen(); await new Promise((z) => setTimeout(z, 250)); }
      const R = document.getElementById("runner"); if (!R) return null; const go = R.querySelector('[data-act="px-start"], [data-act="px-go"], .btn.primary'); go && go.click(); await new Promise((z) => setTimeout(z, 150));
      const PX = window.__pv.px(); if (!PX) return null; const es = /^(b2|c1|c2)-/.test(r);
      return PX.items.map((it) => ({ r, t: it.t, q: String(it.q), ins: window.__pxIns(it, PX.instr, es), xi: PX.instr || "" })); }, r);
    if (got) all.push(...got); }
  const R = []; const rec = (name, ok, info) => { R.push(ok); console.log((ok ? "PASS " : "FAIL ") + name + (ok ? "" : "  " + info)); };
  const vague = all.filter((x) => /^(Write the answer|Escribe la respuesta)$/.test(x.ins));
  rec("every question has a specific instruction (" + all.length + " questions, " + routes.length + " units and guides)", all.length > 3000 && !vague.length, vague.slice(0, 5).map((x) => x.r + ": " + x.q).join(" | "));
  const borrowed = all.filter((x) => x.t === "x" && /_{2,}/.test(x.q) && x.ins === x.xi && /stressed syllable|in Spanish words/i.test(x.xi));
  rec("no fill-in question shows a set instruction meant for another task (stressed syllable, numbers in words)", !borrowed.length, borrowed.slice(0, 5).map((x) => x.r + ": " + x.q + " → " + x.ins).join(" | "));
  const lap = all.find((x) => /^Plural of «?lápiz»?: lápi_{2,}es/.test(x.q));
  rec("«Plural of lápiz: lápi___es» asks for the missing letter", lap && /missing letter/i.test(lap.ins), JSON.stringify(lap));
  const hint = all.filter((x) => x.t === "x" && /_{2,}/.test(x.q) && /\([^)]+\)/.test(x.q) && !/brackets|paréntesis/.test(x.ins) && !/[A-Za-zÁ-ÿ]_{2,}|_{2,}[A-Za-zÁ-ÿ]/.test(x.q) && x.ins === x.xi && /\b(hay|gusta|estar \+ gerund|doler)\b/.test(x.xi));
  rec("a question with a hint in brackets is not told to use a list of words it can't use", !hint.length, hint.slice(0, 4).map((x) => x.r + ": " + x.q).join(" | "));
  const tr = all.filter((x) => x.t === "tr" && /^(Translate into English|Traduce al inglés)$/.test(x.ins) && /\b(the|you|I|we|my|your|is|are|do)\b/.test(x.q.replace(/\([^)]*\)/g, "")));
  rec("English sentences are «Translate into Spanish» (accented names such as Chitré don't flip it)", !tr.length, tr.slice(0, 4).map((x) => x.r + ": " + x.q).join(" | "));
  const esLv = all.filter((x) => /^(b2|c1|c2)-/.test(x.r) && /^(Fill in the blank|Choose the right option|Translate into|Find the mistake)/.test(x.ins));
  rec("from B2 the instructions are in Spanish, as in the DELE", !esLv.length, esLv.slice(0, 4).map((x) => x.r + ": " + x.ins).join(" | "));
  rec("no page errors", !errs.length, errs.slice(0, 3).join(" | "));
  const ok = R.every(Boolean); console.log(ok ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await b.close(); process.exit(ok ? 0 : 1); })();
