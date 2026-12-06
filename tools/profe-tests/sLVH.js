// v344 (S24: «Lessons as a path/roadmap with each level a milestone — see the beginning and end of each, open the lessons
// from the topic, label things the way the DELE does; ‹ Profe should say where it takes you; the water effect calmer»).
const { chromium, devices } = require("playwright");
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage();
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  const R = []; const rec = (n, ok, i) => { R.push(ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + i)); };
  const go = async (h) => { await p.evaluate((h) => { location.hash = h; }, h); await p.waitForTimeout(1300); };
  await p.goto("http://localhost:8766/#inicio"); await p.waitForTimeout(1200); await go("#curso");
  const M = await p.evaluate(() => [...document.querySelectorAll(".rm-lv")].map((s) => ({ id: s.id, head: s.querySelector(".rm-ht b").textContent.trim(),
    st: [...s.querySelectorAll(".rm-st a")].map((a) => a.getAttribute("href")), tests: [...s.querySelectorAll(".rm-tests li")].map((x) => x.textContent), chips: [...s.querySelectorAll(".rm-chip")].map((a) => a.getAttribute("href")) })));
  const C = await p.evaluate(() => COURSE.map((l) => ({ id: l.id, n: l.units.length, tests: l.exam.tests.map((t) => t.n) })));
  const NAMES = { a1: "Acceso", a2: "Plataforma", b1: "Umbral", b2: "Avanzado", c1: "Dominio operativo eficaz", c2: "Maestría" };
  rec("one route: six milestones, each named as the Instituto Cervantes names it (DELE A1 Acceso … DELE C2 Maestría)", M.length === 6 && M.every((m, i) => m.head === "DELE " + C[i].id.toUpperCase() + " " + NAMES[C[i].id]), JSON.stringify(M.map((m) => m.head)));
  rec("every unit is a station that opens that lesson", M.every((m, i) => m.st.length === C[i].n && m.st.every((h, k) => h === "#" + C[i].id + "-u" + (k + 1))), JSON.stringify(M.map((m) => m.st.length)));
  rec("each milestone ends at its DELE exam with its pruebas by their official names, and links to guide, mock, full exams, vocabulary, flashcards", M.every((m, i) => JSON.stringify(m.tests) === JSON.stringify(C[i].tests) && m.chips.join() === ["-exam", "-mock", "-examenes", "-vocab", "-cards"].map((x) => "#" + C[i].id + x).join()), JSON.stringify(M[0].tests));
  const now = await p.evaluate(() => { const n = document.querySelector(".rm-st.now"); return n ? { h: n.querySelector("a").getAttribute("href"), go: n.querySelector(".rm-go").textContent } : null; });
  rec("the station you are on is marked with Start / Continue", now && /^#a1-u\d+$/.test(now.h) && /Start|Continue/.test(now.go), JSON.stringify(now));
  const fit = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  rec("nothing runs off the side on a phone", fit, "");
  const stick = await p.evaluate(async () => { const s = document.getElementById("rm-a2"); scrollTo(0, s.querySelector(".rm-st:nth-child(3)").getBoundingClientRect().top + scrollY - 200); await new Promise((r) => setTimeout(r, 400));
    const h = s.querySelector(".rm-head").getBoundingClientRect(), top = document.querySelector("header.top").getBoundingClientRect(); return { h: h.top, top: top.bottom }; });
  rec("while you scroll through a level its header stays pinned under the top bar", Math.abs(stick.h - stick.top) <= 2, JSON.stringify(stick));
  await go("#b1"); const lv = await p.evaluate(() => ({ h: location.hash, top: document.getElementById("rm-b1").getBoundingClientRect().top }));
  rec("the old level page (#b1) opens the route at DELE B1", lv.h === "#curso" && lv.top >= 0 && lv.top < 200, JSON.stringify(lv));
  await go("#a2-u3"); const bk = await p.evaluate(() => { const b = document.getElementById("nb-back"); return { lab: b.textContent.trim(), href: b.getAttribute("href") }; });
  await p.evaluate(() => document.getElementById("nb-back").click()); await p.waitForTimeout(1300);
  const back = await p.evaluate(() => { const a = document.querySelector('[data-rmu="a2-u3"]').getBoundingClientRect(); return { h: location.hash, y: a.top, vis: a.top > 60 && a.bottom < innerHeight - 90 }; });
  rec("a lesson's back button says «Lessons» and returns to its own station on the route", bk.lab === "Lessons" && back.h === "#curso" && back.vis, JSON.stringify([bk, back]));
  const lab = async (h) => { await go(h); await p.evaluate(() => document.querySelector(".tutor-fab").click()); await p.waitForTimeout(800); const t = await p.evaluate(() => document.querySelector("#tutor .tbrand b").textContent.trim()); await p.evaluate(() => document.querySelector('#tutor [data-act="t-close"]').click()); await p.waitForTimeout(400); return t; };
  const l1 = await lab("#inicio"), l2 = await lab("#curso"), l3 = await lab("#practicar");
  rec("Profe's back button names the screen it returns to (Home, Lessons, Practice)", l1 === "Home" && l2 === "Lessons" && l3 === "Practice", [l1, l2, l3].join(" | "));
  const bg = async () => p.evaluate(() => { const i = document.querySelector("#liquid-bg i"); const cs = i ? getComputedStyle(i) : null; return { calm: document.body.classList.contains("calm-hub"), op: cs ? +cs.opacity : null, dur: cs ? cs.animationDuration : "" }; });
  await go("#curso"); const h1 = await bg(); await go("#a1-vocab"); const h3 = await bg(); await go("#inicio"); const h4 = await bg();
  rec("Lessons and its level pages use a calmer water effect (fainter, slower); Home keeps its own", h1.calm && h3.calm && !h4.calm && h1.op < 0.5 && h4.op > h1.op && parseFloat(h1.dur) >= 60, JSON.stringify([h1, h3, h4]));
  rec("no page errors", !errs.length, errs.join(" | "));
  const ok = R.every(Boolean); console.log(ok ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED"); await b.close(); process.exit(ok ? 0 : 1); })();
