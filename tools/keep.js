/* ==KEEP (v450)== Nothing the learner saves is lost when the app is closed (24 Dec: «I always have to be re-entering my API keys»).
   Cause, measured: the browser engine writes localStorage to disk in batches and slows down when a page saves a lot (Profe's
   history is ~1 MB a save): after a few saves the next write to disk can be many minutes away. Swiping the app away, an app
   update or a phone clean-up in that time threw away everything saved since — keys, settings, progress.
   Fix: every saved value is also written to IndexedDB, which goes to disk at once. Both hold one counter (rd-seq). At start, a
   counter in IndexedDB newer than localStorage's means the last session's saves were lost: they are put back and the page
   reloads once, before anything is used. Caches, the log and the start-up / heartbeat records are not mirrored.
   Runs before every other app script. Hooks: window.__keep {flush, state}. */
(function () {
  if (window.__keep || !window.indexedDB || !window.localStorage) return;
  const LS = window.localStorage, SQ = "rd-seq", DB = "ruta-keep";
  const OWN = /^(ruta|ra-|rd-|songkeys$)/, SKIP = /^(ruta-vitals|rd-boot|rd-live|rd-seq|rd-upd-t:)/, CACHE = /^(vcap:|vaud:|lrc:|lrc-off:)/;
  const mine = (k) => OWN.test(k) && !SKIP.test(k);
  const K = (window.__keep = { state: "opening", flush: () => flush(), writes: 0 }), P = Storage.prototype, set0 = P.setItem, rm0 = P.removeItem, clr0 = P.clear;
  const dirty = new Set(); let db = null, ready = false, frozen = false, tm = 0, first = 0;
  const mark = (k) => { if (!mine(k)) return; dirty.add(k); if (!first) first = Date.now(); if (!ready) return;
    let big = false; try { big = (LS.getItem(k) || "").length > 100000; } catch (e) {} clearTimeout(tm); tm = setTimeout(flush, Date.now() - first > 3000 ? 0 : big ? 1200 : 250); };
  P.setItem = function (k, v) { if (this !== LS) return set0.call(this, k, v); if (frozen) return; set0.call(this, k, v); mark(String(k)); };
  P.removeItem = function (k) { if (this !== LS) return rm0.call(this, k); if (frozen) return; rm0.call(this, k); mark(String(k)); };
  P.clear = function () { if (this !== LS) return clr0.call(this); if (frozen) return; const ks = Object.keys(LS); clr0.call(this); ks.forEach(mark); };
  const num = (x) => +x || 0;
  function flush() {
    if (!ready || frozen || !dirty.size) return; clearTimeout(tm); const ks = [...dirty]; dirty.clear(); first = 0;
    try { const sq = Math.max(num(LS.getItem(SQ)) + 1, Date.now()), t = db.transaction("kv", "readwrite"), o = t.objectStore("kv");
      ks.forEach((k) => { const v = LS.getItem(k); if (v == null) o.delete(k); else o.put(v, k); }); o.put(sq, SQ); set0.call(LS, SQ, String(sq));
      t.oncomplete = () => { K.writes++; }; t.onabort = t.onerror = () => { ks.forEach((k) => dirty.add(k)); K.state = "error"; }; }
    catch (e) { ks.forEach((k) => dirty.add(k)); K.state = "error"; } }
  const all = () => { try { Object.keys(LS).forEach((k) => { if (mine(k)) dirty.add(k); }); } catch (e) {} };
  function start(gone) { // from here on every save is copied; one full copy a few seconds in covers saves made just before a reload
    ready = true; K.state = "on"; if (gone) { all(); flush(); return; } if (dirty.size) { first = 0; mark([...dirty][0]); } setTimeout(() => { all(); flush(); }, window.__keepFull || 8000); }
  function bringBack(m, sq) {
    let was = 0; try { was = num(sessionStorage.getItem("keep-n")); } catch (e) {} if (was >= 2) return start(false);
    frozen = true; const put = () => { m.forEach((v, k) => { if (k !== SQ && mine(k) && typeof v === "string") set0.call(LS, k, v); }); };
    try { Object.keys(LS).forEach((k) => { if (mine(k) && !m.has(k)) rm0.call(LS, k); });
      try { put(); } catch (e) { Object.keys(LS).forEach((k) => { if (CACHE.test(k)) rm0.call(LS, k); }); put(); }
      const old = num(LS.getItem(SQ)); set0.call(LS, SQ, String(sq)); sessionStorage.setItem("keep-n", String(was + 1)); sessionStorage.setItem("keep-msg", String(old ? Math.round((sq - old) / 1000) : 0)); location.reload(); }
    catch (e) { frozen = false; K.state = "error"; start(false); } }
  function check() {
    const got = new Map(); let sq = 0; const c = db.transaction("kv").objectStore("kv").get(SQ);
    c.onerror = () => start(false);
    c.onsuccess = () => { sq = num(c.result); if (!sq) return start(true); if (sq <= num(LS.getItem(SQ))) return start(false);
      const q = db.transaction("kv").objectStore("kv").openCursor(); q.onerror = () => start(false);
      q.onsuccess = () => { const x = q.result; if (x) { got.set(String(x.key), x.value); x.continue(); } else bringBack(got, sq); }; }; }
  try { const q = indexedDB.open(DB, 1); q.onupgradeneeded = () => q.result.createObjectStore("kv"); q.onerror = () => { K.state = "error"; };
    q.onsuccess = () => { db = q.result; db.onversionchange = () => db.close(); check(); }; } catch (e) { K.state = "error"; }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState !== "visible") flush(); });
  addEventListener("pagehide", flush);
  setTimeout(() => { try { const s = sessionStorage.getItem("keep-msg"); if (s != null) { sessionStorage.removeItem("keep-msg"); window.__vlog && window.__vlog("app", "the phone had not kept the last session's saves" + (+s ? " (the last " + (+s < 90 ? s + " s" : Math.round(+s / 60) + " min") + ")" : "") + ": brought back"); } if (K.state === "error") window.__vlog && window.__vlog("storage", "the second copy of your saves isn't working on this phone"); } catch (e) {} }, 2500);
})();
/* ==/KEEP== */
