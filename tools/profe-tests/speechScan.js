// v341 speech scan: every text the app reads aloud (lessons and guides, Read & Listen, role-plays, decks) is split the way the
// voice splits it (__tagSpeech: Spanish / English pieces) and cleaned the way the voice receives it (__ttsNorm). Anything left
// that a voice would spell out letter by letter or read as a symbol is reported. Usage: node speechScan.js [out.json]
const { chromium, devices } = require("playwright"); const fs = require("fs");
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" })).newPage();
  await p.goto("http://localhost:8766/#inicio"); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => {
    const out = [], seen = new Set(), add = (src, s) => { s = String(s || "").trim(); if (!s || s.length < 2 || seen.has(s)) return; seen.add(s); out.push([src, s]); };
    const walk = (src, v) => { if (typeof v === "string") add(src, v); else if (Array.isArray(v)) v.forEach((x) => walk(src, x)); else if (v && typeof v === "object") Object.entries(v).forEach(([k, x]) => { if (!/^(id|lvl|cat|kind|lay|theme|icon|country|img|src|href|url|type|k|c|a)$/.test(k)) walk(src, x); }); };
    COURSE.forEach((L) => L.units.forEach((u, i) => { const id = L.id + "-u" + (i + 1); ["t", "s", "intro"].forEach((k) => add(id, u[k])); walk(id, u.v); walk(id, u.g); walk(id, u.e); walk(id, u.pit); walk(id, u.d); walk(id, u.dd); }));
    try { ["por-para", "ser-estar"].length; } catch (e) {}
    document.querySelectorAll("a[href^='#guia-']").forEach(() => {});
    (LISTEN || []).forEach((x) => { add("listen:" + x.id, x.t); walk("listen:" + x.id, x.paras); walk("listen:" + x.id, x.gl); });
    ((VOICE && VOICE.speaking) || []).forEach((x) => walk("oral:" + x.id, [x.prompt[0], x.model].concat(x.cues || [], x.asks || [])));
    ((VOICE && VOICE.roleplays) || []).forEach((x) => walk("rp:" + x.id, x.steps));
    Object.entries(VOCAB || {}).forEach(([lv, th]) => th.forEach((t) => walk("deck:" + lv, t.w)));
    const res = []; const CAPS = {}, LEFT = {};
    const bad = [["vs", /\bvs\b\.?/i], ["abbr", /\b(e\.g|i\.e|etc|p\. ?ej|aprox|approx|pág|núm|tel|avda|sing|pl|masc|fem|adj|adv|inf|subj|pret|imp|cond|fut|lit|sth|sb|sust|n\.º|nº)\./i], ["abbr2", /(^|[\s(])(sth|sb|adj|adv|inf|subj|masc|fem|sing|pl)(?=[\s,.)]|$)/i],
      ["slash", /[A-Za-zÁ-úñ]\/[A-Za-zÁ-úñ-]/], ["sym", /[~=×≠*&<>#≈±^\\|]/], ["unit", /\b\d*\s?(min|h|km|kg|cm|mm|ml|m²|seg)\b\.?(?![a-záéíóúñ])/], ["digit-es", null], ["hyphen-suffix", /(^|[\s(,])-[a-záéíóúñ]{1,5}\b/], ["blank", /_{2,}/]];
    out.forEach(([src, s]) => { let parts = []; try { parts = window.__tagSpeech(s); } catch (e) { parts = [[s, true]]; }
      parts.forEach(([piece, es]) => { const t = window.__ttsNorm(piece, es ? "es" : "en");
        bad.forEach(([k, rx]) => { const hit = k === "digit-es" ? es && /\d/.test(t) : rx.test(t); if (hit) { LEFT[k] = (LEFT[k] || 0) + 1; if (res.filter((x) => x.k === k).length < 40) res.push({ k, src, es, said: t.slice(0, 160) }); } });
        (t.match(/\b[A-ZÁÉÍÓÚÑ]{2,}\b/g) || []).forEach((w) => { const key = w + (es ? "·es" : "·en"); CAPS[key] = (CAPS[key] || 0) + 1; }); }); });
    return { n: out.length, LEFT, CAPS: Object.entries(CAPS).sort((a, b) => b[1] - a[1]).slice(0, 80), res };
  });
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(r, null, 1));
  console.log("texts:", r.n, "leftovers:", JSON.stringify(r.LEFT)); console.log("caps:", r.CAPS.map((x) => x.join(" ")).join(", "));
  await b.close(); })();
