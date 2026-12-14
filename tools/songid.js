  /* ==SONGID== Videos › Identify a song (v425; v428: Gemini listens). v428 (learner, 14 Dec: «the title is unlikely to be in a
     random segment of a song… don't need all those options given we've settled on the YouTube key»): the phone records ~10 s
     (getUserMedia → 16 kHz mono WAV, in memory) and Gemini — the learner's own free Gemini key from Profe › Settings › AI
     brain — names up to 3 songs and the words it heard; every suggestion is checked against its real lyrics on LRCLIB. No
     Gemini key: the phone's speech recogniser listens for the words (v427), or a line is typed. ACRCloud is gone.
     Old v425 note: Android app: the phone records ≤ 10 s in memory and asks ACRCloud
     (AndroidSong, the learner's own keys from Videos › Settings, stored only on this phone under «songkeys», never in a
     backup). Then the official video: ACRCloud's YouTube id first, else the YouTube Data API (the learner's key). The
     chosen video opens as a PREVIEW in the normal player (vFind sees window.__songPv; nothing is saved) with Keep /
     Discard. Keep = the normal «My videos» entry; a video already saved opens its entry instead. */
  const SG = { st: "", rid: "", left: 0, lvl: 0, tr: null, cands: [], msg: "", gen: 0, keysOpen: false };
  window.__songPv = null;
  const sgKeys = () => { try { return JSON.parse(localStorage.getItem("songkeys") || "{}") || {}; } catch (e) { return {}; } };
  const sgSaveKeys = (k) => { try { window.lsSet("songkeys", JSON.stringify(k)); } catch (e) {} };
  const sgGemOk = () => { try { return !!(window.__gemHas && window.__gemHas()); } catch (e) { return false; } };
  const sgNorm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\([^)]*\)|\[[^\]]*\]/g, " ").replace(/[^a-z0-9ñ ]+/g, " ").replace(/\s+/g, " ").trim();
  const sgRegion = () => { const m = /-([A-Z]{2})$/.exec(navigator.language || ""); if (m) return m[1]; return ({ "es-PA": "PA", "es-MX": "MX", "es-CO": "CO", "es-ES": "ES" })[S.accent] || ""; };
  const sgLog = (t) => { try { window.__vlog("song", t); } catch (e) {} };
  function sgSaved(id) { return VID_ALL.some((v) => v.yt === id) || vMine().some((v) => v.yt === id); }
  window.__songBtn = () => '<div class="sg-row"><button class="btn sg-open" data-act="sg-open">' + '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg><span>Identify a song</span></button><button class="btn small sg-set" data-act="sg-keys" aria-label="Song identification settings">Settings</button></div>';

  /* ---------- the sheet ---------- */
  function sgSheet() { let el = document.getElementById("sgs"); if (!el) { el = document.createElement("div"); el.id = "sgs"; el.className = "sgs"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Identify a song"); document.body.appendChild(el); } return el; }
  function sgClose() { const el = document.getElementById("sgs"); if (el) el.remove(); document.body.classList.remove("sg-on"); if (SG.st === "listen" || SG.st === "send") sgCancel(true); SG.st = ""; }
  const sgPanel = (body) => '<div class="sgs-back" data-act="sg-close"></div><div class="sgs-card">' + '<button class="sgs-x" data-act="sg-close" aria-label="Close">✕</button>' + body + "</div>";
  function sgDraw() {
    const el = sgSheet(); document.body.classList.add("sg-on"); const t = SG.tr, K = sgKeys();
    let b = "";
    const typeForm = (lbl) => '<form class="sg-paste" id="sg-typed"><label class="sgs-f">' + (lbl || "Or type a line you heard") + '<input id="sg-line" autocapitalize="off" spellcheck="false" placeholder="te quiero más que a mi vida…" value="' + esc(SG.typed || "") + '"></label><button class="btn" type="submit">Find the song</button></form>';
    if (SG.st === "keys") b = '<h2>Song identification settings</h2>' +
      '<p class="sgs-sub">' + (sgGemOk() ? "<b>Gemini listens to the song.</b> It uses the free Gemini key you saved in Profe › Settings › AI brain." : "<b>Tip:</b> add a free Gemini key in Profe › Settings › AI brain and Gemini will recognise the song from the music itself. Without it, the app listens for the sung words.") + "</p>" +
      '<label class="sgs-f">YouTube Data API key <span class="muted">(free)</span><input id="sg-yt" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(K.yt || "") + '"></label>' +
      '<p class="sgs-note">Lets the app find the official video itself. Without it, the app opens a YouTube search and you paste the link. The key stays on this phone (not in backups) and goes only to Google.</p>' +
      '<div class="sgs-btns"><button class="btn primary" data-act="sg-savekeys">Save</button>' + (K.yt ? '<button class="btn" data-act="sg-forget">Forget key</button>' : "") + "</div>" + (SG.msg ? '<p class="sgs-msg" role="status">' + esc(SG.msg) + "</p>" : "");
    else if (SG.st === "type") b = '<h2>Which song is it?</h2><p class="sgs-sub">Type a line you heard and the app will look it up in a free lyrics library.</p>' + typeForm("A line from the song");
    else if (SG.st === "listen") { const lv = Math.max(0.12, SG.lvl / 99); b = '<div class="sg-listen" role="status" aria-live="polite"><div class="sg-ring" style="--lv:' + lv.toFixed(2) + '"><span class="sg-count">' + Math.ceil(SG.left) + '</span></div><h2>Listening…</h2><p class="sgs-sub">' + (SG.mode === "words" ? "Hold the phone near the singing." : "Hold the phone near the music, during a part with singing.") + '</p>' + (SG.mode === "words" ? '<p class="sg-heard" aria-live="polite">' + (SG.heard ? "«" + esc(SG.heard) + "»" : "…") + "</p>" : "") + '</div><div class="sgs-btns"><button class="btn" data-act="sg-cancel">Cancel</button></div>'; }
    else if (SG.st === "send") b = '<div class="sg-listen" role="status" aria-live="polite"><div class="sg-spin" aria-hidden="true"></div><h2>' + (SG.mode === "gem" && !SG.heard ? "Identifying the song…" : "Finding the song…") + '</h2>' + (SG.heard ? '<p class="sg-heard">«' + esc(SG.heard) + '»</p>' : "") + '</div><div class="sgs-btns"><button class="btn" data-act="sg-cancel">Cancel</button></div>';
    else if (SG.st === "fail") b = '<div class="sg-fail" role="alert"><h2>' + esc(SG.msg.h) + '</h2><p class="sgs-sub">' + esc(SG.msg.p) + "</p></div>" + '<div class="sgs-btns">' + (SG.msg.mic ? "" : '<button class="btn primary" data-act="sg-go">Try again</button>') + '<button class="btn" data-act="sg-close">Close</button></div>' + (SG.msg.type || SG.msg.mic ? typeForm() : "");
    else if (SG.st === "unsure" && SG.opts && SG.opts.length) b = '<h2>Is it one of these?</h2>' + (SG.heard ? '<p class="sg-heard">«' + esc(SG.heard) + '»</p>' : "") + SG.opts.map((o, i) => '<button class="sg-opt" data-act="sg-pick" data-i="' + i + '">' + sgSongCard(o) + "</button>").join("") + '<div class="sgs-btns"><button class="btn" data-act="sg-go">Try again</button></div>' + typeForm();
    else if (SG.st === "unsure") b = '<h2>Is it this song?</h2>' + sgSongCard(t) + '<p class="sgs-sub">I\'m not sure of the match.</p><div class="sgs-btns"><button class="btn primary" data-act="sg-yes">Yes, find the video</button><button class="btn" data-act="sg-go">Try again</button></div>';
    else if (SG.st === "search") b = sgSongCard(t) + '<div class="sg-listen" role="status"><div class="sg-spin" aria-hidden="true"></div><p class="sgs-sub">Finding the official video…</p></div>';
    else if (SG.st === "result") {
      const best = SG.cands[0], other = SG.cands.slice(1, 3);
      b = sgSongCard(t) + (best ? sgCandCard(best, true) + (other.length ? '<details class="sgs-more"><summary>Other official versions</summary>' + other.map((c) => sgCandCard(c, false)).join("") + "</details>" : "") :
        '<p class="sgs-note sg-none">' + esc(SG.none || "I couldn't find an official video of this song that plays in the app.") + "</p>" + (t ? '<p class="sgs-btns"><a class="btn" data-act="sg-ytsearch" href="https://www.youtube.com/results?search_query=' + encodeURIComponent((t.artist1 || t.artist) + " " + t.title + " official") + '" target="_blank" rel="noopener">Search YouTube</a></p><p class="sgs-note">Find the official video there, copy its link (Share › Copy link) and paste it below.</p>' : "")) +
        '<form class="sg-paste" id="sg-paste"><label class="sgs-f">' + (best ? "Or paste another YouTube link" : "Paste a YouTube link for this song") + '<input id="sg-link" inputmode="url" autocapitalize="off" spellcheck="false" placeholder="https://youtu.be/…"></label><button class="btn" type="submit">Preview</button></form>' +
        '<div class="sgs-btns"><button class="btn" data-act="sg-go">Identify another song</button></div>';
    }
    el.innerHTML = sgPanel(b);
  }
  const sgSongCard = (t) => !t ? "" : '<div class="sg-song"><span class="sg-note" aria-hidden="true">♪</span><div><b>' + esc(t.title) + "</b><span>" + esc(t.artist) + (t.album ? " · " + esc(t.album) : "") + "</span></div></div>";
  function sgCandCard(c, main) {
    const capTxt = { app: "Captions and translation in the app", lyrics: "Lyrics with translation in the app", player: "Only YouTube's own subtitles", none: "No captions" }[c.cap] || "";
    const warn = c.cap === "player" ? '<p class="sgs-warn">This video only has the subtitles YouTube shows on the video. The app\'s caption window, translation and word tools won\'t work with it.</p>' : c.cap === "none" ? '<p class="sgs-warn">No Spanish captions or lyrics were found for it. You can still watch and listen.</p>' : "";
    const dup = sgSaved(c.id);
    return '<div class="sg-cand' + (main ? " main" : "") + '"><img src="https://i.ytimg.com/vi/' + c.id + '/mqdefault.jpg" alt="" loading="lazy"><div class="sg-ct"><b>' + esc(c.title) + "</b><span>" + esc(c.ch) + " · " + esc(c.kindTxt) + '</span><span class="sg-cap sg-cap-' + c.cap + '">' + capTxt + "</span></div></div>" + warn +
      '<div class="sgs-btns">' + (dup ? '<button class="btn primary" data-act="sg-openex" data-id="' + c.id + '">Already in your videos · Open</button>' : '<button class="btn ' + (main ? "primary" : "") + '" data-act="sg-pv" data-id="' + c.id + '">' + (c.cap === "player" || c.cap === "none" ? "Preview anyway" : "Preview") + "</button>") + "</div>";
  }

  /* ---------- listening and identifying ---------- */
  /* v427 (learner, 14 Dec: «remember the philosophy of this project: no or minimised payments»): the default is FREE — the phone's
     own speech recogniser listens for the sung words and LRCLIB's free lyric search names the song; a line can also be typed.
     v428: when a Gemini key is saved, Gemini listens to the music instead (sgGem). */
  const sgSR = () => window.__SRG || null;
  function sgStart() {
    SG.tr = null; SG.cands = []; SG.none = ""; SG.heard = "";
    if (sgGemOk() && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) return sgGem();
    return sgWords();
  }
  function sgWords() {
    const R = sgSR(); SG.mode = "words";
    if (!R) { SG.st = "type"; SG.msg = ""; sgDraw(); return; }
    try { speechSynthesis.cancel(); } catch (e) {} try { window.__sfxStop && window.__sfxStop(); } catch (e) {} try { if (VP.p && VP.p.pauseVideo) VP.p.pauseVideo(); } catch (e) {}
    const gen = ++SG.gen; let fin = "", part = "", done = false, t0 = Date.now(), r;
    SG.st = "listen"; SG.left = 12; SG.lvl = 0; SG.heard = ""; sgDraw(); sgLog("listening for the words (free)");
    const words = () => (fin + " " + part).trim();
    const show = () => { SG.heard = words(); const h = document.querySelector("#sgs .sg-heard"); if (h) h.textContent = SG.heard ? "«" + SG.heard + "»" : "…"; };
    const stop = (why) => { if (done) return; done = true; clearInterval(SG.tick); try { r && r.stop(); } catch (e) {} if (gen !== SG.gen) return;
      const w = words(); sgLog("heard «" + w + "» (" + why + ")"); if (sgNorm(w).split(" ").filter((x) => x.length > 1).length < 3) { SG.st = "fail"; SG.msg = { type: 1, h: "I couldn't make out the words", p: "Hold the phone near the singing and wait for a part with clear words, or type a line you heard." }; sgDraw(); return; }
      sgLyricSearch(w); };
    try { r = new R(); r.lang = (typeof regLang === "function" ? regLang() : "es-US"); r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
      r.onresult = (e) => { part = ""; for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i][0].transcript; if (e.results[i].isFinal) fin += " " + x; else part += " " + x; } SG.lvl = 70; show(); if (sgNorm(fin).split(" ").length >= 10) stop("enough words"); };
      r.onerror = (e) => { const er = e && e.error; if (er === "not-allowed" || er === "service-not-allowed") { done = true; clearInterval(SG.tick); SG.st = "fail"; SG.msg = { mic: 1, h: "Microphone not allowed", p: "Ruta DELE needs the microphone to hear the song. Allow it, then try again — or type a line you heard." }; sgDraw(); } };
      r.onend = () => { if (!done && Date.now() - t0 < 11500 && gen === SG.gen) { try { r.start(); return; } catch (e) {} } stop("mic ended"); };
      r.start(); } catch (e) { SG.st = "type"; sgDraw(); return; }
    SG.tick = setInterval(() => { if (gen !== SG.gen) { clearInterval(SG.tick); return; } SG.left = Math.max(0, 12 - (Date.now() - t0) / 1000); const c = document.querySelector("#sgs .sg-count"); if (c) c.textContent = String(Math.ceil(SG.left)); if (SG.left <= 0) stop("time"); }, 250);
    SG.stopWords = () => { done = true; clearInterval(SG.tick); try { r && r.abort(); } catch (e) {} };
  }
  /* LRCLIB (free, no key) indexes only titles, artists and albums — not the lyrics (checked in its source, server/src/search_index.rs).
     So: (1) short runs of the words heard are searched as titles (a chorus usually holds the title); (2) if none is confirmed and the
     learner has an AI brain (Gemini's free tier, Claude, the phone's own model), it suggests songs. EVERY candidate is checked against
     its real lyrics from LRCLIB: it counts only if those lyrics hold the words heard, so nothing is guessed. */
  const SG_STOP = new Set("de la el que y a en los las un una por con no se mi tu te me lo le es su al del para como mas pero yo ya si o oh ay eh uh na la la the a and you i to of in it is my me be on oh yeah baby".split(" "));
  function sgVerify(x, hw) { const L = " " + sgNorm(x.plainLyrics || String(x.syncedLyrics || "").replace(/\[[^\]]*\]/g, " ")) + " "; if (L.trim().length < 20) return null; let hit = 0, run = 0, best = 0;
    hw.forEach((h, i) => { if (L.includes(" " + h + " ")) hit++; if (i && L.includes(" " + hw[i - 1] + " " + h + " ")) { run++; best = Math.max(best, run); } else run = 0; });
    const sc = hit / hw.length + best / Math.max(4, hw.length); return hit >= 3 || best >= 2 ? { x, hit, best, sc } : null; }
  function sgWindows(hw) { const isC = (w) => !SG_STOP.has(w) && w.length > 2, rep = {}; hw.forEach((w) => { rep[w] = (rep[w] || 0) + 1; });
    const grams = (n) => { const o = [], seen = new Set(); for (let i = 0; i + n <= hw.length; i++) { const ws = hw.slice(i, i + n), k = ws.join(" "); if (seen.has(k) || !ws.some(isC) || !isC(ws[0]) && !isC(ws[n - 1]) && n > 1) continue; seen.add(k); o.push({ q: k, s: ws.filter(isC).length * 3 + ws.reduce((a, x) => a + (rep[x] > 1 ? 2 : 0), 0) }); } return o.sort((a, b) => b.s - a.s).map((x) => x.q); };
    // single content words (a title is often one or two words: «Corre», «Bonito», «Mi vida»), then 2- and 3-word runs, interleaved; ≤ 12 free requests
    const one = [...new Set(hw.filter(isC))].sort((a, b) => (rep[b] - rep[a]) || (b.length - a.length)), two = grams(2), three = grams(3), out = [];
    for (let i = 0; out.length < 12 && i < 12; i++) [two[i], one[i], three[i]].forEach((q) => { if (q && out.length < 12 && !out.includes(q)) out.push(q); });
    return out; }
  async function sgLyricSearch(w) {
    const gen = ++SG.gen; SG.st = "send"; sgDraw();
    const hw = sgNorm(w).split(" ").filter((x) => x.length > 1);
    let found = [], net = 0, ai = "";
    const add = (list) => (list || []).forEach((x) => { const v = sgVerify(x, hw); if (v && !found.some((y) => y.x.id === x.id)) found.push(v); });
    const good = () => found.some((o) => o.sc >= 0.75);
    try { for (const q of sgWindows(hw)) { const j = await sgJson("https://lrclib.net/api/search?" + new URLSearchParams({ q }), 9000); if (gen !== SG.gen) return; add(j); if (good()) break; } }
    catch (e) { net = 1; }
    if (gen !== SG.gen) return;
    if (!good() && window.__aiSong) { // the learner's own AI brain suggests; LRCLIB's lyrics confirm
      try { SG.st = "send"; const out = await Promise.race([window.__aiSong("You identify songs from a few words of their lyrics, heard by a phone's speech recogniser (some words may be misheard). Answer ONLY one line of JSON: {\"songs\": [{\"title\": \"...\", \"artist\": \"...\"}]} with up to 3 real songs whose lyrics contain these words, most likely first. If you don't know, answer {\"songs\": []}.", "Words heard: «" + w + "»"), new Promise((r) => setTimeout(() => r(""), 25000))]);
        if (gen !== SG.gen) return; const m = /\{[\s\S]*\}/.exec(String(out || "")); const sug = m ? (JSON.parse(m[0]).songs || []).slice(0, 3) : []; ai = sug.length ? "asked" : "none";
        sgLog("AI suggests: " + sug.map((x) => x.title + " · " + x.artist).join(" | "));
        for (const g of sug) { if (!g || !g.title) continue; const j = await sgJson("https://lrclib.net/api/search?" + new URLSearchParams({ track_name: g.title, artist_name: g.artist || "" }), 9000).catch(() => null); if (gen !== SG.gen) return; add(j); }
      } catch (e) { sgLog("AI suggestion failed: " + (e && (e.message || e.code) || e)); }
    }
    sgDone(found, net, ai, gen);
  }
  function sgDone(found, net, ai, gen) {
    if (gen !== SG.gen) return;
    found.sort((a, b) => b.sc - a.sc);
    sgLog("lyrics checked: " + found.slice(0, 3).map((o) => o.x.trackName + " · " + o.x.artistName + " " + o.sc.toFixed(2)).join(" | "));
    const uniq = []; found.forEach((o) => { const k = sgNorm(o.x.trackName) + "|" + sgNorm(o.x.artistName); if (!uniq.some((u) => u.k === k)) uniq.push(Object.assign(o, { k })); });
    if (!uniq.length) { SG.st = "fail";
      SG.msg = net && !ai ? { type: 1, h: "No connection", p: "The phone couldn't reach the free lyrics library (LRCLIB). Check your internet connection and try again." }
        : { type: 1, h: "No match", p: SG.mode === "gem" ? "Gemini couldn't name a song whose lyrics match what it heard. Try again during a part with clear singing, or type a line you heard." : "No song's lyrics held the words I heard." + (sgGemOk() ? " Try a part where the singing is clear, or type a line you heard." : " Try the chorus, or type a line you heard. With a free Gemini key in Profe › Settings › AI brain, Gemini recognises the song from the music itself.") };
      sgDraw(); return; }
    SG.opts = uniq.slice(0, 3).map((o) => sgTr(o.x, Math.round(o.sc * 100)));
    SG.tr = SG.opts[0];
    const sure = !uniq[0].unv && uniq[0].sc >= (SG.mode === "gem" ? 0.5 : 0.75) && (!uniq[1] || uniq[0].sc - uniq[1].sc >= 0.2);
    if (!sure) { SG.st = "unsure"; sgDraw(); return; }
    sgFind();
  }
  const sgTr = (x, score) => ({ title: x.trackName || "", artist: x.artistName || "", artist1: String(x.artistName || "").split(/,| feat\.| ft\.| & | y /i)[0].trim(), album: x.albumName || "", vid: "", isrc: "", dur: Math.round(+x.duration || 0), score, lrc: !!x.syncedLyrics });
  function sgCancel(quiet) { SG.gen++; try { SG.stopWords && SG.stopWords(); } catch (e) {} clearInterval(SG.tick); sgLog("cancelled"); if (!quiet) sgClose(); }
  /* v428: Gemini listens. 10 s from the microphone (getUserMedia, nothing stored), 16 kHz mono WAV, sent with the learner's
     own Gemini key; its suggestions are checked against LRCLIB's lyrics with the words Gemini heard. */
  const SG_SECS0 = 10;
  function sgWav(chunks, rate) { let n = 0; chunks.forEach((c) => (n += c.length)); const f = new Float32Array(n); let o = 0; chunks.forEach((c) => { f.set(c, o); o += c.length; });
    const R = 16000, step = rate / R, m = Math.floor(n / step), pcm = new Int16Array(m);
    for (let i = 0; i < m; i++) { const a = Math.floor(i * step), b = Math.min(n, Math.floor((i + 1) * step)); let s = 0; for (let k = a; k < b; k++) s += f[k]; const v = Math.max(-1, Math.min(1, s / Math.max(1, b - a))); pcm[i] = v < 0 ? v * 0x8000 : v * 0x7fff; }
    const buf = new ArrayBuffer(44 + pcm.length * 2), d = new DataView(buf), w = (o, t) => { for (let i = 0; i < t.length; i++) d.setUint8(o + i, t.charCodeAt(i)); };
    w(0, "RIFF"); d.setUint32(4, 36 + pcm.length * 2, true); w(8, "WAVE"); w(12, "fmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, R, true); d.setUint32(28, R * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, "data"); d.setUint32(40, pcm.length * 2, true);
    new Int16Array(buf, 44).set(pcm); const u = new Uint8Array(buf); let bin = ""; for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(bin); }
  async function sgGem() {
    SG.mode = "gem"; const gen = ++SG.gen; const SG_SECS = window.__sgSecs || SG_SECS0;
    try { speechSynthesis.cancel(); } catch (e) {} try { window.__sfxStop && window.__sfxStop(); } catch (e) {} try { if (window.__micOwned && window.__micOwned() && window.MICG && MICG.cur) MICG.cur.abort(); } catch (e) {} try { if (VP.p && VP.p.pauseVideo) VP.p.pauseVideo(); } catch (e) {}
    let st = null, ac = null; const chunks = []; let done = false;
    const release = () => { try { st && st.getTracks().forEach((t) => t.stop()); } catch (e) {} try { ac && ac.state !== "closed" && ac.close(); } catch (e) {} };
    SG.stopWords = () => { done = true; clearInterval(SG.tick); release(); };
    SG.st = "listen"; SG.left = SG_SECS; SG.lvl = 0; SG.heard = ""; sgDraw();
    try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } }); }
    catch (e) { if (gen !== SG.gen) return; const n = e && e.name; sgLog("mic for the song: " + (n || e));
      if (n === "NotAllowedError" || n === "SecurityError") { SG.st = "fail"; SG.msg = { mic: 1, h: "Microphone not allowed", p: "Ruta DELE needs the microphone to hear the song. Allow it in Android Settings › Apps › Ruta DELE › Permissions, then try again — or type a line you heard." }; sgDraw(); return; }
      return sgWords(); }
    if (gen !== SG.gen) { release(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); const src = ac.createMediaStreamSource(st), pr = ac.createScriptProcessor(4096, 1, 1), mute = ac.createGain(); mute.gain.value = 0;
      pr.onaudioprocess = (ev) => { if (done) return; const x = ev.inputBuffer.getChannelData(0); chunks.push(new Float32Array(x)); let s = 0; for (let i = 0; i < x.length; i += 16) s += x[i] * x[i]; SG.lvl = Math.min(99, Math.sqrt(s / (x.length / 16)) * 400); };
      src.connect(pr); pr.connect(mute); mute.connect(ac.destination); }
    catch (e) { release(); sgLog("recording failed: " + e); return sgWords(); }
    const t0 = Date.now(), rate = ac.sampleRate; SG.st = "listen"; SG.left = SG_SECS; SG.lvl = 0; SG.heard = ""; sgDraw(); sgLog("recording " + SG_SECS + " s for Gemini");
    await new Promise((res) => { SG.tick = setInterval(() => { if (gen !== SG.gen || done) { clearInterval(SG.tick); return res(); } SG.left = Math.max(0, SG_SECS - (Date.now() - t0) / 1000);
      const r = document.querySelector("#sgs .sg-ring"), c = document.querySelector("#sgs .sg-count"); if (r) r.style.setProperty("--lv", Math.max(0.12, SG.lvl / 99).toFixed(2)); if (c) c.textContent = String(Math.ceil(SG.left));
      if (SG.left <= 0) { clearInterval(SG.tick); res(); } }, 200); });
    done = true; release(); if (gen !== SG.gen) return;
    let peak = 0; chunks.forEach((c) => { for (let i = 0; i < c.length; i += 64) peak = Math.max(peak, Math.abs(c[i])); });
    if (peak < 0.01) { SG.st = "fail"; SG.msg = { type: 1, h: "I couldn't hear anything", p: "The microphone picked up silence. Hold the phone closer to the music and try again." }; sgLog("silence (peak " + peak.toFixed(4) + ")"); sgDraw(); return; }
    SG.st = "send"; sgDraw();
    let out = "";
    try { out = await Promise.race([window.__gemAudio(sgWav(chunks, rate), "audio/wav", "This is a few seconds of music recorded with a phone's microphone (there may be noise or talking). Identify the song. Answer ONLY JSON: {\"heard\": \"the sung words you can make out, in the song's language, exactly as sung\", \"songs\": [{\"title\": \"...\", \"artist\": \"...\"}]} — up to 3 real songs, most likely first. Never invent a song: if you are not sure, give fewer or none."), new Promise((r, j) => setTimeout(() => j({ timeout: 1 }), 40000))]); }
    catch (e) { if (gen !== SG.gen) return; sgLog("Gemini failed: " + (e && (e.status || "") + " " + (e.message || (e.timeout ? "timeout" : e.net ? "offline" : "")))); SG.st = "fail";
      const m = String((e && e.message) || "");
      SG.msg = e && e.net ? { h: "No connection", p: "The phone couldn't reach Gemini. Check your internet connection and try again." }
        : e && e.timeout ? { h: "Gemini didn't answer", p: "It took too long. Try again in a moment." }
        : e && e.status === 429 ? { type: 1, h: "Gemini's free limit is used up", p: /day|daily/i.test(m) ? "Your free Gemini requests for today are used up; they reset later. Meanwhile you can type a line you heard." : "Too many requests just now. Wait a minute and try again." }
        : e && (e.status === 400 && /api key/i.test(m) || e.status === 401 || e.status === 403) ? { h: "Gemini refused the key", p: "Check the Gemini key in Profe › Settings › AI brain." }
        : { type: 1, h: "Gemini couldn't do it", p: "Gemini said: " + (m || "an error") .slice(0, 90) + ". Try again, or type a line you heard." };
      sgDraw(); return; }
    if (gen !== SG.gen) return;
    let j = {}; try { const mm = /\{[\s\S]*\}/.exec(String(out || "")); j = mm ? JSON.parse(mm[0]) : {}; } catch (e) {}
    const heard = String(j.heard || "").replace(/\s+/g, " ").trim(), sug = (Array.isArray(j.songs) ? j.songs : []).filter((x) => x && x.title).slice(0, 3);
    SG.heard = heard; sgLog("Gemini heard «" + heard.slice(0, 120) + "» · suggests " + (sug.map((x) => x.title + " · " + x.artist).join(" | ") || "nothing"));
    const hw = sgNorm(heard).split(" ").filter((x) => x.length > 1), found = []; let net = 0;
    for (const g of sug) { let list = null; try { list = await sgJson("https://lrclib.net/api/search?" + new URLSearchParams({ track_name: g.title, artist_name: g.artist || "" }), 9000); } catch (e) { net = 1; }
      if (gen !== SG.gen) return; (list || []).forEach((x) => { if (found.some((y) => y.x.id === x.id)) return; const v = hw.length >= 3 ? sgVerify(x, hw) : null;
        if (v) found.push(v); else if (sgNorm(x.trackName) === sgNorm(g.title) && !found.some((y) => sgNorm(y.x.trackName) === sgNorm(x.trackName))) found.push({ x, hit: 0, best: 0, sc: 0.3, unv: 1 }); }); }
    if (!found.length && hw.length >= 3) { SG.gen--; return sgLyricSearch(heard); } // Gemini's words, the v427 title search
    sgDone(found, net, "asked", gen);
  }

  /* ---------- finding the official video ---------- */
  const SG_BAD = /\b(cover|karaoke|instrumental|reaction|reacci[oó]n|tutorial|how to play|cifra|acordes|chords|remix|slowed|sped ?up|8d|nightcore|parodia|bass boosted|piano version|guitar version|mashup|fan ?made|fanmade|amv|tiktok|1 hour|1 hora|loop)\b/i;
  const SG_LIVE = /\b(live|en vivo|en directo|concierto|concert|unplugged|ac[uú]stic[oa]? (en vivo|live)|desde )\b/i;
  const SG_LABEL = /\b(sony music|universal music|warner music|warner chappell|atlantic records|fonovisa|rimas|la industria|sony latin|umg|emi|capitol|interscope|republic records|columbia|rca|epic records|island records|def jam|wk records|dimelo vi|neon16|aftercluv|machete|discos? fuentes)\b/i;
  function sgKind(title) { const t = title.toLowerCase(); if (/(official (music )?video|video oficial|videoclip|clip oficial|v[ií]deo oficial)/.test(t)) return "mv"; if (/(lyric|letra|lyrics)/.test(t)) return "lyric"; if (/(official audio|audio oficial|\baudio\b|visualizer|visualizador)/.test(t)) return "audio"; return "other"; }
  const SG_KT = { mv: "Official music video", lyric: "Official lyric video", audio: "Official audio", other: "Official upload" };
  function sgScore(v, tr) {
    const sn = v.snippet || {}, title = sn.title || "", ch = sn.channelTitle || "", nt = sgNorm(title), nch = sgNorm(ch), ntr = sgNorm(tr.title), na = sgNorm(tr.artist1 || tr.artist);
    let s = 0, why = [];
    const chN = nch.replace(/ (vevo|topic)$/, "").replace(/vevo$/, "").replace(/ /g, ""), aN = na.replace(/ /g, "");
    const official = !!aN && (chN === aN || chN.startsWith(aN) && chN.length - aN.length < 12 || aN.startsWith(chN) && chN.length >= 5) || SG_LABEL.test(ch);
    if (!official) return null;
    if (ntr && !nt.includes(ntr.slice(0, Math.max(4, Math.min(ntr.length, 24))))) return null; // another song by the same artist
    const kind = / - topic$/i.test(ch) ? "audio" : sgKind(title);
    const trLive = SG_LIVE.test(tr.title) || SG_LIVE.test(tr.album || ""), trRemix = SG_BAD.test(tr.title);
    if (SG_BAD.test(title) && !trRemix) return null;
    if (SG_LIVE.test(title) && !trLive) return null;
    s += { mv: 30, lyric: 22, audio: 16, other: 10 }[kind];
    if (/vevo$/.test(nch) || nch === na) s += 8;
    if (tr.vid && v.id === tr.vid) { s += 25; why.push("linked by ACRCloud"); }
    const sec = sgSecs(v.contentDetails && v.contentDetails.duration); if (tr.dur && sec && Math.abs(sec - tr.dur) > 40) s -= 8;
    return { id: v.id, title, ch, kind, kindTxt: SG_KT[kind], s, sec, ccYt: v.contentDetails && v.contentDetails.caption === "true", cap: "none" };
  }
  const sgSecs = (iso) => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || ""); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
  async function sgJson(url, ms) { const ac = new AbortController(), tm = setTimeout(() => ac.abort(), ms || 9000); try { const r = await fetch(url, { signal: ac.signal }); const j = await r.json().catch(() => null); if (!r.ok) throw Object.assign(new Error((j && j.error && j.error.message) || "HTTP " + r.status), { status: r.status, j }); return j; } finally { clearTimeout(tm); } }
  function sgPlayable(v, region) { const st = v.status || {}, cd = v.contentDetails || {}, rr = cd.regionRestriction || {};
    if (st.embeddable === false || st.privacyStatus && st.privacyStatus !== "public" || st.uploadStatus && st.uploadStatus !== "processed") return false;
    if (cd.contentRating && cd.contentRating.ytRating === "ytAgeRestricted") return false; // age-restricted videos don't play embedded
    if (region && rr.blocked && rr.blocked.includes(region)) return false; if (region && rr.allowed && !rr.allowed.includes(region)) return false; return true; }
  // can the app itself load captions for this video? Android: the caption track (manual or automatic Spanish); everywhere: synced lyrics (LRCLIB)
  function sgCapApp(id) { return new Promise((res) => { if (!window.AndroidCap || !window.AndroidCap.fetch) return res(""); const rid = "q" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); let done = false; const fin = (v) => { if (!done) { done = true; res(v); } };
    window.__acap = window.__acap || { cbs: {}, ev(k, json, err) { const f = this.cbs[k]; delete this.cbs[k]; if (f) f(json, err); } };
    window.__acap.cbs[rid] = (json, err) => { if (err || !json) return fin(""); try { const r = JSON.parse(json); fin(!r.none && r.es && /<text|<p /.test(r.es) ? (r.kind || "asr") : ""); } catch (e) { fin(""); } };
    setTimeout(() => fin(""), 9000); try { window.AndroidCap.fetch(rid, id); } catch (e) { fin(""); } }); }
  async function sgLyrics(tr) { try { const j = await sgJson("https://lrclib.net/api/search?" + new URLSearchParams({ track_name: tr.title, artist_name: tr.artist1 || tr.artist }), 7000); return (j || []).some((x) => x.syncedLyrics && String(x.syncedLyrics).split("\n").length > 4); } catch (e) { return false; } }
  async function sgFind() {
    const gen = ++SG.gen, tr = SG.tr, K = sgKeys(), region = sgRegion(); SG.st = "search"; sgDraw();
    let cands = [], ytErr = "";
    try {
      if (K.yt) {
        const q = (tr.artist1 || tr.artist) + " " + tr.title;
        const sj = await sgJson("https://www.googleapis.com/youtube/v3/search?" + new URLSearchParams({ part: "snippet", type: "video", videoEmbeddable: "true", maxResults: "12", q, key: K.yt }) + (region ? "&regionCode=" + region : ""));
        const ids = (sj.items || []).map((x) => x.id && x.id.videoId).filter(Boolean); if (tr.vid && !ids.includes(tr.vid)) ids.unshift(tr.vid);
        if (ids.length) { const vj = await sgJson("https://www.googleapis.com/youtube/v3/videos?" + new URLSearchParams({ part: "snippet,contentDetails,status", id: ids.join(","), key: K.yt }));
          cands = (vj.items || []).filter((v) => sgPlayable(v, region)).map((v) => sgScore(v, tr)).filter(Boolean); }
      } else if (tr.vid) { // no YouTube key: ACRCloud's own link, if YouTube lets it be embedded (oEmbed answers only for embeddable videos)
        try { const o = await sgJson("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + tr.vid), 7000);
          const v = { id: tr.vid, snippet: { title: o.title, channelTitle: o.author_name }, contentDetails: {}, status: {} }; const c = sgScore(v, tr) || { id: tr.vid, title: o.title, ch: o.author_name, kind: sgKind(o.title), kindTxt: SG_KT[sgKind(o.title)], s: 20 }; cands = [c]; } catch (e) {}
      }
    } catch (e) { ytErr = e.status === 403 ? "YouTube refused the API key (or its daily limit is used up)." : e.status === 400 ? "YouTube didn't accept the API key." : "YouTube couldn't be reached."; sgLog("youtube: " + e.message); }
    if (gen !== SG.gen) return;
    // can the app load captions? lyrics count for every upload of the recording; the caption track is checked per video (best three)
    const lyr = await sgLyrics(tr); if (gen !== SG.gen) return;
    cands.sort((a, b) => b.s - a.s); cands = cands.slice(0, 5);
    for (const c of cands.slice(0, 3)) { const k = await sgCapApp(c.id); if (gen !== SG.gen) return; c.cap = k === "manual" || k === "asr" ? "app" : lyr ? "lyrics" : c.ccYt ? "player" : "none"; c.capK = k; }
    cands.slice(3).forEach((c) => { c.cap = lyr ? "lyrics" : c.ccYt ? "player" : "none"; });
    // prefer: the music video with captions the app can load, then a lyric video / audio that has them, then anything official
    const rank = (c) => ({ app: 3, lyrics: 3, player: 1, none: 0 }[c.cap] || 0) * 100 + (c.capK === "manual" ? 20 : 0) + c.s;
    cands.sort((a, b) => rank(b) - rank(a));
    SG.cands = cands; SG.none = cands.length ? "" : (ytErr ? ytErr + " " : "") + "I couldn't find an official video of «" + tr.title + "» by " + tr.artist + " that plays in the app" + (K.yt ? "." : " without a YouTube key (free — see Settings).");
    sgLog("videos: " + cands.map((c) => c.id + " " + c.kind + " " + c.cap + " " + c.s).join(" | ") || "none");
    SG.st = "result"; sgDraw();
  }

  /* ---------- preview, keep, discard ---------- */
  function sgPreview(id, title, ch) {
    if (!id) return;
    if (sgSaved(id)) { sgClose(); try { coachToast("Already in your videos — opening it."); } catch (e) {} location.hash = "#video-" + id; return; }
    const tr = SG.tr || {}; window.__songPv = { yt: id, t: title || tr.title || "Song", ch: ch || tr.artist || "", artist: tr.artist || "", song: tr.title || "", cat: "musica", lvl: "", note: "Preview · not saved yet", pv: 1, clip: null, q: [], d: { c: [] } };
    sgLog("preview " + id); sgClose(); location.hash = "#video-" + id;
  }
  function sgKeep() {
    const P = window.__songPv; if (!P) return; const id = P.yt;
    if (sgSaved(id)) { window.__songPv = null; sgDecClose(); try { coachToast("Already in your videos — opening it."); } catch (e) {} if (location.hash !== "#video-" + id) location.hash = "#video-" + id; else route(); return; }
    vMine().unshift({ yt: id, t: P.t, ch: P.ch, artist: P.artist, song: P.song, lvl: "", added: Date.now(), mine: 1, cat: "musica" });
    if (P.d && (P.d.c.length || P.d.w || P.d.r)) { S.vid = S.vid || {}; S.vid[id] = P.d; }
    window.__songPv = null; save(); sgLog("kept " + id); sgDecClose(); try { coachToast("Saved to My videos."); } catch (e) {}
    if (location.hash === "#video-" + id) { const bar = document.getElementById("sg-pvbar"); if (bar) bar.remove(); } else location.hash = "#video-" + id;
  }
  function sgDiscard() { const P = window.__songPv; window.__songPv = null; sgDecClose(); sgLog("discarded " + (P ? P.yt : "")); try { coachToast("Preview discarded. Nothing was saved."); } catch (e) {} if (P && location.hash === "#video-" + P.yt) location.hash = "#videos"; else if (/^#video-/.test(location.hash) || location.hash === "#videos") route(); }
  function sgDecide(why) {
    const P = window.__songPv; if (!P) return; let el = document.getElementById("sgdec"); if (el) return;
    el = document.createElement("div"); el.id = "sgdec"; el.className = "sgs"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Keep this video?");
    el.innerHTML = '<div class="sgs-back"></div><div class="sgs-card"><h2>' + (why === "end" ? "Keep this video?" : "Keep the preview?") + '</h2><div class="sg-song"><img class="sg-th" src="https://i.ytimg.com/vi/' + P.yt + '/mqdefault.jpg" alt=""><div><b>' + esc(P.t) + "</b><span>" + esc(P.ch) + '</span></div></div><p class="sgs-sub">Keep adds it to My videos with your caught words. Discard leaves nothing behind.</p><div class="sgs-btns"><button class="btn primary" data-act="sg-keep">Keep</button><button class="btn" data-act="sg-discard">Discard</button></div></div>';
    document.body.appendChild(el); document.body.classList.add("sg-on");
  }
  function sgDecClose() { const el = document.getElementById("sgdec"); if (el) el.remove(); if (!document.getElementById("sgs")) document.body.classList.remove("sg-on"); }
  // the video page: a bar that says it's a preview, with Keep / Discard at any time
  window.__songPage = (id) => { const P = window.__songPv; if (!P || P.yt !== id) return; const pg = document.querySelector(".vpage"); if (!pg || document.getElementById("sg-pvbar")) return;
    pg.insertAdjacentHTML("afterbegin", '<div class="sg-pvbar" id="sg-pvbar" role="region" aria-label="Preview"><span class="sg-pvt"><b>Preview</b> · not saved</span><button class="btn small primary" data-act="sg-keep">Keep</button><button class="btn small" data-act="sg-discard">Discard</button><button class="sg-pvx" data-act="sg-pvclose" aria-label="Close the preview">✕</button></div>'); };
  window.__songEnded = (id) => { const P = window.__songPv; if (P && P.yt === id) setTimeout(() => sgDecide("end"), 400); };
  // leaving the preview page without deciding: ask once on the page you went to
  addEventListener("hashchange", (e) => { const P = window.__songPv; if (!P) return; const from = String(e.oldURL || "").split("#")[1] || "", to = location.hash.slice(1); if (from === "video-" + P.yt && to !== "video-" + P.yt) setTimeout(() => sgDecide("close"), 300); });

  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target.closest("[data-act]"), a = t && t.dataset.act; if (!a || !/^sg-/.test(a)) return; e.preventDefault();
    if (a === "sg-open" || a === "sg-go") sgStart();
    else if (a === "sg-close") sgClose();
    else if (a === "sg-cancel") sgCancel(false);
    else if (a === "sg-keys") { SG.st = "keys"; SG.msg = ""; sgDraw(); }
    else if (a === "sg-savekeys") { const k = sgKeys(); k.yt = ((document.getElementById("sg-yt") || {}).value || "").trim(); delete k.host; delete k.key; delete k.secret; sgSaveKeys(k); SG.msg = k.yt ? "Saved on this phone." : "No key saved."; sgDraw(); }
    else if (a === "sg-forget") { try { localStorage.removeItem("songkeys"); } catch (x) {} SG.msg = "Key removed from this phone."; sgDraw(); }
    else if (a === "sg-yes") sgFind();
    else if (a === "sg-pick") { SG.tr = SG.opts[+t.dataset.i] || SG.tr; sgLog("picked «" + SG.tr.title + "»"); sgFind(); }
    else if (a === "sg-ytsearch") { window.open(t.getAttribute("href"), "_blank", "noopener"); }
    else if (a === "sg-pv") { const c = SG.cands.find((x) => x.id === t.dataset.id) || {}; sgPreview(t.dataset.id, SG.tr && SG.tr.title ? SG.tr.title + " — " + SG.tr.artist : c.title, c.ch); }
    else if (a === "sg-openex") { sgClose(); location.hash = "#video-" + t.dataset.id; }
    else if (a === "sg-keep") sgKeep();
    else if (a === "sg-discard") sgDiscard();
    else if (a === "sg-pvclose") sgDecide("close");
  });
  document.addEventListener("submit", (e) => { if (e.target.id !== "sg-typed") return; e.preventDefault(); const v = ((document.getElementById("sg-line") || {}).value || "").trim(); SG.typed = v; if (sgNorm(v).split(" ").filter((x) => x.length > 1).length < 3) { const f = document.getElementById("sg-line"); if (f) { f.setCustomValidity("Type at least three words of the song."); f.reportValidity(); setTimeout(() => f.setCustomValidity(""), 2500); } return; } SG.mode = "words"; SG.heard = v; sgLog("typed «" + v + "»"); sgLyricSearch(v); });
  document.addEventListener("submit", (e) => { if (e.target.id !== "sg-paste") return; e.preventDefault(); const id = ytId((document.getElementById("sg-link") || {}).value); if (!id) { const f = document.getElementById("sg-link"); if (f) { f.setCustomValidity("That doesn't look like a YouTube link."); f.reportValidity(); setTimeout(() => f.setCustomValidity(""), 2500); } return; } const tr = SG.tr || {}; sgPreview(id, tr.title ? tr.title + " — " + tr.artist : "", tr.artist); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.getElementById("sgs")) sgClose(); });
  window.__sg = { words: sgWords, lyrics: sgLyricSearch, st: () => SG, draw: sgDraw, start: sgStart, gem: sgGem, wav: sgWav, find: sgFind, score: sgScore, preview: sgPreview, keep: sgKeep, discard: sgDiscard, decide: sgDecide, keys: sgKeys };
  /* ==/SONGID== */
