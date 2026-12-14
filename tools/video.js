  /* ===================== videos: watch Spanish and practise with it (tools/VIDEO_BRIEF.md) ===================== */
  const VID_START = [], VID_ALL = []; // VID_ALL: every library video, so a link or history entry to a hidden one still opens
  // the library: short clips (4 minutes at most) of native speakers, by type and estimated level; IDs found by web search (tools/VIDEO_LIBRARY_BRIEF.md)
  const VCATS = [["elegidos", "Your picks", "Elegidos por ti"], ["dele", "DELE exam guides", "Guía del DELE"], ["dialogos", "Everyday dialogues", "Diálogos"], ["entrevistas", "Interviews", "Entrevistas"], ["noticias", "News", "Noticias"], ["tiempo", "Weather", "El tiempo"], ["deportes", "Sports", "Deportes"], ["musica", "Music", "Música"], ["podcasts", "Podcasts", "Pódcasts"]];
  const VCL = Object.fromEntries(VCATS.map((c) => [c[0], c]));
  const VCLIP = 240;
  // 18 Nov 2026: the library is rationed to the best two per category (all music stays; sports keeps a live radio call).
  // The others stay listed below but hidden: add an ID here to bring one back.
  const VID_KEEP = new Set([
    "1zhIqQ0SV88", "tFy4phJyzI8",   // DELE: what the exam is; how it's marked (every level)
    "W0LLExzov2A", "YrTVB8lKutI",   // dialogues: a restaurant (A1); real-life situations (B1)
    "ot5L3fIl0z0", "LdRsZ1adZWw",   // interviews: street interviews in Mexico (B1); Joan Manuel Serrat, BBC Mundo (C1)
    "nGX4VZk0d-w", "tjmp1fEk9d4",   // news: News in Slow Spanish (B1); DW bulletin (C1)
    "glKFJ74Htn4", "v2Ph5hBmqYA",   // weather: Panama weekend (TVN); Spain today
    "8czkkbTwNBA", "Qks54-LEYDs",   // sports: the Clásico goals called live on the radio; Clásico highlights with commentary
    "guadxMv8RI8", "4Ppi4Aqptn0",   // podcasts: Duolingo episode 1 (A2); Spanishland, how I learned Spanish (B1)
    "BVdngsy95mY",                  // your picks: added at the learner's request (9 Dec 2026); title and channel are read on the phone
  ]);
  [
    // what each level's DELE exam contains (checked embeddable; shown in full, not clipped)
    // videos the learner asked for: the title and channel come from YouTube on the phone (vFillTitles), the level is left open
    ["BVdngsy95mY", "elegidos", "", "", "", "Added at your request."],
    ["1zhIqQ0SV88", "dele", "A1", "¿Qué es el DELE? (A1 and up)", "a por el DELE", "What the DELE is, how the papers work at every level and how to prepare: the best overview for A1, where no A1-only guide was found."],
    ["UnwIOx-qTHU", "dele", "A2", "DELE A2: estructura completa, tiempos y pruebas", "a por el DELE", "The four papers of DELE A2, their tasks and timing, explained."],
    ["i1Srwh2Jza0", "dele", "B1", "DELE B1: estructura completa, tiempos y evaluación", "a por el DELE", "Every DELE B1 paper, the timing and how it is marked."],
    ["fkRLpWCg6nk", "dele", "B2", "Cómo es el examen DELE B2", "Linguatua", "DELE B2: structure, duration and scoring."],
    ["BaIJbViW3L4", "dele", "C1", "Todo sobre el examen DELE C1", "a por el DELE", "DELE C1 papers, timing and assessment."],
    ["CQoEcy23ovw", "dele", "C2", "Estructura del examen DELE C2", "a por el DELE", "How the DELE C2 exam is organised: its three tests and their tasks."],
    ["tFy4phJyzI8", "dele", "B1", "¿Cómo se corrige el DELE? (all levels)", "a por el DELE", "How the DELE is marked and what you need for APTO, at every level."],
    ["W0LLExzov2A", "dialogos", "A1", "En el restaurante", "Language Freak", "A short, easy conversation in a restaurant: ordering, asking and paying."],
    ["3DWcMCxBN24", "dialogos", "A1", "Conversaciones en el restaurante", "Español Rápido", "Several short restaurant conversations for beginners."],
    ["cBgiQ2l8U2g", "dialogos", "A2", "Pedir comida como un nativo", "Talk Español", "A real conversation ordering food, the way natives say it."],
    ["V_yTqrC-Zyk", "dialogos", "A2", "Situaciones cotidianas", "Aprende Español", "Everyday situations acted out in Spanish."],
    ["YrTVB8lKutI", "dialogos", "B1", "Conversar en situaciones de la vida real", "SaySpanish", "Real-life situations: what people actually say."],
    ["LdRsZ1adZWw", "entrevistas", "C1", "Joan Manuel Serrat: «Todo pasa muy deprisa»", "BBC News Mundo", "A sit-down interview with the Catalan singer-songwriter about time, memory and his career (first 4 minutes)."],
    ["WLXiu-qp8Lw", "entrevistas", "B1", "¿Es cara Barcelona?", "Easy Spanish", "People in Barcelona talk about the cost of living."],
    ["XOlmCZFK5FA", "entrevistas", "C1", "Entrevista a Fito Páez", "BBC News Mundo", "The Argentine musician in conversation with BBC Mundo (first 4 minutes)."],
    ["ot5L3fIl0z0", "entrevistas", "B1", "¿Cuál es el mejor lugar para vivir?", "Easy Spanish", "Street interviews in Mexico: where people would like to live, and why."],
    ["09Apgxuk65I", "entrevistas", "B2", "Entrevista a Mon Laferte", "BBC News Mundo", "The Chilean singer talks with BBC Mundo in London about her music and life (first 4 minutes)."],
    ["yUrep19qE_A", "noticias", "A2", "Noticia lenta (nivel A2)", "Stories in Spanish", "A news story read slowly for elementary learners."],
    ["nGX4VZk0d-w", "noticias", "B1", "Noticias en español lento (28 ago 2026)", "News in Slow Spanish", "World news, read slowly by native speakers."],
    ["AGeGsqb7sZc", "noticias", "B2", "Noticias en 3 minutos", "El Tiempo", "The week's most important news in three minutes."],
    ["tjmp1fEk9d4", "noticias", "C1", "DW Noticias: huelga general en España", "DW Español", "News bulletin of 11 November 2026, led by Spain's first general strike in 14 years (first 4 minutes)."],
    ["8YAynBZqX-c", "noticias", "C1", "Las noticias de la mañana (13 nov 2026)", "Noticias Telemundo", "A US Spanish-language morning news programme (first 4 minutes)."],
    ["cJiLacyJ5FY", "tiempo", "A2", "El clima en la Ciudad de México", "adn Noticias", "Today's and tomorrow's weather in Mexico City: partly cloudy."],
    ["glKFJ74Htn4", "tiempo", "B1", "El clima del fin de semana en Panamá", "TVN Noticias", "From extreme heat to rain: the weekend forecast for Panama."],
    ["v2Ph5hBmqYA", "tiempo", "B1", "El tiempo en España para hoy", "tiempo.es", "Today's forecast for Spain."],
    ["CCt77yWaOi8", "tiempo", "B1", "El tiempo en España: próximos 7 días", "Meteovigo", "Rain and temperatures for the week ahead."],
    ["c0QdRE9PosE", "tiempo", "B2", "El tiempo a una semana vista", "Meteovigo", "Where it may rain, and orange-level warnings."],
    ["Qks54-LEYDs", "deportes", "B1", "Resumen: Real Madrid 2-1 Barcelona", "Diario AS", "Highlights and goals of the Clásico, with commentary."],
    ["mRFd0x8cjUU", "deportes", "B1", "Resumen: Espanyol 1-2 Real Madrid", "Diario AS", "Highlights and goals with commentary."],
    ["A9msXwAxDGo", "deportes", "B2", "Luis García: «Podríamos haber hecho algún gol más»", "LaLiga", "A coach's comments after the match."],
    ["8czkkbTwNBA", "deportes", "C1", "Los goles del Clásico narrados por la radio", "Mundo Deportivo", "The same goals called by three Spanish radio stations (RAC1, COPE, SER): fast, passionate Spanish."],
    ["S7Fy2fWAC2Q", "deportes", "C1", "Simeone, rueda de prensa", "Diario AS", "Diego Simeone's press conference after Espanyol 0-1 Atlético (first 4 minutes)."],
    ["TiPRNqJnI_k", "musica", "A2", "Ojalá que llueva café", "Juan Luis Guerra", "A Dominican classic with clear, slow singing about life in the countryside."],
    ["kRt2sRyup6A", "musica", "B1", "La camisa negra", "Juanes", "Colombian rock-pop hit."],
    ["-UV0QGLmYys", "musica", "B1", "La bicicleta", "Carlos Vives, Shakira", "Colombian vallenato-pop, full of places and Caribbean words."],
    ["NUsoVlDFqZg", "musica", "B1", "Bailando", "Enrique Iglesias, Descemer Bueno, Gente de Zona", "Spanish-Cuban dance hit."],
    ["l3MLvpX-TLQ", "musica", "B2", "Patria", "Rubén Blades", "Panama's Rubén Blades sings about what homeland means."],
    ["i5neBtAgc-c", "musica", "A2", "Bonito, Bonito", "Thiago Navarro Music", "His most-watched song (37 million views): coffee, smiles and simple things. Thiago Navarro is a digital artist created with AI tools."],
    ["6S243h-V3p4", "musica", "A2", "Quédate con lo sencillo (en vivo)", "Thiago Navarro Music", "Stay with what's simple, and with whoever adds to your life."],
    ["cEsp1dMTM1w", "musica", "A2", "Pasito a pasito", "Thiago Navarro Music", "Step by step: everything comes in its own time."],
    ["aR0GjIVIAdo", "musica", "A2", "Ámate tanto", "Thiago Navarro Music", "A song about loving yourself."],
    ["FUHaycnjzKg", "musica", "B1", "Verano Rosa", "KAROL G, Feid", "The Colombian stars' summer hit from 2025, full of Medellín slang (official visualizer)."],
    ["3t_t8-5sz2k", "podcasts", "A2", "Planes con amigos", "Spanishland School", "A short conversation in Spanish about making plans with friends."],
    ["guadxMv8RI8", "podcasts", "A2", "Mi héroe, mi amigo (episodio 1)", "Duolingo Spanish Podcast", "A true story told in simple Spanish, with English narration between parts."],
    ["Sebrv96h2Ak", "podcasts", "A2", "La maleta azul (episodio 9)", "Duolingo Spanish Podcast", "A true story told in simple Spanish, with English narration between parts."],
    ["CmukzLYOQ9o", "podcasts", "B1", "Hoy Hablamos", "A Language Learning channel", "A podcast in Spanish from Spain for learners."],
    ["4Ppi4Aqptn0", "podcasts", "B1", "Cómo aprendí español (episodio 270)", "Spanishland School", "Nate shares 11 tips from learning Spanish, talking with Andrea from Colombia."],
  ].forEach(([yt, cat, lvl, t, ch, note]) => { const v = { yt, cat, lvl, t: t || "Video", pend: !t, ch, note, q: [], clip: cat === "dele" || cat === "elegidos" ? null : [0, VCLIP] }; VID_ALL.push(v); if (cat === "musica" || VID_KEEP.has(yt)) VID_START.push(v); });
  const ytId = (s) => { const m = /(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/.exec(String(s || "")) || /^([\w-]{11})$/.exec(String(s || "").trim()); return m ? m[1] : null; };
  const vMine = () => (S.myv = S.myv || []);
  const vData = (id) => { if (window.__songPv && window.__songPv.yt === id) return (window.__songPv.d = window.__songPv.d || { c: [] }); S.vid = S.vid || {}; return (S.vid[id] = S.vid[id] || { c: [] }); };
  const vFind = (id) => (window.__songPv && window.__songPv.yt === id ? window.__songPv : null) || VID_ALL.find((v) => v.yt === id) || vMine().find((v) => v.yt === id) || null;
  const vThumb = (id) => "https://i.ytimg.com/vi/" + id + "/mqdefault.jpg";
  async function vTitle(id) { try { const r = await fetch("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + id)); if (!r.ok) return null; const j = await r.json(); return { t: j.title, ch: j.author_name }; } catch (e) { return null; } }
  // v392: library entries added without a title get it (and the channel) from YouTube, once, kept in S.vtit
  function vFillTitles() { S.vtit = S.vtit || {}; VID_ALL.filter((v) => v.pend).forEach((v) => { const k = S.vtit[v.yt]; if (k) { v.t = k.t; v.ch = k.ch; v.pend = false; return; }
    if (v.asked) return; v.asked = 1; vTitle(v.yt).then((m) => { if (!m) return; v.t = m.t; v.ch = m.ch; v.pend = false; S.vtit[v.yt] = m; save(); if (/^#video/.test(location.hash)) { try { window.dispatchEvent(new HashChangeEvent("hashchange")); } catch (e) {} } }); }); }
  setTimeout(() => { try { vFillTitles(); } catch (e) {} }, 4000);
  function vAdd(link, title) {
    const id = ytId(link); if (!id) return null;
    if (!vFind(id)) { vMine().unshift({ yt: id, t: title || "My video", ch: "", lvl: "", added: Date.now(), mine: 1 }); save(); vTitle(id).then((m) => { const v = vMine().find((x) => x.yt === id); if (m && v && (!title || v.t === "My video")) { v.t = m.t; v.ch = m.ch; save(); if (/^#video/.test(location.hash)) route(); } }); }
    return id;
  }
  const vHid = () => (S.vhide = S.vhide || {});
  const vBad = () => (S.vbad = S.vbad || {});
  let VUNDO = null;
  function vRemove(id) {
    const v = vFind(id); if (!v) return;
    if (v.mine) { const i = vMine().indexOf(v); vMine().splice(i, 1); VUNDO = { mine: v, i }; } else { vHid()[id] = Date.now(); VUNDO = { hid: id }; }
    save(); try { dkToast((v.mine ? "Deleted" : "Removed") + " «" + esc(v.t.slice(0, 40)) + "» · <button class=\"lnk\" data-act=\"v-undo\">Undo</button>"); } catch (e) {}
  }
  const vLenTxt = (v, d) => { const L = d && d.len; return L ? mmss(L) : v.clip ? "up to 4 min" : ""; };
  function videosHub() {
    const F = (S.vf = S.vf || { c: "", l: "" }), ed = !!VP.edit, hid = vHid(), bad = vBad();
    const card = (v, mode) => { const d = (S.vid || {})[v.yt] || {}, n = (d.c || []).length;
      const meta = [mode === "all" && v.cat ? VCL[v.cat][1] : "", v.ch, v.lvl, vLenTxt(v, d), { manual: "Captions", asr: "Auto captions", audio: "Captions from audio" }[d.cap] || ""].filter(Boolean).join(" · ") || "Your video";
      const body = '<span class="vthumb"><img src="' + vThumb(v.yt) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'"><span class="vplay" aria-hidden="true">' + IC("play") + "</span>" + (d.w ? '<span class="vdone">' + IC("check") + " Watched</span>" : "") + '</span><span class="vtxt"><b>' + esc(v.t) + "</b><small>" + esc(meta) + (n ? " · " + n + " word" + (n > 1 ? "s" : "") + " caught" : "") + "</small></span>";
      const act = mode === "hidden" ? '<button class="btn small vrm" data-act="v-restore" data-id="' + v.yt + '">Restore</button>' : ed ? '<button class="btn small vrm" data-act="v-rm" data-id="' + v.yt + '" aria-label="' + (v.mine ? "Delete " : "Remove ") + esc(v.t) + '">' + IC("cross") + (v.mine ? " Delete" : " Remove") + "</button>" : "";
      return '<div class="vcw' + (act ? " has-act" : "") + '"><a class="vcard" href="#video-' + v.yt + '">' + body + "</a>" + act + "</div>"; };
    const lvOk = (v) => !F.l || (v.lvl || "").toUpperCase().startsWith(F.l);
    const lib = VID_START.filter((v) => !hid[v.yt] && !bad[v.yt] && lvOk(v));
    const mine = vMine().filter((v) => !bad[v.yt]);
    const chip = (k, val, lab) => '<button class="vchip" data-act="v-f" data-k="' + k + '" data-v="' + val + '" aria-pressed="' + (F[k] === val) + '">' + lab + "</button>";
    let list = "";
    if (!F.c) list = (mine.length ? '<h2 class="ghead">My videos</h2><div class="vgrid">' + mine.map((v) => card(v)).join("") + "</div>" : "") + VCATS.map(([c, en, es]) => { const xs = lib.filter((v) => v.cat === c); return xs.length ? '<h2 class="ghead">' + en + ' <span class="es">(' + es + ")</span></h2>" + '<div class="vgrid">' + xs.map((v) => card(v)).join("") + "</div>" : ""; }).join("");
    else if (F.c === "mine") list = mine.length ? '<div class="vgrid">' + mine.map((v) => card(v)).join("") + "</div>" : '<p class="muted">No videos of your own yet. Paste a YouTube link above.</p>';
    else { const xs = lib.filter((v) => v.cat === F.c); list = xs.length ? '<div class="vgrid">' + xs.map((v) => card(v)).join("") + "</div>" : '<p class="muted">Nothing here at this level. Try another level.</p>'; }
    const nh = VID_START.filter((v) => hid[v.yt]).length;
    app.innerHTML = '<div class="ui-page">' + uiTitle("Videos", "Short clips of real Spanish: conversations, interviews, news, weather, sport, music and podcasts. Watch, then practise.", '<button class="btn small" data-act="v-edit" aria-pressed="' + ed + '">' + (ed ? "Done" : "Edit") + "</button>", "Ver y practicar") +
      '<form class="vadd" id="vadd"><label class="sr" for="vlink">YouTube link</label><input id="vlink" type="text" inputmode="url" autocapitalize="off" spellcheck="false" placeholder="Paste a YouTube link" autocomplete="off"><button class="btn primary" type="submit">Add</button></form>' +
      '<p class="gfoot" style="margin-top:6px">' + (/Android/i.test(navigator.userAgent) ? "Tip: in the YouTube app, tap Share › Ruta DELE to add a video here." : "Tip: in YouTube, tap Share › Copy link, then paste it here.") + ' <span id="vadd-msg" role="status"></span></p>' + (window.__songBtn ? window.__songBtn() : "") +
      '<div class="vchips" role="group" aria-label="Type">' + chip("c", "", "All") + (mine.length ? chip("c", "mine", "Mine") : "") + VCATS.map(([c, en]) => chip("c", c, en)).join("") + "</div>" +
      '<div class="vchips" role="group" aria-label="Level">' + chip("l", "", "All levels") + ["A1", "A2", "B1", "B2", "C1"].map((l) => chip("l", l, l)).join("") + "</div>" +
      (ed ? '<p class="small muted vedit-note">Tap Remove to take a video off your list. Your own videos are deleted; library videos can be brought back.</p>' : "") + list +
      (nh ? '<details class="vmore"' + (VP.showHid ? " open" : "") + '><summary data-act="v-showhid">Removed videos (' + nh + ")</summary><div class=\"vgrid\">" + VID_START.filter((v) => hid[v.yt]).map((v) => card(v, "hidden")).join("") + "</div></details>" : "") +
      '<p class="gfoot">Clips play from YouTube inside the app, 4 minutes at most; any video that can\'t play in the app is taken off the list. Levels are estimates. Captions come from YouTube.</p></div>';
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target.closest("[data-act]"), a = t && t.dataset.act; if (!a) return;
    if (a === "v-f") { S.vf = S.vf || { c: "", l: "" }; S.vf[t.dataset.k] = t.dataset.v; save(); videosHub(); }
    else if (a === "v-edit") { VP.edit = !VP.edit; videosHub(); }
    else if (a === "v-rm") { e.preventDefault(); vRemove(t.dataset.id); videosHub(); }
    else if (a === "v-restore") { delete vHid()[t.dataset.id]; save(); VP.showHid = Object.keys(vHid()).length > 0; videosHub(); }
    else if (a === "v-showhid") VP.showHid = !t.parentElement.open;
    else if (a === "v-undo") { const u = VUNDO; VUNDO = null; if (!u) return; if (u.mine) vMine().splice(u.i, 0, u.mine); else delete vHid()[u.hid]; save(); const tt = document.getElementById("dktoast"); if (tt) tt.classList.remove("on"); if (location.hash === "#videos") videosHub(); else location.hash = "#video-" + (u.mine ? u.mine.yt : u.hid); }
  });
  document.addEventListener("submit", (e) => {
    if (e.target.id !== "vadd") return; e.preventDefault();
    const v = document.getElementById("vlink").value, id = vAdd(v); const m = document.getElementById("vadd-msg");
    if (!id) { if (m) m.textContent = "That doesn't look like a YouTube link."; return; }
    location.hash = "#video-" + id;
  });

  /* ---------- the player page ---------- */
  const VP = { p: null, ready: false, id: null, loop: null, rate: 1, tick: null, dur: 0, failed: false };
  function ytApi() { return new Promise((res) => { if (window.YT && window.YT.Player) return res(window.YT); const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { try { prev && prev(); } catch (e) {} res(window.YT); }; if (!document.getElementById("yt-api")) { const s = document.createElement("script"); s.id = "yt-api"; s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s); } }); }
  const vpT = () => { try { return VP.p && VP.ready ? VP.p.getCurrentTime() || 0 : 0; } catch (e) { return 0; } };
  // a library clip plays only between its start and end (4 minutes at most)
  const vpLo = () => (VP.clip ? VP.clip[0] : 0), vpHi = () => (VP.clip ? Math.min(VP.clip[1], VP.dur || 1e9) : VP.dur || 1e9);
  const vpSeek = (t) => { try { VP.p.seekTo(Math.max(vpLo(), Math.min(t, vpHi() - 0.5)), true); } catch (e) {} };
  const vpPlay = () => { try { VP.p.playVideo(); } catch (e) {} };
  const vpPause = () => { try { VP.p.pauseVideo(); } catch (e) {} };
  const mmss = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  function vpStop() { try { vaStop(); } catch (e) {} try { vcStop(); } catch (e) {} VP.ytAd = undefined; document.body.classList.remove("vpage-on"); clearInterval(VP.tick); VP.tick = null; VP.loop = null; try { VP.p && VP.p.destroy && VP.p.destroy(); } catch (e) {} VP.p = null; VP.ready = false; VP.id = null; }
  function videoPage(id) {
    vpStop(); const v = vFind(id) || (vAdd(id) && vFind(id)); if (!v) { app.innerHTML = '<div class="stack"><h1>Video not found</h1><a class="btn" href="#videos">All videos</a></div>'; return; }
    const d = vData(id); VP.id = id; VP.failed = false; VP.lastSt = -1; VP.ad = false; VP.secs = 0; VP.resumeAt = 0; document.body.classList.add("vpage-on"); VP.clip = v.clip || null; VP.dur = 0;
    app.innerHTML = '<div class="stack vpage"><div><p class="eyebrow">' + esc([v.cat && !v.mine ? VCL[v.cat][1] : "", v.ch, v.lvl].filter(Boolean).join(" · ") || "Your video") + "</p><h1>" + esc(v.t) + "</h1>" + (v.note ? '<p class="muted">' + esc(v.note) + "</p>" : "") + '<p class="small vpage-act">' + (v.clip ? '<span class="muted">Clip: ' + mmss(v.clip[0]) + "–" + mmss(v.clip[1]) + "</span> " : "") + (v.mine ? '<button class="btn small" data-act="v-rename">Rename</button> ' : "") + '<button class="btn small" data-act="v-remove">' + IC("cross") + (v.mine ? " Delete video" : " Remove from my list") + "</button></p>" + "</div>" +
      '<div class="vframe"><div id="vplayer"></div><div class="vfail" id="vfail" hidden><p>This video can\'t play inside the app here (the owner may only allow it on YouTube, or you\'re offline). The exercises below still work.</p><a class="btn primary" href="https://www.youtube.com/watch?v=' + id + '" target="_blank" rel="noopener">Open in YouTube</a></div></div>' +
      '<p class="vslow small" id="vslow" hidden>Not playing? <a href="https://www.youtube.com/watch?v=' + id + '" target="_blank" rel="noopener">Open in YouTube</a>, then come back for the exercises.</p>' +
      '<div class="vctl"><button class="btn small" data-act="v-back5" aria-label="Back 5 seconds">' + IC("back") + ' 5 s</button><button class="btn small" data-act="v-loop" aria-pressed="false" aria-label="Replay sentence" title="Replay sentence">' + IC("repeat") + ' Replay</button><button class="btn small" data-act="v-rate" aria-pressed="false" aria-label="Playback speed">Speed 1×</button></div>' +
      '<form class="vcatch" id="vcatch" hidden><label class="small" for="vcin">What did you hear? <span class="muted" id="vcat-t"></span></label><div class="row"><input id="vcin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type the word or phrase"><button class="btn primary" type="submit">Save</button><button class="btn" type="button" data-act="v-catch-x">Cancel</button></div><p class="small muted" id="vcat-mean"></p></form>' +
      '<p class="vad-chip small" id="vadchip" hidden role="status">Ad playing · the video and captions start right after it</p>' +
      vcHTML() +
      '<section class="block"><div class="shead"><h2>Words you caught</h2><button class="btn small" data-act="v-deck"' + (d.c.length ? "" : " hidden") + ">" + IC("cards") + ' Add all to flashcards</button></div><ul class="vcaught" id="vcaught">' + vCaughtHTML(d) + "</ul></section>" +
      (v.q && v.q.length ? '<section class="block"><div class="shead"><h2>Check your understanding</h2><span class="result" id="vq-res"></span></div>' + vQuizHTML(v, d) + "</section>" : "") +
      '<section class="block"><div class="shead"><h2>Retell it</h2></div><p class="muted small" style="margin-top:0">In Spanish, say what happened: ¿Quién aparece? ¿Dónde están? ¿Qué pasa? ¿Cómo termina? (3–6 sentences)</p><textarea id="vret" class="extxt" rows="5" placeholder="En el vídeo…">' + esc(d.r || "") + '</textarea><div class="row" style="margin-top:8px"><button class="btn primary" data-act="v-ret-check">Check my Spanish</button>' + (CAN_MIC ? '<button class="btn" data-act="v-ret-mic">' + IC("mic") + " Say it</button>" : "") + '<button class="btn" data-act="v-ret-profe">' + IC("speech") + ' Ask Profe to review</button></div><div id="vret-res"></div></section>' +
      '<div class="unav"><a class="btn" href="#videos">‹ All videos</a></div></div>';
    const VERR = { 2: "the link looks wrong", 5: "this phone's player couldn't play it", 100: "the video was removed or made private", 101: "the owner only allows it on YouTube", 150: "the owner only allows it on YouTube", 152: "YouTube refused to play it inside apps", 153: "YouTube couldn't check which site is asking" };
    const vfail = (code) => { VP.failed = true; const f = document.getElementById("vfail"); if (f) { f.hidden = false; f.querySelector("p").textContent = "This video can't play inside the app: " + (VERR[code] || "YouTube didn't load") + (code ? " (code " + code + ")" : "") + ". The exercises below still work."; } const pl = document.getElementById("vplayer"); if (pl) pl.style.visibility = "hidden"; const sl = document.getElementById("vslow"); if (sl) sl.hidden = true; };
    const vlive = () => { if (VP.ready) return; VP.ready = true; if (vBad()[id]) { delete vBad()[id]; save(); } clearTimeout(tmo); const sl = document.getElementById("vslow"); if (sl) sl.hidden = true; };
    // slow or silent player: keep it visible (it may still play) and offer YouTube underneath
    const tmo = setTimeout(() => { if (VP.id !== id || VP.ready) return; if (!window.YT || !window.YT.Player) vfail(0); else { const sl = document.getElementById("vslow"); if (sl) sl.hidden = false; } }, 10000);
    try { window.__songPage && window.__songPage(id); } catch (e) {}
    vcLoad(id);
    ytApi().then((YT) => {
      if (VP.id !== id || !document.getElementById("vplayer")) return;
      VP.p = new YT.Player("vplayer", { videoId: id, playerVars: Object.assign(v.clip ? { start: v.clip[0], end: v.clip[1] } : {}, { playsinline: 1, rel: 0, modestbranding: 1, cc_load_policy: 1, cc_lang_pref: "es", hl: "es", fs: 0, enablejsapi: 1, origin: location.origin, widget_referrer: location.href.split("#")[0] }),
        events: { onReady: () => { vlive(); vContinue(d); }, // always from 0:00 (or the clip start); "Continue from" is offered instead
          onError: (e) => { clearTimeout(tmo); const c = e && e.data; vfail(c); if ([100, 101, 150, 152].includes(c)) { vBad()[id] = c; save(); try { coachToast("This video can't play inside the app, so it's been taken off your Videos list."); } catch (x) {} } },
          onStateChange: (e) => { vlive(); if (e.data === 0 && !vAd()) { vWatched(id); try { if (VA.on) vaStop(); } catch (x) {} } if (e.data === 1 && VP.lastSt !== 1) vFrameTop(); VP.lastSt = e.data; } } });
      VP.tick = setInterval(() => {
        if (!VP.ready || VP.id !== id) return;
        const ad = vAd(); if (ad !== VP.ad) vAdState(ad); if (ad) return; // during an ad: nothing moves, nothing is saved or counted
        const t = vpT();
        if (VP.loop && t >= VP.loop.b) vpSeek(VP.loop.a);
        if (t > (d.at || 0) + 5) { d.at = Math.floor(t); save(); }
        try { VP.dur = VP.p.getDuration() || VP.dur; } catch (e) {}
        if (VP.dur && (VP.secs || VP.dur >= 45)) { const len = vpHi() - vpLo(); if (Math.round(len) !== d.len) { d.len = Math.round(len); save(); } if (t > vpLo() + len * 0.85 && !d.w) vWatched(id); }
        if (VP.clip && t > vpHi() + 0.5 && !VP.loop) { vpPause(); vpSeek(vpHi() - 0.6); try { if (VA.on) vaStop(); } catch (x) {} }
      }, 250);
    });
  }
  // ads: YouTube reports another video, or a length that isn't the video's own (the Android app knows the real length)
  function vAd() {
    if (!VP.p || !VP.ready) return false;
    if (VP.ytAd === true) return true;
    try { const vd = VP.p.getVideoData && VP.p.getVideoData(); if (vd && vd.video_id && vd.video_id !== VP.id) return true; } catch (e) {}
    try { const du = VP.p.getDuration(); if (VP.secs && du && Math.abs(du - VP.secs) > 2.5) return true; } catch (e) {}
    return false;
  }
  function vAdState(on) {
    VP.ad = on; const c = document.getElementById("vadchip"); if (c) c.hidden = !on;
    document.querySelectorAll(".vctl .btn").forEach((b) => (b.disabled = on));
    if (on) { VP.loop = null; const lb = document.querySelector('[data-act="v-loop"]'); if (lb) lb.setAttribute("aria-pressed", "false"); }
    try { VCAP.raw = -1; VCAP.cur = -2; } catch (e) {}
  }
  // play: bring the video's top edge to the top so the video, controls and caption window are all on screen
  function vFrameTop() { const f = document.querySelector(".vframe"), h = document.querySelector("header.top"); if (!f) return; const y = f.getBoundingClientRect().top + scrollY - (h ? h.getBoundingClientRect().height : 0) - 8; if (Math.abs(scrollY - y) > 30) scrollTo({ top: Math.max(0, y), behavior: "smooth" }); }
  function vContinue(d) { return; // removed to free space (Nov 2026): the video starts from the beginning; words are caught from the captions
  }
  function vContinueOld(d) { const at = d.at || 0, el = document.querySelector(".vctl"); if (!el || d.w || at < vpLo() + 20 || at > vpHi() - 10) return; el.insertAdjacentHTML("beforeend", '<button class="btn small" data-act="v-cont" data-t="' + Math.max(0, at - 3) + '">Continue from ' + mmss(at) + "</button>"); }
  function vWatched(id) { const d = vData(id); if (d.w) return; d.w = Date.now(); save(); try { actAdd(5); S.tot = S.tot || {}; S.tot.video = (S.tot.video || 0) + 1; qBump("listen"); } catch (e) {} try { coachToast("Video watched · +5 points. Now try the exercises below."); } catch (e) {} }
  function vMeaning(es) {
    const w = es.toLowerCase().trim().replace(/[¿?¡!.,;:]/g, ""); if (!w) return "";
    try { const tg = TG[w]; if (tg) return tg[2].split(/[;|]/)[0].trim(); } catch (e) {}
    try { const hit = W.find((x) => x[0].toLowerCase() === w); if (hit) return String(hit[2]).split(";")[0]; } catch (e) {}
    return "";
  }
  function vCaughtHTML(d) {
    if (!d.c.length) return '<li class="muted small vempty">Nothing yet. While you watch, tap a word in the captions and choose <b>Catch it</b>.</li>';
    return d.c.map((c, k) => '<li><button class="vts" data-act="v-seek" data-t="' + c.t + '">' + mmss(c.t) + '</button><span class="vw"><b lang="es">' + esc(c.es) + "</b>" + (c.en ? "<small>" + esc(c.en) + "</small>" : "") + (c.sc != null ? '<small class="vsc ' + (c.sc >= 70 ? "ok" : "") + '">Said it: ' + c.sc + "%</small>" : "") + "</span>" + (CAN_MIC ? '<button class="btn small" data-act="v-shadow" data-k="' + k + '" aria-label="Replay and say it">' + IC("mic") + " Say it</button>" : "") + '<button class="vx" data-act="v-del" data-k="' + k + '" aria-label="Remove">✕</button></li>').join("");
  }
  const vShuf = (q, i) => { const o = q[1].map((x, j) => [x, j]); let s = i * 7 + q[0].length; for (let a = o.length - 1; a > 0; a--) { s = (s * 9301 + 49297) % 233280; const b = s % (a + 1); [o[a], o[b]] = [o[b], o[a]]; } return o; };
  function vQuizHTML(v, d) {
    return '<ol class="mc" data-scope="vq">' + v.q.map((q, i) => '<li><p class="mq">' + esc(q[0]) + '</p><div class="opts">' + vShuf(q, i).map(([o, j]) => '<button class="opt" data-act="vq" data-q="' + i + '" data-o="' + j + '">' + esc(o) + "</button>").join("") + "</div></li>").join("") + "</ol>";
  }
  function vRedraw() { const d = vData(VP.id), ul = document.getElementById("vcaught"); if (ul) ul.innerHTML = vCaughtHTML(d); const b = document.querySelector('[data-act="v-deck"]'); if (b) b.hidden = !d.c.length; }
  function vShadow(k) {
    const d = vData(VP.id), c = d.c[k]; if (!c) return;
    vpSeek(Math.max(0, c.t - 3)); vpPlay();
    const li = document.querySelectorAll("#vcaught li")[k]; if (li) li.classList.add("vbusy");
    setTimeout(() => { vpPause(); const go = () => { const r = new SR(); r.lang = sttLang(); r.continuous = false; r.interimResults = false; let heard = "";
      r.onresult = (e) => { heard = e.results[0][0].transcript; }; r.onerror = () => {};
      r.onend = () => { if (li) li.classList.remove("vbusy"); if (!heard) { try { coachToast("I didn't hear anything. Tap Say it and try again."); } catch (e) {} return; } c.sc = Math.round(pcScore(heard, c.es) * 100); c.heard = heard; save(); vRedraw(); try { sfx(c.sc >= 70); } catch (e) {} };
      try { r.start(); } catch (e) {} }; if (typeof IS_IOS !== "undefined" && IS_IOS && !MIC_OK) micAsk().then((ok) => ok && go()); else go(); }, 4200);
  }
  function vRetCheck() {
    const txt = (document.getElementById("vret") || {}).value || "", out = document.getElementById("vret-res"), d = vData(VP.id); d.r = txt; save();
    if (txt.trim().split(/\s+/).length < 5) { out.innerHTML = '<p class="small">Write at least a couple of sentences in Spanish first.</p>'; return; }
    const lv = curLevel(), T = { lvl: lv, type: "resumen", reg: "neutral", words: [30, 120], points: [] }, A = wAnalyze(T, txt), sc = wDetScores(T, A, A.rule.length);
    const bar = (n, lab) => '<div class="vsk"><span>' + lab + '</span><span class="qbar"><i style="width:' + Math.round((n / 3) * 100) + '%"></i></span><b>' + n + "/3</b></div>";
    out.innerHTML = '<div class="vret-box"><p class="small" style="margin:0 0 6px">' + A.wc + " words · " + (A.conn.length ? "connectors: " + A.conn.map(esc).join(", ") : "no connectors yet (try y, pero, porque, después)") + " · tenses: " + (A.tenses.length || 0) + "</p>" + bar(sc.coh, "Organisation") + bar(sc.cor, "Accuracy") + bar(sc.alc, "Range") +
      (A.rule.length ? '<p class="small" style="margin:8px 0 4px"><b>Corrections</b></p><ul class="small vfix">' + A.rule.slice(0, 6).map((f) => "<li>«" + esc(f.from) + "» → <b>" + esc(f.to) + "</b>: " + esc(f.why) + "</li>").join("") + "</ul>" : '<p class="small" style="margin:8px 0 0">No mistakes found by the app\'s checker. For content and style, ask Profe to review it.</p>') + "</div>";
    try { actAdd(3); } catch (e) {}
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target.closest("[data-act]"), a = t && t.dataset.act; if (!a || !/^(v-|vq$)/.test(a)) return;
    const id = VP.id, d = id ? vData(id) : null;
    if (a === "v-back5") vpSeek(vpT() - 5);
    else if (a === "v-loop") { if (VP.loop) { VP.loop = null; t.setAttribute("aria-pressed", "false"); } else { const n = vpT(), c = VCAP.cues.length ? VCAP.cues[Math.max(0, vcFind(n))] : null; VP.loop = c && n >= c.s - 0.2 ? { a: Math.max(vpLo(), c.s - 0.15), b: c.e + 0.1 } : { a: Math.max(0, n - 5), b: n + 0.2 }; vpSeek(VP.loop.a); vpPlay(); t.setAttribute("aria-pressed", "true"); } }
    else if (a === "v-rate") { VP.rate = VP.rate === 1 ? 0.75 : 1; try { VP.p.setPlaybackRate(VP.rate); } catch (x) {} t.setAttribute("aria-pressed", String(VP.rate !== 1)); t.textContent = "Speed " + (VP.rate === 1 ? "1×" : "0.75×"); }
    else if (a === "v-cont") { const at = +t.dataset.t; t.remove(); vpSeek(at); vpPlay(); }
    else if (a === "v-catch") { vpPause(); const f = document.getElementById("vcatch"); f.hidden = false; f.dataset.t = Math.floor(vpT()); document.getElementById("vcat-t").textContent = "at " + mmss(vpT()); const i = document.getElementById("vcin"); i.value = ""; i.focus(); }
    else if (a === "v-catch-x") { document.getElementById("vcatch").hidden = true; vpPlay(); }
    else if (a === "v-seek") { vpSeek(+t.dataset.t - 1); vpPlay(); document.getElementById("vplayer") && document.querySelector(".vframe").scrollIntoView({ block: "start", behavior: "smooth" }); }
    else if (a === "v-del") { d.c.splice(+t.dataset.k, 1); save(); vRedraw(); }
    else if (a === "v-shadow") vShadow(+t.dataset.k);
    else if (a === "v-deck") { let D = SRD.decks.find((x) => x.name === "Videos"); if (!D) D = dkNew("Videos"); let n = 0; d.c.forEach((c) => { if (dkAdd(D.id, c.es, c.en, "video:" + id)) n++; }); try { dkToast(n ? n + " added to <b>Videos</b> · <a href=\"#repaso-" + D.id + "\">Study ›</a>" : "Already in <b>Videos</b>"); } catch (x) {} }
    else if (a === "vq") { const v = vFind(id), qi = +t.dataset.q, oi = +t.dataset.o, right = v.q[qi][2]; const btns = t.parentElement.querySelectorAll(".opt"); if (btns[0].disabled) return; btns.forEach((b) => { b.disabled = true; if (+b.dataset.o === right) b.classList.add("right"); }); if (oi !== right) t.classList.add("wrong"); try { sfx(oi === right); } catch (x) {} d.qa = d.qa || {}; d.qa[qi] = oi === right ? 1 : 0; save(); const n = Object.keys(d.qa).length; if (n === v.q.length) { const sc = Object.values(d.qa).reduce((x, y) => x + y, 0); document.getElementById("vq-res").textContent = sc + " / " + v.q.length; try { actAdd(sc); if (sc === v.q.length) celebrate(false); } catch (x) {} } }
    else if (a === "v-ret-check") vRetCheck();
    else if (a === "v-ret-mic") { const ta = document.getElementById("vret"); listen((txt) => { ta.value = (ta.value ? ta.value.trim() + " " : "") + txt; d.r = ta.value; save(); }); }
    else if (a === "v-ret-profe") { vpPause(); const v = vFind(id), txt = (document.getElementById("vret") || {}).value || ""; d.r = txt; save(); tOpen("I watched the video «" + v.t + "»" + (v.note ? " (" + v.note + ")" : "") + ". Here is my summary in Spanish. Please evaluate it first, then correct my Spanish politely, one or two points at a time:\n\n" + (txt.trim() || "(I haven't written it yet: ask me what I understood.)")); }
    else if (a === "v-rename") { const v = vFind(id), n = prompt("Name this video", v.t); if (n && n.trim()) { v.t = n.trim().slice(0, 80); save(); route(); } }
    else if (a === "v-remove") { vRemove(id); location.hash = "#videos"; }
  });
  document.addEventListener("submit", (e) => {
    if (e.target.id !== "vcatch") return; e.preventDefault();
    const f = e.target, es = document.getElementById("vcin").value.trim(); if (!es) return;
    const d = vData(VP.id); d.c.push({ t: +f.dataset.t || 0, es, en: vMeaning(es) }); save(); f.hidden = true; vRedraw(); try { actAdd(1); } catch (x) {} vpPlay();
  });
  document.addEventListener("input", (e) => { if (e.target.id === "vcin") { const m = document.getElementById("vcat-mean"); if (m) { const x = vMeaning(e.target.value); m.textContent = x ? "Meaning: " + x : ""; } } });
  addEventListener("hashchange", () => { if (!/^#video-/.test(location.hash)) vpStop(); if (location.hash !== "#videos") VP.edit = false; });
  // a YouTube link shared from another app (Android share sheet → ?text=…) opens as a video
  try { const sp = new URLSearchParams(location.search); const txt = (sp.get("text") || "") + " " + (sp.get("url") || ""); const id = /youtu/.test(txt) ? ytId(txt) : null;
    if (id) { vAdd(txt, sp.get("title") || ""); history.replaceState(null, "", location.pathname + "#video-" + id); } } catch (e) {}
  UIC.video = ["#e5484d", '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="m10 9.2 5 2.8-5 2.8z" fill="#fff"/>'];
  // Profe opening pauses the video, like page audio
  document.addEventListener("click", (e) => { if (VP.p && e.target.closest && e.target.closest('#tutor-fab, [data-act="t-open"]')) vpPause(); }, true);
  // Profe knows which video you're on, what it's about, and the words you caught
  function vCtx(id) { const v = vFind(id); if (!v) return null; const d = vData(id);
    return { label: "Video · " + v.t, lvl: /^[abc][12]/i.test(v.lvl || "") ? v.lvl.slice(0, 2).toLowerCase() : undefined,
      text: "The learner is watching the YouTube video «" + v.t + "»" + (v.ch ? " by " + v.ch : "") + (v.lvl ? " (level " + v.lvl + ")" : "") + (v.note ? ". About: " + v.note : "") + (VP.id === id && VP.ready ? ". Currently at " + mmss(vpT()) : "") + ".\nWords they caught: " + (d.c.map((c) => c.es + (c.en ? " (" + c.en + ")" : "")).join(", ") || "none yet") + (d.r ? "\nTheir retelling so far: " + d.r.slice(0, 1500) : "") + "\nYou can't see or hear the video; ask what they understood rather than inventing what happens in it." }; }
