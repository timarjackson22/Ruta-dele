// v338 — S24 Session vitals 5 Dec 20:46–20:49: (1) «network» errors from the phone's recogniser made the panel mic just stop
// («panel mic → nothing», four times); now one quiet retry, then a clear message. (2) the phone resent the start of the sentence
// after a pause («estoy» + «estoy tomando una» → «estoy estoy tomando una»); now said once.
const { chromium, devices } = require("playwright");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 300))); };
  const b = await chromium.launch(); const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" });
  await c.addInitScript(() => { window.__noWin = 1; window.__plan = []; window.__starts = 0;
    // a fake recogniser: each start takes the next step of window.__plan ("net" = network error after opening; [chunks] = finals)
    class FakeSR { constructor() { this.lang = "es-US"; } start() { const me = this, step = window.__plan[window.__starts++] || "net"; setTimeout(() => { me.onstart && me.onstart({});
        if (step === "net") setTimeout(() => { me.onerror && me.onerror({ error: "network" }); me.onend && me.onend({}); }, 120);
        else { const all = []; step.forEach((t, k) => setTimeout(() => { all.push(t); const res = all.map((x) => Object.assign([{ transcript: x }], { isFinal: true })); me.onresult && me.onresult({ results: res, resultIndex: res.length - 1 }); if (k === step.length - 1) setTimeout(() => { me.onend && me.onend({}); }, 150); }, 80 * (k + 1))); } }, 40); }
      stop() { this.onend && this.onend({}); } abort() { } }
    window.SpeechRecognition = FakeSR; window.webkitSpeechRecognition = FakeSR; });
  const p = await c.newPage(); const er = []; p.on("pageerror", (e) => er.push(e.message));
  await p.goto("http://localhost:8766/#inicio"); await p.waitForTimeout(2500);
  const J = await p.evaluate(() => [__micJoin(["estoy", "estoy tomando una", "con profe"]), __micJoin(["Cada día yo", "foco en educación"]), __micJoin(["quiero ir a la", "a la playa mañana"]), __micJoin(["sí", "sí"]), __micJoin(["no sé", "no sé si puedo"])]);
  rec("Repeated chunks are said once: «estoy tomando una con profe», «quiero ir a la playa mañana»; different chunks are kept", J[0] === "estoy tomando una con profe" && J[1] === "Cada día yo foco en educación" && J[2] === "quiero ir a la playa mañana" && J[3] === "sí" && J[4] === "no sé si puedo", JSON.stringify(J));
  await p.evaluate(() => document.querySelector('[data-act="t-open"]').click()); await p.waitForTimeout(800);
  await p.evaluate(() => { window.__plan = [["x"]]; window.__wb.start({ mode: "list", id: "oso" }); }); await p.waitForTimeout(1500); // a practice screen (it has the live line)
  // network once, then the learner is heard
  await p.evaluate(() => { window.__plan = ["net", ["estoy", "estoy tomando una", "conversación con Profe"]]; window.__starts = 0; window.__got = null; window.__listen((t) => (window.__got = t)); });
  await p.waitForTimeout(6500);
  const r1 = await p.evaluate(() => ({ got: window.__got, starts: window.__starts }));
  rec("A network error is retried quietly, and the answer then arrives whole and without the repeat", r1.starts === 2 && r1.got === "estoy tomando una conversación con Profe", JSON.stringify(r1));
  // network twice: the learner is told
  await p.evaluate(() => { window.__plan = ["net", "net"]; window.__starts = 0; window.__got = null; window.__listen((t) => (window.__got = t)); });
  await p.waitForTimeout(5000);
  const r2 = await p.evaluate(() => ({ got: window.__got, starts: window.__starts, live: (document.getElementById("t-live") || {}).textContent || "" }));
  rec("Again and again: at most one retry by the page (plus the mic guard's own), then a clear message (network, check the connection, or type)", r2.starts <= 4 && !r2.got && /couldn't reach the internet/.test(r2.live) && /type your answer/.test(r2.live), JSON.stringify(r2));
  console.log(er.length ? "page errors: " + er.join(" | ") : "no page errors");
  const n = R.filter(Boolean).length; console.log(n === R.length ? "ALL " + n + " PASS" : n + "/" + R.length + " passed"); await b.close(); process.exit(n === R.length ? 0 : 1);
})();
