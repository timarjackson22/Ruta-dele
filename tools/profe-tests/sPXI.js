// v322 (S24 screenshot: «hablo» under «Write the answer»): a Mastery item with no blank shows its section's instruction
// («Type the stressed syllable of each word (e.g. casa → ca)»), never a bare «Write the answer».
const { chromium, devices } = require("playwright");
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage();
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto("http://localhost:8766/#a1-u1"); await p.waitForTimeout(2500);
  const r = await p.evaluate(async () => { window.__lf && window.__lf.mOpen && window.__lf.mOpen(); await new Promise((r) => setTimeout(r, 400));
    const go = document.querySelector('#runner [data-act="px-start"], #runner [data-act="px-go"], #runner .btn.primary'); go && go.click(); await new Promise((r) => setTimeout(r, 500));
    const PX = window.__pv.px(); if (!PX) return { err: "no runner" }; const k = PX.order.findIndex((i) => PX.items[i].t === "x" && !/_{2,}|…/.test(PX.items[i].q)); if (k < 0) return { err: "no item without blank" };
    PX.i = k; PX.phase = "q"; const R = document.getElementById("runner"); window.__pv.px().i = k; document.querySelector("#runner") && (typeof window.__pxRender === "function" ? window.__pxRender() : 0);
    return { head: (R.querySelector(".pxtype") || {}).textContent || "", q: (R.querySelector(".pxq, .pxbig, h3") || {}).textContent || "" }; });
  const ok = r && /stressed syllable/.test(r.head) && !/^\s*\S*\s*Write the answer\s*$/.test(r.head);
  console.log((ok ? "PASS" : "FAIL") + " an item with no blank shows its section's instruction: " + JSON.stringify(r)); const e2 = !errs.length; console.log((e2 ? "PASS" : "FAIL") + " no page errors " + errs.join(" | "));
  console.log(ok && e2 ? "ALL 2 PASS" : "FAILED"); await b.close(); process.exit(ok && e2 ? 0 : 1); })();
