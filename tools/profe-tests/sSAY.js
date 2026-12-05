// v324 (S24: «not picking up my voice» on Check yourself › Say it): the mic says «One moment…» until the phone opens it, then
// «Listening…»; when nothing is heard (or the mic is blocked) it says so plainly instead of silently going back to blue.
const { chromium, devices } = require("playwright");
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage();
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript(() => { window.__mode = "silent";
    class FR { constructor() { this.lang = ""; } start() { const m = window.__mode; setTimeout(() => { if (m === "blocked") { this.onerror && this.onerror({ error: "not-allowed" }); this.onend && this.onend(); return; } this.onstart && this.onstart();
        window.__opened = 1; setTimeout(() => { if (m === "say") this.onresult && this.onresult({ results: [[{ transcript: "tu libro está aquí" }]] }); else this.onerror && this.onerror({ error: "no-speech" }); this.onend && this.onend(); }, 900); }, 400); }
      stop() { this.onend && this.onend(); } abort() { this.stop(); } }
    window.SpeechRecognition = window.webkitSpeechRecognition = FR; });
  await p.goto("http://localhost:8766/#inicio"); await p.waitForTimeout(1500);
  const R = []; const rec = (n, ok, i) => { R.push(ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + i)); };
  const run = async (mode) => p.evaluate(async (mode) => { window.__mode = mode; location.hash = "#drill"; await new Promise((z) => setTimeout(z, 300));
    window.__sk.embed({ type: "say", s: ["Tu libro está aquí.", "Your book is here."], lvl: "a1", src: "a1-u2" }, { done: () => {}, head: () => "" }); await new Promise((z) => setTimeout(z, 200));
    const st = () => ((document.querySelector(".sk-mstate") || {}).textContent || ""); document.querySelector("[data-act='sk-mic']").click(); await new Promise((z) => setTimeout(z, 150));
    const a = st(); await new Promise((z) => setTimeout(z, 500)); const b2 = st(); for (let i = 0; i < 30 && /One moment|Listening/.test(st()); i++) await new Promise((z) => setTimeout(z, 200)); const c = st(); const res = !!document.querySelector(".drfb, .sk-res, .dr-sheet, body.dr-sheet .drbody");
    return { a, b: b2, c, heard: (document.getElementById("app").innerText.match(/You said: «[^»]*»/) || [""])[0], res, sheet: document.body.classList.contains("dr-sheet") }; }, mode);
  const s1 = await run("silent"); rec("while opening: «One moment… opening the mic»; open: «Listening… speak now»", /One moment/.test(s1.a) && /Listening/.test(s1.b), JSON.stringify(s1));
  rec("nothing heard: «I didn't hear anything… wait until it turns green»", /didn.t hear anything/.test(s1.c), JSON.stringify(s1));
  const s2 = await run("blocked"); rec("blocked mic: says how to allow it", /blocked/.test(s2.c), JSON.stringify(s2));
  const s3 = await run("say"); rec("speaking the sentence is heard and checked", s3.sheet && !/didn.t hear/.test(s3.c), JSON.stringify(s3));
  await p.waitForTimeout(1500); const vit = await p.evaluate(() => { try { return (localStorage.getItem("ruta-vitals") || "").match(/drill say: [^"\\]*/g) || []; } catch (e) { return []; } });
  rec("each try is in Session vitals (start, mic open, nothing heard / heard)", vit.some((x) => /start/.test(x)) && vit.some((x) => /nothing heard/.test(x)) && vit.some((x) => /heard «/.test(x)), JSON.stringify(vit.slice(-6)));
  rec("no page errors", !errs.length, errs.join(" | "));
  const ok = R.every(Boolean); console.log(ok ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED"); await b.close(); process.exit(ok ? 0 : 1); })();
