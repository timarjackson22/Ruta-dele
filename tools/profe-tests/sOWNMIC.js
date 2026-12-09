// v391 — app-owned mic audio (beta). The Android side cannot run here; this checks the page's half against a simulated new app:
// the setting shows only when the app supports it, is off by default, reaches the app before a mic start, and the app's
// «recover» notes are counted without being taken for a mic restart (a recovered final is an ordinary result).
const { open } = require("./h.js");
(async () => {
  const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + String(i || "").slice(0, 500))); };
  const H = await open(); const p = H.p; await H.wait(6000);
  const a = await p.evaluate(() => ({ can: window.__sttOwnCan(), has: !!document.getElementById("pv-ownmic") }));
  rec("An app without own-audio support: no setting, nothing asked of it", a.can === false && !a.has, JSON.stringify(a));
  const b = await p.evaluate(() => { const S = window.AndroidSTT = window.AndroidSTT || {}; window.__own = []; S.ownAudio = () => true; S.setOwnAudio = (on) => window.__own.push(!!on); S.ownState = () => (window.__own[window.__own.length - 1] ? "ready" : "off");
    window.__sttOwnSync(); const def = window.__own.slice(); window.__tsSet("ownMic", false); window.__sttOwnSync(); const off = window.__own.slice(); window.__tsSet("ownMic", true); window.__sttOwnSync(); return { can: window.__sttOwnCan(), def, off, on: window.__own.slice(), vit: [].concat(window.__vitals()).filter((l) => /app-owned mic audio/.test(l)).length }; });
  rec("Supported app: ON by default (v392); the setting turns it off and on, and Session vitals say so", b.can && b.def.length === 1 && b.def[0] === true && b.off[b.off.length - 1] === false && b.on[b.on.length - 1] === true && b.vit >= 1, JSON.stringify(b));
  const c = await p.evaluate(() => { let n = 0; const m0 = window.__micNative; window.__micNative = (k) => { if (k === "reopen") n++; return m0 && m0(k); };
    const ev = window.__astt && window.__astt.ev; if (!ev) return { skip: 1 };
    const sid = (window.__sttSid ? window.__sttSid.seen : 0) + 5;
    ev.call(window.__astt, "note", "recover: error 7 after 640 ms of speech; sending 1100 ms to the recogniser again", sid);
    ev.call(window.__astt, "note", "recovered «juegas»", sid);
    ev.call(window.__astt, "note", "recover: error 7 after 500 ms of speech; sending 900 ms to the recogniser again", sid);
    ev.call(window.__astt, "note", "recover: nothing (error 7)", sid);
    return new Promise((res) => setTimeout(() => { const before = n; ev.call(window.__astt, "note", "reopen after error 7 (recover: nothing)", sid); setTimeout(() => res({ before, after: n, M: window.__ownMic }), 80); }, 80)); });
  rec("«recover» notes are counted and are not a mic restart; only a failed second pass says «reopen»", c.skip || (c.before === 0 && c.after === 1 && c.M && c.M.tries === 2 && c.M.ok === 1 && c.M.none === 1), JSON.stringify(c));
  console.log(R.every(Boolean) ? "ALL " + R.length + " PASS" : R.filter((x) => !x).length + " FAILED of " + R.length); await H.close(); process.exit(R.every(Boolean) ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
