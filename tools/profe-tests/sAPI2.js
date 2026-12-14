// v419 — Gemini and an OpenAI-compatible service as Profe's brain (both stubbed: no key, no cost). Checks what the app sends
// to each (address, key header, model, the call brief, streaming), that the streamed reply is spoken in a call, the labels,
// the fallback to Gemma when Gemini's free daily limit is reached, the settings card (three providers, Test) and that each
// key goes only to its own provider.
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 300))); };
  const H = await open(); const p = H.p; const seen = []; let gmode = "ok";
  p.on("request", (r) => { const u = r.url(); if (/^https:\/\/(api\.|generativelanguage|openrouter)/.test(u)) seen.push({ url: u, headers: r.headers() }); });
  await p.route("https://generativelanguage.googleapis.com/**", async (route) => {
    const req = route.request(), body = JSON.parse(req.postData() || "{}"); seen.push({ gem: 1, url: req.url(), headers: req.headers(), body });
    if (gmode === "day") return route.fulfill({ status: 429, headers: { "content-type": "application/json" }, body: JSON.stringify({ error: { code: 429, status: "RESOURCE_EXHAUSTED", message: "Quota exceeded for metric: generate_content_free_tier_requests, limit: 500, model: gemini-3.6-flash. GenerateRequestsPerDayPerProjectPerModel-FreeTier" } }) });
    const reply = "¡Qué bien! Soy Gemini contestando. ¿Y qué más hiciste?";
    if (/:generateContent/.test(req.url())) return route.fulfill({ status: 200, headers: { "content-type": "application/json" }, body: JSON.stringify({ candidates: [{ content: { role: "model", parts: [{ text: "Hola, soy Gemini." }] } }] }) });
    const sse = reply.split(/(?<=\s)/).map((w) => "data: " + JSON.stringify({ candidates: [{ content: { role: "model", parts: [{ text: w }] } }] }) + "\r\n\r\n").join("");
    await route.fulfill({ status: 200, headers: { "content-type": "text/event-stream" }, body: sse });
  });
  await p.route("https://api.deepseek.com/**", async (route) => {
    const req = route.request(), body = JSON.parse(req.postData() || "{}"); seen.push({ oai: 1, url: req.url(), headers: req.headers(), body });
    const reply = "¡Genial! Soy DeepSeek contestando. ¿Y después qué pasó?";
    if (!body.stream) return route.fulfill({ status: 200, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: JSON.stringify({ choices: [{ message: { role: "assistant", content: "Hola, soy DeepSeek." } }] }) });
    const sse = reply.split(/(?<=\s)/).map((w) => "data: " + JSON.stringify({ choices: [{ delta: { content: w } }] }) + "\n\n").join("") + "data: [DONE]\n\n";
    await route.fulfill({ status: 200, headers: { "content-type": "text/event-stream", "access-control-allow-origin": "*" }, body: sse });
  });
  await p.evaluate(() => { window.__setName("Timar", true); window.__natState = "ready"; });
  const tb = await p.evaluate(() => window.__useCloud("gemini", "AIza-test-gem", { model: "gemini-3.6-flash" }));
  rec("With a Gemini key saved, Profe's brain is the cloud AI", tb === "api", tb);
  rec("Its label is «Gemini 3.6 Flash»", (await p.evaluate(() => window.__aiLabel())) === "Gemini 3.6 Flash", await p.evaluate(() => window.__aiLabel()));
  const said = async (fn, ms) => { const n = (await H.tts()).length; await fn(); await H.wait(ms || 7000); return (await H.tts()).slice(n).map((e) => e.text).join(" "); };
  const listening = () => p.waitForFunction(() => window.__vc.state() === "listening" && window.__R.on, null, { timeout: 30000 });
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(600);
  const chip = await p.evaluate(() => document.getElementById("vc-model").textContent);
  rec("The call's top bar says «powered by Gemini 3.6 Flash»", /powered by Gemini 3\.6 Flash$/.test(chip), chip);
  await H.wait(7000); await listening();
  let s = await said(() => H.say("ayer fui a la playa con mis amigos"), 8000);
  const g = seen.filter((x) => x.gem && /LIVE VIDEO CALL/.test(JSON.stringify(x.body.systemInstruction || ""))).pop();
  rec("A call turn goes to Gemini, streamed, and the reply is spoken", g && /streamGenerateContent\?alt=sse/.test(g.url) && /Soy Gemini contestando/.test(s), (g && g.url) + " | " + s);
  rec("…with the key in x-goog-api-key, the chosen model in the address, the brief as systemInstruction", g && g.headers["x-goog-api-key"] === "AIza-test-gem" && /models\/gemini-3\.6-flash:/.test(g.url) && /Spanish TEACHER/.test(g.body.systemInstruction.parts[0].text), g && g.url);
  rec("…and the conversation as user/model turns starting with the learner", g && g.body.contents[0].role === "user" && g.body.contents.every((c) => c.role === "user" || c.role === "model") && /playa con mis amigos/.test(JSON.stringify(g.body.contents)), g && JSON.stringify(g.body.contents).slice(0, 200));
  // Gemini's free daily limit → Gemma answers the same turn, the banner names Gemini
  gmode = "day"; await listening();
  await H.replies([{ text: "¡Qué interesante! ¿Qué comiste en la playa? [[·]]", delay: 1200 }]);
  s = await said(() => H.say("comimos pescado frito"), 12000);
  const ban = await p.evaluate(() => { const b = document.querySelector("#vcall .vc-banner"); return b && !b.hidden ? b.textContent : ""; });
  rec("Free daily limit → Gemma answers the SAME turn", /Qué comiste en la playa/.test(s), s);
  rec("…and the notice names Gemini and its free limit", /Gemini limit/.test(ban) && /free limit resets later/.test(ban), ban);
  const down = await p.evaluate(() => window.__aiDown());
  rec("…Gemini is paused (limit), not forgotten", down && down.why === "limit", JSON.stringify(down));
  await p.evaluate(() => { const b = document.querySelector('[data-act="vc-end"]'); if (b) b.click(); }); await H.wait(2500);
  // background job through Gemini (non-streamed)
  gmode = "ok"; await p.evaluate(() => window.__aiDownExpire());
  const bg = await p.evaluate(() => window.__cloudCall({ sys: "x", msgs: [{ role: "user", content: "hola" }], max: 100 }).then((t) => t, (e) => "ERR " + JSON.stringify(e)));
  rec("A background job uses Gemini's generateContent", bg === "Hola, soy Gemini.", bg);
  // OpenAI-compatible slot (DeepSeek)
  const tb2 = await p.evaluate(() => window.__useCloud("oai", "sk-ds-test", { pre: "deepseek", base: "https://api.deepseek.com", model: "deepseek-flash" }));
  rec("With DeepSeek saved in the OpenAI-compatible slot, the brain is the cloud AI", tb2 === "api" && (await p.evaluate(() => window.__aiLabel())) === "DeepSeek · deepseek-flash", await p.evaluate(() => window.__aiLabel()));
  await p.evaluate(() => document.querySelector('[data-act="vc-open"]').click()); await H.wait(7500); await listening();
  s = await said(() => H.say("hoy trabajé mucho en la oficina"), 8000);
  const o = seen.filter((x) => x.oai && x.body.stream).pop();
  rec("A call turn goes to …/chat/completions, streamed, and the reply is spoken", o && o.url === "https://api.deepseek.com/chat/completions" && /Soy DeepSeek contestando/.test(s), (o && o.url) + " | " + s);
  rec("…with a Bearer key, the model, and Profe's brief as the first (system) message", o && o.headers.authorization === "Bearer sk-ds-test" && o.body.model === "deepseek-flash" && o.body.messages[0].role === "system" && /LIVE VIDEO CALL/.test(o.body.messages[0].content), o && JSON.stringify({ a: o.headers.authorization, m: o.body.model }));
  await p.evaluate(() => { const b = document.querySelector('[data-act="vc-end"]'); if (b) b.click(); }); await H.wait(2500);
  // settings card
  const card = await p.evaluate(async () => { document.querySelector('[data-act="t-open"]').click(); await new Promise((r) => setTimeout(r, 600)); const sb = document.querySelector('[data-act="t-tab"][data-v="hist"]') || document.querySelector('[data-v="hist"]'); if (sb) sb.click(); await new Promise((r) => setTimeout(r, 600));
    const sel = document.getElementById("pv-engine"); return { opts: sel ? [...sel.options].map((x) => x.value + (x.disabled ? "-" : "")).join(",") : "", gk: !!document.getElementById("t-gkey"), ok: !!document.getElementById("t-okey"), pre: !!document.getElementById("pv-oaipre"), tests: document.querySelectorAll('[data-act="t-aitest"]').length, sel: sel ? sel.value : "" }; });
  rec("Settings › AI brain offers the phone, Claude, Gemini and the other AI (only those with a key enabled)", card.opts === "auto,claude-,gemini,oai" && card.sel === "oai", JSON.stringify(card));
  rec("…with a key box for Gemini and for the other AI, a service picker, and a Test button for each", card.gk && card.ok && card.pre && card.tests === 3, JSON.stringify(card));
  const tr = await p.evaluate(async () => { document.querySelector('[data-act="t-aitest"][data-p="gemini"]').click(); await new Promise((r) => setTimeout(r, 1500)); return document.getElementById("t-aitest-gemini").textContent; });
  rec("«Test» checks the key and shows the answer", /^✓ Works/.test(tr) && /Gemini/.test(tr), tr);
  // switching brains from the menu
  const sw = await p.evaluate(() => { const sel = document.getElementById("pv-engine"); sel.value = "gemini"; sel.dispatchEvent(new Event("change", { bubbles: true })); return window.__aiLabel(); });
  rec("Picking Gemini in «Use» switches the brain", sw === "Gemini 3.6 Flash", sw);
  // keys never cross providers
  const bad = seen.filter((x) => (x.headers["x-goog-api-key"] && !/generativelanguage/.test(x.url)) || (/sk-ds-test/.test(x.headers.authorization || "") && !/deepseek/.test(x.url)) || (/generativelanguage/.test(x.url) && /sk-ds/.test(JSON.stringify(x.headers))));
  rec("Each key went only to its own provider", seen.length > 3 && bad.length === 0, JSON.stringify(bad).slice(0, 200));
  const leaks = await p.evaluate(() => Object.keys(localStorage).filter((k) => !/tutor/.test(k) && /AIza-test-gem|sk-ds-test/.test(String(localStorage.getItem(k)))));
  rec("The keys are stored only in Profe's own settings", leaks.length === 0, leaks.join(","));
  const ok = R.filter(Boolean).length; console.log(ok === R.length ? "ALL " + R.length + " PASS" : (R.length - ok) + " FAILED of " + R.length);
  await H.close(); process.exit(ok === R.length ? 0 : 1);
})().catch((e) => { console.log("CRASH", e.message); process.exit(1); });
