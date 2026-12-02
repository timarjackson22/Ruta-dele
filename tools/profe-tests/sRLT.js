// v301 — Read & Listen on a phone: typing an answer (dictation) with the keyboard open keeps the box in view
// (S24 screenshot: the pinned title pane + player filled the screen above the keyboard and hid the box).
const { chromium, devices } = require("playwright"); const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "sVC.js"), "utf8"); const INIT = eval(src.match(/const INIT = (\(\) => \{[\s\S]*?\n\};)/)[1]);
const URL = process.env.URL || "http://localhost:8766/";
(async () => { const R = []; const rec = (n, ok, i) => { R.push(!!ok); console.log((ok ? "PASS " : "FAIL ") + n + (ok ? "" : "  " + (i || ""))); };
  const b = await chromium.launch(); const c = await b.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" }); await c.addInitScript(INIT); await c.addInitScript(() => sessionStorage.setItem("rd-hoy", "1")); const p = await c.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(URL + "#leer"); await p.waitForTimeout(1200); await p.evaluate(() => { location.hash = "#podcast-a1-2"; }); await p.waitForTimeout(1500);
  await p.click('#litem [data-act="l-jump"]:has-text("Dictation")'); await p.waitForTimeout(900);
  const inp = await p.$("#litem .dict input"); await inp.click(); await p.setViewportSize({ width: 412, height: 400 }); await p.waitForTimeout(1300); // keyboard open
  const st = await p.evaluate(() => { const i = document.activeElement.getBoundingClientRect(), pl = document.querySelector("#litem .player"), pill = document.getElementById("hoypill"), vis = (e) => !!e && getComputedStyle(e).display !== "none";
    return { typing: document.body.classList.contains("rl-typing"), top: i.top, bot: i.bottom, vh: innerHeight, pane: document.getElementById("lhead").getBoundingClientRect().bottom, player: vis(pl), pill: vis(pill) }; });
  rec("The dictation box is on screen above the keyboard, not under the title pane", st.typing && st.top >= 40 && st.bot <= st.vh && st.pane <= st.top, JSON.stringify(st));
  rec("While typing, the player and the «Today's session» pill step aside", !st.player && !st.pill, JSON.stringify(st));
  await p.evaluate(() => document.activeElement.blur()); await p.setViewportSize({ width: 412, height: 915 }); await p.waitForTimeout(500);
  const back = await p.evaluate(() => ({ typing: document.body.classList.contains("rl-typing"), pos: getComputedStyle(document.getElementById("lhead")).position }));
  rec("Keyboard closed: the pane is pinned again", !back.typing && back.pos === "sticky", JSON.stringify(back));
  rec("No page errors", !errs.length, errs.join(" | "));
  await b.close(); const bad = R.filter((x) => !x).length; console.log(bad ? bad + " FAILED of " + R.length : "ALL " + R.length + " PASS"); process.exit(bad ? 1 : 0); })();
