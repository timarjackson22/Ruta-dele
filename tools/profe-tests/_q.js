const { open } = require("./h.js");
(async () => { const H = await open(); await H.wait(7000);
  const r = await H.p.evaluate(() => { const out = []; ["a1","a2","b1"].forEach((lv) => { try { (window.__adBank ? window.__adBank(lv) : []).forEach((it) => { if (/Ana tell you|dijo Ana/i.test(it.src + " " + (it.ans||[]).join(" "))) out.push(JSON.stringify(it).slice(0, 400)); }); } catch (e) { out.push("err " + e); } }); return out.join("\n") || "none; adBank hook: " + typeof window.__adBank; });
  console.log(r); await H.close(); })();
