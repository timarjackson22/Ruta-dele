// v330 (S24 vitals 5 Dec 14:18–14:24): the panel mic keeps an open session when a second «listen» for the same answer arrives
// (the whole answer reaches the grader, not only the part after the restart); English digits count as words; today's tasks show
// a slim completion bar at the top (pages and Profe), never on the tab pages. Uses the REAL bridge.js + a simulated recogniser.
const fs = require("fs"), path = require("path");
const { chromium, devices } = require("playwright");
const URL = process.env.URL || "http://localhost:8766/";
const BRIDGE = fs.readFileSync(path.join(__dirname, "../../android/app/src/main/assets/bridge.js"), "utf8");
const SRC = fs.readFileSync(path.join(__dirname, "sSTT.js"), "utf8"); const NATIVE = eval("(" + SRC.slice(SRC.indexOf("const NATIVE = ") + 15, SRC.indexOf("\n};\n", SRC.indexOf("const NATIVE = ")) + 2) + ")");
(async () => { const b = await chromium.launch(); const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok || i == null ? "" : "  " + i)); };
  const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" });
  await c.addInitScript(NATIVE, { offset: 5, seed: 3 }); await c.addInitScript({ content: BRIDGE }); await c.addInitScript(() => { window.__noWin = 1; });
  const p = await c.newPage(); const er = []; p.on("pageerror", (x) => er.push(x.message)); await p.goto(URL + "#practicar"); await p.waitForTimeout(1500);
  // 1) a second listen for the same answer while the learner is talking
  const said = await p.evaluate(async () => { const out = []; const f = (t) => out.push(t); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    window.__listen(f); for (let i = 0; i < 40 && !(window.__nat.cur && window.__nat.cur.ready); i++) await sleep(100);
    window.__hear("nunca desayuno en casa"); await sleep(1500);
    window.__listen(f); // Profe's feedback finished: another listen for the same answer (it aborted the session before v330)
    await sleep(400); window.__nat.cur && (window.__nat.cur.heard = false); window.__hear("en el trabajo"); await sleep(9000); return out; });
  rec("A second «listen» mid-answer keeps the session: the grader gets the whole answer", said.length === 1 && /nunca desayuno en casa/.test(said[0]) && /en el trabajo/.test(said[0]), JSON.stringify(said));
  // 2) English digits
  const en = await p.evaluate(() => { const ck = (s, a) => window.__ad.checkEn(s, { ans: [a], tags: [], dir: "es-en", src: "" }).ok; return { t: ck("I start work at 8:00 and finish at 5:00", "I start work at eight and finish at five."), n: ck("my daughter sleeps 9 hours", "My daughter sleeps nine hours."), bad: ck("I start work at 9:00 and finish at 5:00", "I start work at eight and finish at five.") }; });
  rec("«at 8:00 … at 5:00» = «at eight … at five» (English digits as words)", en.t && en.n, JSON.stringify(en));
  rec("…but «at 9:00» is still wrong", !en.bad, JSON.stringify(en));
  // 3) the completion bar inside a today task
  await p.goto(URL + "#hoy"); await p.waitForTimeout(1500);
  const bar = await p.evaluate(async () => { const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); try { sessionStorage.setItem("rd-hoy", "1"); } catch (e) {}
    const P = window.__hoyPlan(); const id = P.find((x) => !x.done && x.id === "cards") ? "cards" : P.find((x) => !x.done).id;
    location.hash = "#repaso"; await sleep(1200); window.__hoyProg(id, 3, 10); await sleep(300);
    const B = document.getElementById("hoytask"), r = B && B.getBoundingClientRect(), hd = document.querySelector("header").getBoundingClientRect();
    const first = [...document.querySelectorAll("#app *")].find((e) => e.children.length === 0 && e.textContent.trim() && e.getBoundingClientRect().height);
    const page = { txt: B ? B.textContent : "", below: r ? Math.round(r.top - hd.bottom) : null, firstTop: first ? Math.round(first.getBoundingClientRect().top) : 0, bottom: r ? Math.round(r.bottom) : 0, fill: B ? B.querySelector(".hk-bar i").style.width : "" };
    location.hash = "#inicio"; await sleep(900); const tabs = !document.getElementById("hoytask");
    return { page, tabs, id }; });
  rec("In a today task page: a slim bar under the top bar «Today · Step n of N · <task> 3/10», 30 % filled", /Today · Step \d+ of \d+/.test(bar.page.txt) && /3\/10/.test(bar.page.txt) && bar.page.fill === "30%" && Math.abs(bar.page.below) <= 2, JSON.stringify(bar));
  rec("…the page starts below it (nothing hidden)", bar.page.firstTop >= bar.page.bottom - 1, JSON.stringify(bar.page));
  rec("…not on the tab pages (the tracker is there)", bar.tabs, JSON.stringify(bar));
  rec("No page errors", !er.length, er.join(" | "));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await b.close(); process.exit(R.every(Boolean) ? 0 : 1); })();
