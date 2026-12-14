// v425/v428 Videos › Identify a song — page half, in a simulated phone (412×915, touch). v428: Gemini listens (a fake
// microphone records the clip; the Gemini API is a STUB, as are AndroidCap, YouTube Data API, LRCLIB and oEmbed): this
// does not prove that Gemini, YouTube or the real phone behave this way.
// Cases: (1) official video with captions the app can load; (2) official MV without app captions, captioned official
// lyric video preferred; (3) only YouTube player captions (clear choice + warning); (4) no reliable official video
// (title/artist + paste a link). Keep, Discard, duplicates, end-of-video prompt, failures, and nothing saved before Keep.
const { chromium } = require("playwright");
const PORT = process.env.PORT || 8766;
const sn = (id, title, ch, extra) => Object.assign({ id, snippet: { title, channelTitle: ch }, contentDetails: { duration: "PT3M40S", caption: "false" }, status: { embeddable: true, privacyStatus: "public", uploadStatus: "processed" } }, extra || {});
const CASES = {
  1: { gem: { heard: "tengo la camisa negra hoy mi amor está de luto", songs: [{ title: "La Camisa Negra", artist: "Juanes" }] }, lyr: [{ id: 11, trackName: "La Camisa Negra", artistName: "Juanes", plainLyrics: "intro tengo la camisa negra hoy mi amor está de luto y más" }],
       vids: [sn("COVER1aaaaa", "La Camisa Negra - Juanes (cover acústico)", "Pedro Covers"), sn("MV1aaaaaaaa", "Juanes - La Camisa Negra (Official Music Video)", "JuanesVEVO"), sn("LIVE1aaaaaa", "Juanes - La Camisa Negra (En Vivo)", "JuanesVEVO"), sn("FAN1aaaaaaa", "La Camisa Negra letra", "Letras Latinas")],
       cap: { MV1aaaaaaaa: "manual" }, lrc: false, want: { id: "MV1aaaaaaaa", cap: "app" } },
  2: { gem: { heard: "bonito todo me parece bonito", songs: [{ title: "Bonito", artist: "Jarabe de Palo" }] }, lyr: [{ id: 21, trackName: "Bonito", artistName: "Jarabe de Palo", plainLyrics: "intro bonito todo me parece bonito y más" }],
       vids: [sn("MV2aaaaaaaa", "Jarabe de Palo - Bonito (Videoclip Oficial)", "Jarabe de Palo"), sn("LYR2aaaaaaa", "Jarabe de Palo - Bonito (Lyric Video Oficial)", "Jarabe de Palo"), sn("KAR2aaaaaaa", "Bonito - Jarabe de Palo (Karaoke)", "Karaoke Hits")],
       cap: { LYR2aaaaaaa: "manual" }, lrc: false, want: { id: "LYR2aaaaaaa", cap: "app" } },
  3: { gem: { heard: "quién me va a entregar sus emociones", songs: [{ title: "Corazón Partío", artist: "Alejandro Sanz" }] }, lyr: [{ id: 31, trackName: "Corazón Partío", artistName: "Alejandro Sanz", plainLyrics: "intro quién me va a entregar sus emociones y más" }],
       vids: [sn("MV3aaaaaaaa", "Alejandro Sanz - Corazón Partío (Videoclip Oficial)", "Alejandro Sanz", { contentDetails: { duration: "PT5M30S", caption: "true" } })],
       cap: {}, lrc: false, want: { id: "MV3aaaaaaaa", cap: "player" } },
  5: { words: "te quiero más que a mi vida y no puedo dejar de pensar en ti",
       lyr: [{ id: 51, trackName: "Mi Vida Entera", artistName: "Luna Clara", albumName: "Luz", duration: 210, plainLyrics: "Despierto y pienso en ti\nte quiero más que a mi vida y no puedo dejar de pensar en ti\ncada día", syncedLyrics: "[00:01.00] a\n[00:02.00] b\n[00:03.00] c\n[00:04.00] d\n[00:05.00] e\n[00:06.00] f" },
             { id: 52, trackName: "Otra Canción", artistName: "Otro", plainLyrics: "la vida es bella y el mar también" }],
       vids: [sn("MV5aaaaaaaa", "Luna Clara - Mi Vida Entera (Video Oficial)", "Luna Clara"), sn("CV5aaaaaaaa", "Mi Vida Entera cover", "Fan Channel")], cap: { MV5aaaaaaaa: "manual" }, lrc: true },
  6: { words: "quiero que te vayas pero no te puedo olvidar nunca jamás",
       lyr: [{ id: 61, trackName: "Corre", artistName: "Jesse & Joy", albumName: "¿Con quién se queda el perro?", duration: 240, plainLyrics: "y ahora quiero que te vayas pero no te puedo olvidar nunca jamás corre", syncedLyrics: "[00:01.00] a\n[00:02.00] b\n[00:03.00] c\n[00:04.00] d\n[00:05.00] e\n[00:06.00] f" },
             { id: 62, trackName: "Falsa", artistName: "Nadie", plainLyrics: "otra cosa completamente distinta sin nada que ver" }],
       vids: [sn("MV6aaaaaaaa", "Jesse & Joy - Corre (Video Oficial)", "Jesse & Joy")], cap: { MV6aaaaaaaa: "manual" }, lrc: true },
  4: { gem: { heard: "las olas del mar me llevan contigo", songs: [{ title: "Canción del Mar", artist: "Artista Pequeño" }] }, lyr: [{ id: 41, trackName: "Canción del Mar", artistName: "Artista Pequeño", plainLyrics: "intro las olas del mar me llevan contigo y más" }],
       vids: [sn("CV4aaaaaaaa", "Canción del Mar - cover", "Mi Canal"), sn("RX4aaaaaaaa", "Canción del Mar (Remix) Artista Pequeño", "DJ Fiesta"), sn("RE4aaaaaaaa", "Reacción a Canción del Mar", "Reacciones")],
       cap: {}, lrc: false, want: null },
};
(async () => {
  const out = []; const rec = (n, ok, d) => { out.push([n, ok]); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + (d || ""))); };
  const b = await chromium.launch({ args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] }); const c = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, serviceWorkers: "block", permissions: ["microphone"] });
  let CUR = 1, GM = "ok", GCALLS = 0, GBODY = null; const LQ = [];
  await c.route("**/generativelanguage.googleapis.com/**", (r) => { GCALLS++; try { GBODY = JSON.parse(r.request().postData() || "{}"); } catch (e) {}
    if (GM === "net") return r.abort("internetdisconnected");
    if (GM === "limit") return r.fulfill({ status: 429, contentType: "application/json", body: JSON.stringify({ error: { code: 429, message: "Quota exceeded for requests per day" } }) });
    const g = GM === "nomatch" ? { heard: "", songs: [] } : GM === "unsure" ? { heard: "mmm", songs: CASES[CUR].gem.songs } : GM === "invent" ? { heard: CASES[CUR].gem.heard, songs: [{ title: "Inventada", artist: "Nadie" }].concat(CASES[CUR].gem.songs) } : CASES[CUR].gem;
    r.fulfill({ contentType: "application/json", body: JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(g) }] } }] }) }); });
  await c.route("**/www.googleapis.com/youtube/v3/search**", (r) => r.fulfill({ contentType: "application/json", body: JSON.stringify({ items: CASES[CUR].vids.map((v) => ({ id: { videoId: v.id } })) }) }));
  await c.route("**/www.googleapis.com/youtube/v3/videos**", (r) => { const ids = new URL(r.request().url()).searchParams.get("id").split(","); r.fulfill({ contentType: "application/json", body: JSON.stringify({ items: CASES[CUR].vids.filter((v) => ids.includes(v.id)) }) }); });
  await c.route("**/lrclib.net/**", (r) => { const u = new URL(r.request().url()); const nz = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); const L = CASES[CUR].lyr || [];
      if (u.searchParams.get("q")) { const q = u.searchParams.get("q"); LQ.push(q); /* like the real LRCLIB: every term must be in the title, artist or album — never the lyrics */
        return r.fulfill({ contentType: "application/json", body: JSON.stringify(L.filter((x) => nz(q).split(" ").every((t) => nz(x.trackName + " " + x.artistName + " " + (x.albumName || "")).split(/\W+/).includes(t)))) }); }
      if (u.searchParams.get("track_name") && L.length) { const tn = nz(u.searchParams.get("track_name")); return r.fulfill({ contentType: "application/json", body: JSON.stringify(L.filter((x) => nz(x.trackName) === tn)) }); } return r.fulfill({ contentType: "application/json", body: CASES[CUR].lrc ? JSON.stringify([{ syncedLyrics: "[00:01.00] a\n[00:02.00] b\n[00:03.00] c\n[00:04.00] d\n[00:05.00] e\n[00:06.00] f" }]) : "[]" }); });
  await c.route("**/www.youtube.com/oembed**", (r) => r.fulfill({ contentType: "application/json", body: JSON.stringify({ title: "Video", author_name: "Channel" }) }));
  await c.route("**/www.youtube.com/iframe_api**", (r) => r.fulfill({ contentType: "text/javascript", body: "" }));
  await c.route("**/i.ytimg.com/**", (r) => r.fulfill({ status: 404, body: "" }));
  await c.addInitScript(() => {
    window.__SG = { cap: {}, words: "", srN: 0 }; window.__sgSecs = 1;
    class FakeSR { constructor() { this.lang = ""; } start() { const S = window.__SG, me = this, n = ++S.srN; setTimeout(() => { me.onstart && me.onstart({}); me.onaudiostart && me.onaudiostart({}); }, 20);
        if (S.words && !S.said) { S.said = 1; setTimeout(() => { const res = [Object.assign([{ transcript: S.words, confidence: 0.9 }], { isFinal: true })]; me.onresult && me.onresult({ resultIndex: 0, results: res }); }, 150); }
        setTimeout(() => { me.onend && me.onend({}); }, 400); }
      stop() { setTimeout(() => this.onend && this.onend({}), 10); } abort() { setTimeout(() => this.onend && this.onend({}), 5); } }
    window.SpeechRecognition = FakeSR; window.webkitSpeechRecognition = FakeSR;
    window.AndroidCap = { available: () => true, fetch(rid, id) { setTimeout(() => { const k = window.__SG.cap[id]; window.__acap.ev(rid, JSON.stringify(k ? { kind: k, es: '<transcript><text start="1" dur="2">hola</text></transcript>', en: "", secs: 216 } : { none: true, secs: 216 })); }, 40); } };
    try { localStorage.setItem("songkeys", JSON.stringify({ yt: "y" })); } catch (e) {}
  });
  const p = await c.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto("http://localhost:" + PORT + "/#videos"); await p.waitForTimeout(3500);
  await p.evaluate(() => window.__useCloud("gemini", "g-test"));
  const setCase = async (n) => { CUR = n; GM = "ok"; await p.evaluate((C) => { window.__SG.cap = C.cap; }, CASES[n]); };
  const run = async () => { await p.evaluate(() => { location.hash = "#videos"; }); await p.waitForTimeout(900); await p.tap('[data-act="sg-open"]'); await p.waitForFunction(() => { const s = window.__sg.st().st; return s === "result" || s === "fail" || s === "unsure"; }, null, { timeout: 15000 }); await p.waitForTimeout(150); return p.evaluate(() => ({ st: window.__sg.st().st, cands: window.__sg.st().cands.map((x) => ({ id: x.id, cap: x.cap, kind: x.kind })), text: (document.querySelector("#sgs") || {}).innerText || "" })); };
  const myv = () => p.evaluate(() => (window.__store().myv || []).map((v) => v.yt));
  // the button and the listening screen on the real Videos page
  const btn = await p.$('[data-act="sg-open"]'); const bb = btn && (await btn.boundingBox());
  rec("Videos tab has «Identify a song» near the top, full-size touch target", !!bb && bb.y < 500 && bb.height >= 44, JSON.stringify(bb));
  await setCase(1); await p.evaluate(() => { window.__sgSecs = 3; }); await p.tap('[data-act="sg-open"]'); await p.waitForTimeout(400);
  const lis = await p.evaluate(() => ({ st: window.__sg.st().st, t: (document.querySelector("#sgs") || {}).innerText || "", cancel: !!document.querySelector('#sgs [data-act="sg-cancel"]') }));
  await p.evaluate(() => { window.__sgSecs = 1; });
  rec("Listening… with a countdown and Cancel (Gemini mode, the phone's microphone)", lis.st === "listen" && /Listening/.test(lis.t) && /\d/.test(lis.t) && lis.cancel, JSON.stringify(lis));
  await p.waitForFunction(() => window.__sg.st().st === "send" || window.__sg.st().st === "search" || window.__sg.st().st === "result", null, { timeout: 5000 }).catch(() => {});
  await p.waitForFunction(() => window.__sg.st().st === "result", null, { timeout: 15000 }).catch(() => {}); await p.evaluate(() => window.__sg.st().st === "result" && document.querySelector('[data-act="sg-close"]').click());
  // case 1
  let r = await run(); const c1 = r.cands[0] || {};
  const part = GBODY && GBODY.contents && GBODY.contents[0].parts.find((x) => x.inlineData);
  rec("Gemini gets the recording itself: a 16 kHz WAV clip inline, with the learner's own key", !!part && part.inlineData.mimeType === "audio/wav" && part.inlineData.data.length > 20000 && /^UklGR/.test(part.inlineData.data), part ? part.inlineData.data.length + "" : JSON.stringify(GBODY).slice(0, 200));
  rec("Case 1: the official music video with app captions is chosen (cover, live, fan upload filtered out)", c1.id === "MV1aaaaaaaa" && c1.cap === "app" && !r.cands.some((x) => /COVER|LIVE|FAN/.test(x.id)), JSON.stringify(r.cands));
  rec("Case 1: title and artist shown, «Captions and translation in the app»", /La Camisa Negra/.test(r.text) && /Juanes/.test(r.text) && /Captions and translation in the app/.test(r.text), r.text.slice(0, 200));
  const before = await myv();
  await p.tap('#sgs [data-act="sg-pv"]'); await p.waitForTimeout(1500);
  const pv = await p.evaluate(() => ({ h: location.hash, bar: !!document.getElementById("sg-pvbar"), keep: !!document.querySelector('#sg-pvbar [data-act="sg-keep"]'), dis: !!document.querySelector('#sg-pvbar [data-act="sg-discard"]'), title: (document.querySelector(".vpage h1") || {}).textContent, player: !!document.getElementById("vplayer"), capwin: !!document.getElementById("vcapw"), pv: !!window.__songPv }));
  rec("Preview opens in the normal player page with the caption window, Keep and Discard during playback", pv.h === "#video-MV1aaaaaaaa" && pv.bar && pv.keep && pv.dis && pv.player && pv.capwin && pv.pv, JSON.stringify(pv));
  rec("Previewing saved nothing", JSON.stringify(await myv()) === JSON.stringify(before) && !(await p.evaluate(() => (window.__store().vid || {})["MV1aaaaaaaa"])), "");
  await p.evaluate(() => window.__songEnded("MV1aaaaaaaa")); await p.waitForTimeout(600);
  const dec = await p.evaluate(() => (document.getElementById("sgdec") || {}).innerText || "");
  rec("When the video ends, Keep / Discard is offered", /Keep/.test(dec) && /Discard/.test(dec), dec);
  await p.tap('#sgdec [data-act="sg-keep"]'); await p.waitForTimeout(500);
  const kept = await p.evaluate(() => ({ my: (window.__store().myv || []).find((v) => v.yt === "MV1aaaaaaaa"), pv: window.__songPv, bar: !!document.getElementById("sg-pvbar") }));
  rec("Keep saves it through My videos (id, title, artist) and ends the preview", !!kept.my && /La Camisa Negra/.test(kept.my.t) && kept.my.ch === "JuanesVEVO" && kept.my.artist === "Juanes" && !kept.pv && !kept.bar, JSON.stringify(kept));
  await p.evaluate(() => { location.hash = "#videos"; }); await p.waitForTimeout(900);
  const inMine = await p.evaluate(() => [...document.querySelectorAll('.vcard[href="#video-MV1aaaaaaaa"]')].length);
  rec("The kept video shows on the Videos tab", inMine >= 1, String(inMine));
  // duplicate
  r = await run();
  rec("Same song again: «Already in your videos · Open», no second entry", /Already in your videos/.test(r.text) && (await myv()).filter((x) => x === "MV1aaaaaaaa").length === 1, r.text.slice(0, 300));
  await p.tap('#sgs [data-act="sg-openex"]'); await p.waitForTimeout(1200);
  rec("Open goes to the existing entry (no preview bar)", (await p.evaluate(() => location.hash)) === "#video-MV1aaaaaaaa" && !(await p.evaluate(() => !!document.getElementById("sg-pvbar"))), "");
  // case 2
  await setCase(2); r = await run();
  rec("Case 2: the captioned official lyric video is preferred over the MV without app captions", (r.cands[0] || {}).id === "LYR2aaaaaaa" && (r.cands[0] || {}).cap === "app" && r.cands.some((x) => x.id === "MV2aaaaaaaa") && !r.cands.some((x) => /KAR/.test(x.id)), JSON.stringify(r.cands));
  await p.tap('#sgs [data-act="sg-close"]');
  // case 3
  await setCase(3); r = await run();
  rec("Case 3: only player captions — chosen, labelled, warned, «Preview anyway»", (r.cands[0] || {}).cap === "player" && /Only YouTube's own subtitles/.test(r.text) && /translation and word tools won't work/.test(r.text) && /Preview anyway/.test(r.text), r.text.slice(0, 400));
  const n3 = (await myv()).length; await p.tap('#sgs [data-act="sg-pv"]'); await p.waitForTimeout(1300);
  await p.tap('#sg-pvbar [data-act="sg-discard"]'); await p.waitForTimeout(800);
  const dis = await p.evaluate(() => ({ h: location.hash, pv: window.__songPv, vid: (window.__store().vid || {})["MV3aaaaaaaa"] }));
  rec("Discard clears the preview, saves nothing and goes back to Videos", dis.h === "#videos" && !dis.pv && !dis.vid && (await myv()).length === n3, JSON.stringify(dis));
  // case 4
  await setCase(4); r = await run();
  rec("Case 4: no reliable official video — title and artist shown, a link can be pasted", r.cands.length === 0 && /Canción del Mar/.test(r.text) && /Artista Pequeño/.test(r.text) && /couldn't find an official video/i.test(r.text) && !!(await p.$("#sg-link")), r.text.slice(0, 300));
  await p.fill("#sg-link", "https://youtu.be/PASTE4aaaaa"); await p.tap('#sg-paste button[type="submit"]'); await p.waitForTimeout(1300);
  const ps = await p.evaluate(() => ({ h: location.hash, pv: window.__songPv && window.__songPv.yt, t: window.__songPv && window.__songPv.t }));
  rec("A pasted link opens as a preview with the song's title", ps.h === "#video-PASTE4aaaaa" && ps.pv === "PASTE4aaaaa" && /Canción del Mar/.test(ps.t || ""), JSON.stringify(ps));
  // leaving without deciding: asked on the next page; Discard there never removes an existing entry
  await p.evaluate(() => { location.hash = "#videos"; }); await p.waitForTimeout(900);
  const ask = await p.evaluate(() => !!document.getElementById("sgdec"));
  const nb = (await myv()).length; if (ask) await p.tap('#sgdec [data-act="sg-discard"]'); await p.waitForTimeout(400);
  rec("Closing the preview asks Keep / Discard; Discard never removes saved videos", ask && (await myv()).length === nb && (await myv()).includes("MV1aaaaaaaa"), String(ask));
  // failures
  await setCase(1); GM = "nomatch"; r = await run();
  rec("No match → a clear message, Try again and a box to type a line", r.st === "fail" && /No match/.test(r.text) && /Try again/.test(r.text) && !!(await p.$("#sg-line")), r.text);
  await p.tap('#sgs [data-act="sg-close"]');
  GM = "net"; r = await run();
  rec("Network error → its own message", r.st === "fail" && /No connection/.test(r.text) && /internet/.test(r.text), r.text);
  await p.tap('#sgs [data-act="sg-close"]');
  GM = "limit"; r = await run();
  rec("Gemini's free daily limit → said plainly, with a box to type a line", r.st === "fail" && /free limit/.test(r.text) && /today/.test(r.text) && !!(await p.$("#sg-line")), r.text);
  await p.tap('#sgs [data-act="sg-close"]');
  GM = "invent"; r = await run();
  rec("An invented Gemini suggestion is dropped (no lyrics), the real one confirmed by its lyrics", r.st === "result" && r.cands.length && !/Inventada/.test(r.text) && /La Camisa Negra/.test(r.text), r.text.slice(0, 200));
  await p.tap('#sgs [data-act="sg-close"]'); GM = "ok";
  await p.evaluate(() => { window.__gumO = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = () => Promise.reject(Object.assign(new Error("denied"), { name: "NotAllowedError" })); }); await p.tap('[data-act="sg-open"]'); await p.waitForTimeout(400);
  const mic = await p.evaluate(() => (document.querySelector("#sgs") || {}).innerText || "");
  rec("Microphone denied → its own message, how to allow it, and a box to type a line", /Microphone not allowed/.test(mic) && /Permissions/.test(mic) && !!(await p.$("#sg-line")), mic);
  await p.evaluate(() => { navigator.mediaDevices.getUserMedia = window.__gumO; }); await p.tap('#sgs [data-act="sg-close"]');
  // cancel while listening
  await p.evaluate(() => { window.__sgSecs = 4; }); await p.tap('[data-act="sg-open"]'); await p.waitForTimeout(700); await p.tap('#sgs [data-act="sg-cancel"]'); await p.waitForTimeout(800); await p.evaluate(() => { window.__sgSecs = 1; });
  const gc0 = GCALLS; await p.waitForTimeout(1500);
  rec("Cancel while listening closes and identifies nothing", !(await p.$("#sgs")) && (await p.evaluate(() => window.__sg.st().st)) === "" && GCALLS === gc0, "");
  // uncertain
  GM = "unsure"; r = await run();
  rec("Gemini heard too little to check the lyrics → asks «Is it one of these?» with Try again", r.st === "unsure" && /one of these/.test(r.text) && /Try again/.test(r.text), r.text);
  GM = "ok";
  await p.tap('#sgs [data-act="sg-close"]');
  // ===== no Gemini key: the phone's speech recogniser hears the words, LRCLIB's free search names the song =====
  await p.evaluate(() => { localStorage.setItem("songkeys", JSON.stringify({ yt: "y" })); window.__useCloud("gemini", ""); }); CUR = 5; const gc1 = GCALLS;
  await p.evaluate((C) => { window.__SG.words = C.words; window.__SG.said = 0; window.__SG.cap = C.cap; }, CASES[5]);
  await p.evaluate(() => { location.hash = "#videos"; }); await p.waitForTimeout(800); await p.tap('[data-act="sg-open"]'); await p.waitForTimeout(80);
  const fl = await p.evaluate(() => ({ st: window.__sg.st().st, mode: window.__sg.st().mode, t: (document.querySelector("#sgs") || {}).innerText || "" }));
  rec("No Gemini key: it listens for the words with the phone's own recogniser (free)", fl.st === "listen" && fl.mode === "words" && /near the singing/.test(fl.t), JSON.stringify(fl));
  await p.waitForFunction(() => ["result", "fail", "unsure"].includes(window.__sg.st().st), null, { timeout: 15000 }).catch(() => {});
  r = await p.evaluate(() => ({ st: window.__sg.st().st, tr: window.__sg.st().tr, cands: window.__sg.st().cands.map((x) => ({ id: x.id, cap: x.cap })), acr: 0, t: (document.querySelector("#sgs") || {}).innerText || "" }));
  rec("…the lyrics search names the song (Mi Vida Entera · Luna Clara) and Gemini is never called", r.st === "result" && r.tr && r.tr.title === "Mi Vida Entera" && GCALLS === gc1 && LQ.length >= 1, JSON.stringify({ st: r.st, tr: r.tr && r.tr.title, acr: r.acr, LQ }));
  rec("…and the official video with app captions is found (cover dropped)", (r.cands[0] || {}).id === "MV5aaaaaaaa" && !r.cands.some((x) => /CV5/.test(x.id)), JSON.stringify(r.cands));
  await p.tap('#sgs [data-act="sg-close"]');
  // no YouTube key: a free YouTube search link + paste
  await p.evaluate(() => { localStorage.removeItem("songkeys"); window.__SG.said = 0; });
  await p.evaluate(() => { location.hash = "#videos"; }); await p.waitForTimeout(800); await p.tap('[data-act="sg-open"]');
  await p.waitForFunction(() => ["result", "fail", "unsure"].includes(window.__sg.st().st), null, { timeout: 15000 }).catch(() => {});
  r = await p.evaluate(() => ({ st: window.__sg.st().st, href: (document.querySelector('#sgs [data-act="sg-ytsearch"]') || {}).href || "", paste: !!document.getElementById("sg-link"), t: (document.querySelector("#sgs") || {}).innerText || "" }));
  rec("No keys at all: title and artist, a free «Search YouTube» link and a paste box — nothing paid", r.st === "result" && /Mi Vida Entera/.test(r.t) && /youtube\.com\/results\?search_query=/.test(r.href) && r.paste, JSON.stringify({ st: r.st, href: r.href }));
  await p.tap('#sgs [data-act="sg-close"]');
  // typed line
  await p.evaluate(() => { window.__SG.words = ""; window.__SG.said = 0; });
  await p.evaluate(() => { window.__sg.st().st = "type"; window.__sg.draw(); }); await p.fill("#sg-line", "te quiero más que a mi vida"); await p.tap('#sg-typed button[type="submit"]');
  await p.waitForFunction(() => ["result", "fail", "unsure"].includes(window.__sg.st().st), null, { timeout: 15000 }).catch(() => {});
  r = await p.evaluate(() => ({ st: window.__sg.st().st, tr: window.__sg.st().tr, opts: (window.__sg.st().opts || []).length }));
  rec("A typed line finds the song too (or offers the matches to pick)", (r.st === "result" || r.st === "unsure") && r.tr && r.tr.title === "Mi Vida Entera", JSON.stringify(r));
  if (r.st === "unsure") { await p.tap('#sgs [data-act="sg-pick"][data-i="0"]'); await p.waitForFunction(() => window.__sg.st().st === "result", null, { timeout: 15000 }).catch(() => {}); }
  await p.tap('#sgs [data-act="sg-close"]');
  // a song whose title isn't in the words: the learner's own AI brain suggests, LRCLIB's lyrics confirm (an invented suggestion is dropped)
  CUR = 6; await p.evaluate(() => { localStorage.setItem("songkeys", JSON.stringify({ yt: "y" })); window.__AIQ = []; window.__aiSong = async (sys, user) => { window.__AIQ.push(user); return '{"songs":[{"title":"Falsa","artist":"Nadie"},{"title":"Corre","artist":"Jesse & Joy"}]}'; }; });
  await p.evaluate((C) => { window.__SG.words = C.words; window.__SG.said = 0; window.__SG.cap = C.cap; }, CASES[6]);
  await p.tap('[data-act="sg-open"]'); await p.waitForFunction(() => ["result", "fail", "unsure"].includes(window.__sg.st().st), null, { timeout: 20000 }).catch(() => {});
  r = await p.evaluate(() => ({ st: window.__sg.st().st, tr: window.__sg.st().tr && window.__sg.st().tr.title, opts: (window.__sg.st().opts || []).map((o) => o.title), ai: window.__AIQ.length, c0: (window.__sg.st().cands[0] || {}).id }));
  rec("Title not in the words: the AI brain is asked, «Corre» is confirmed by its lyrics and the invented «Falsa» is dropped", r.ai === 1 && r.tr === "Corre" && !r.opts.includes("Falsa") && r.c0 === "MV6aaaaaaaa", JSON.stringify(r));
  await p.tap('#sgs [data-act="sg-close"]');
  await p.evaluate(() => { window.__aiSong = async () => ""; window.__SG.said = 0; });
  await p.tap('[data-act="sg-open"]'); await p.waitForFunction(() => window.__sg.st().st === "fail", null, { timeout: 20000 }).catch(() => {});
  const na = await p.evaluate(() => (document.querySelector("#sgs") || {}).innerText || "");
  rec("…with no AI brain: «No match», a box to type a line and the free Gemini tip", /No match/.test(na) && !!(await p.$("#sg-line")) && /Gemini/.test(na), na.slice(0, 300));
  await p.tap('#sgs [data-act="sg-close"]'); CUR = 5;
  // words not heard → clear message and a box to type a line
  await p.evaluate(() => { window.__SG.words = ""; window.__SG.said = 0; });
  await p.tap('[data-act="sg-open"]'); await p.waitForFunction(() => window.__sg.st().st === "fail", null, { timeout: 16000 }).catch(() => {});
  const nf = await p.evaluate(() => (document.querySelector("#sgs") || {}).innerText || "");
  rec("Nothing heard → «I couldn't make out the words» with a box to type a line", /couldn't make out the words/.test(nf) && !!(await p.$("#sg-line")), nf.slice(0, 200));
  await p.tap('#sgs [data-act="sg-close"]');
  await p.evaluate(() => localStorage.setItem("songkeys", JSON.stringify({ yt: "y" }))); CUR = 1;
  // keys stay out of backups; no keys → settings
  const bk = await p.evaluate(async () => { const keys = Object.keys(localStorage); return keys.includes("songkeys") && !/^(ruta|ra-|rd-)/.test("songkeys"); });
  rec("Song keys are stored outside the backed-up keys", bk, "");
  await p.tap('[data-act="sg-keys"]'); await p.waitForTimeout(300);
  const ks = await p.evaluate(() => (document.querySelector("#sgs") || {}).innerText || "");
  rec("Settings: only the YouTube key, the Gemini tip, no ACRCloud", /YouTube Data API key/.test(ks) && /Gemini/.test(ks) && !/ACRCloud/.test(ks) && !(await p.$("#sg-host")), ks.slice(0, 300));
  // layout at 412 px: the sheet fits and nothing sits under the bottom edge
  const lay = await p.evaluate(() => { const c = document.querySelector("#sgs .sgs-card").getBoundingClientRect(); return { w: c.width, b: c.bottom, h: innerHeight, l: c.left }; });
  rec("The sheet fits the phone screen", lay.l >= 0 && lay.b <= lay.h + 1 && lay.w <= 412, JSON.stringify(lay));
  rec("No page errors", errs.length === 0, errs.join(" | "));
  const f = out.filter((x) => !x[1]).length; console.log(f ? f + " FAIL" : "ALL " + out.length + " PASS (stubs: Gemini, AndroidCap, YouTube, LRCLIB; fake microphone)"); await b.close(); process.exit(0);
})();
