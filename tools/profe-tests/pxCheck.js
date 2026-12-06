// in-page checker: returns issues for the current view
window.__pxCheck = function (tag) {
  document.querySelectorAll(".pa-toast, .toast, #coach-toast").forEach((t) => (t.style.display = "none"));
  const vw = innerWidth, vh = innerHeight, out = [];
  const vis = (el) => { for (let e = el; e && e !== document.documentElement; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) return false; } return true; };
  const opac = (el) => { let o = 1; for (let e = el; e && e !== document.documentElement; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
  // fixed / sticky controls currently on screen
  const ctrls = [...document.querySelectorAll("body *")].filter((e) => { const cs = getComputedStyle(e); if (cs.position !== "fixed" && cs.position !== "sticky") return false; if (!vis(e)) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh && r.width < vw * 1.01; })
    .flatMap((e) => [...e.querySelectorAll("button, a, [role=button], input, .lf-nav, .tabbar")].concat([e]).filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 && vis(x) && r.width < vw * .9; }));
  const ctrlRects = ctrls.map((e) => [e, e.getBoundingClientRect()]);
  const tw = document.createTreeWalker(document.querySelector("main") || document.body, NodeFilter.SHOW_TEXT);
  const seenEl = new Set();
  for (let n; (n = tw.nextNode());) {
    const txt = n.nodeValue.trim(); if (!txt) continue; const el = n.parentElement; if (!el || seenEl.has(el)) continue;
    if (el.closest("script,style,noscript,svg title,[aria-hidden=true] .sr-only")) continue;
    if (el.closest(".sr-only, .chpgin, .lh-meta, #px-dock")) continue;
    if (!vis(el)) continue;
    if (el.checkVisibility && !el.checkVisibility()) continue; // v338: text in a closed <details> keeps a size but is not shown
    const rg = document.createRange(); rg.selectNodeContents(n); const rs = [...rg.getClientRects()].filter((r) => r.width > 1 && r.height > 1);
    if (!rs.length) continue;
    const dockTop = vh - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--dock-h")) || 0) + 14; const onScreen = rs.filter((r) => r.bottom > 0 && r.top < vh && r.bottom < dockTop + 6); if (!onScreen.length) continue;
    // nearest clipping ancestor
    let clip = null; for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (/(auto|scroll|hidden|clip)/.test(cs.overflowX)) { clip = e; break; } }
    const cr = clip && clip.getBoundingClientRect();
    const name = (el.className && typeof el.className === "string" ? "." + el.className.split(" ")[0] : el.tagName.toLowerCase()) + " «" + txt.slice(0, 40) + "»";
    for (const r of onScreen) {
      if (clip && cr.width > 20) {
        if (r.left < cr.left - 1 || r.right > cr.right + 1) { const scrollable = clip.scrollWidth > clip.clientWidth + 1 && /(auto|scroll)/.test(getComputedStyle(clip).overflowX);
          if (!scrollable || clip.scrollLeft > 0 || r.left < cr.left - 1) { out.push(["clipped-x", name, "clip=" + (clip.className || clip.tagName) + " sl=" + clip.scrollLeft]); seenEl.add(el); break; } }
      } else if (r.right > vw + 1 || r.left < -1) { out.push(["off-viewport", name, Math.round(r.left) + ".." + Math.round(r.right)]); seenEl.add(el); break; }
      const hit = ctrlRects.find(([c, cr2]) => !c.contains(el) && !el.contains(c) && r.left < cr2.right - 2 && r.right > cr2.left + 2 && r.top < cr2.bottom - 2 && r.bottom > cr2.top + 2);
      if (hit) { const c = hit[0]; out.push(["under-control", name, (c.className && typeof c.className === "string" ? c.className.split(" ")[0] : c.tagName) + (c.id ? "#" + c.id : "")]); seenEl.add(el); break; }
    }
    const o = opac(el); if (o < .5 && !seenEl.has(el)) { out.push(["faint-text", name, "opacity " + o.toFixed(2)]); seenEl.add(el); }
  }
  // scroll containers pre-scrolled sideways
  document.querySelectorAll("main *").forEach((e) => { if (e.scrollLeft > 0 && vis(e) && !/(carousel|pals|lh-pills|lh-seg|gtm-scroll|strip|rail|tabs)/.test(e.className)) out.push(["pre-scrolled", (e.className || e.tagName) + "", "scrollLeft " + e.scrollLeft]); });
  const OK_RAIL = /(carousel|pals|lh-pills|lh-seg|lh-jump|gtm-scroll|strip|rail|tabs|chips|t-sugg|seg|kgo|kpis|vchips|ttabs|tseg|hscroll|scroller|filmstrip|deck|shelf)/;
  document.querySelectorAll("main *, #tutor *").forEach((e) => { const cs = getComputedStyle(e); if (!/(auto|scroll)/.test(cs.overflowX)) return; if (e.scrollWidth <= e.clientWidth + 2 || !vis(e)) return; const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh || r.height < 8) return;
    let cls = typeof e.className === "string" ? e.className : ""; if (OK_RAIL.test(cls) || OK_RAIL.test(e.parentElement && typeof e.parentElement.className === "string" ? e.parentElement.className : "")) return;
    out.push(["sideways-scroll", (cls || e.tagName) + " «" + e.textContent.trim().slice(0, 40) + "»", e.scrollWidth + ">" + e.clientWidth]); });
  if (document.documentElement.scrollWidth > vw + 1) out.push(["page-hscroll", "document", document.documentElement.scrollWidth + ">" + vw]);
  return out.map((x) => [tag].concat(x));
};
