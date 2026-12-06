  /* ==CHECKS== Active learning (15 Nov 2026): short "Check yourself" questions right after the part of a lesson or guide that teaches them.
     The questions come from the lesson's own practice pool, assigned by what they test; later checks also bring back one question from earlier.
     The full practice at the end stays as a mixed review (it is what completes a unit). Re-run tools/patch_checks.py to update. */
  const QC = {};
  function qcAssign(items, secs) { // items: pxItems(o); secs: [{ text }] → array (one per section) of item indices
    const T = secs.map((s) => toksOf(s.text)), df = {}; T.forEach((t) => t.forEach((w) => (df[w] = (df[w] || 0) + 1)));
    const idf = (w) => Math.log(1 + secs.length / (df[w] || 1)), cap = Math.ceil(items.length / Math.max(1, secs.length)) + 1;
    const out = secs.map(() => []), scored = items.map((it, k) => { const toks = toksOf([it.q, (it.a || []).join(" "), (it.opts || []).join(" "), it.why].join(" "));
      const sc = T.map((t) => { let n = 0; toks.forEach((w) => { if (t.has(w)) n += idf(w); }); return n; }); return { k, sc, best: Math.max(...sc) }; });
    // v340: never before it is taught. A question that names a verb in brackets («(ser)», «(llamarse — Spain)») goes to the section that
    // teaches that verb or a later one; a question whose answer uses a word first shown in a later section goes there or later
    // (A1 unit 2 put «Ellos ___ de Brasil. (ser)» under the subject pronouns, before the ser table).
    const wset = (t) => new Set(strip(String(t || "").toLowerCase()).match(/[a-zñ]{2,}/g) || []);
    const head = secs.map((s) => { let h = ""; try { const j = JSON.parse(s.text); h = Array.isArray(j) ? "" : [j.t, (j.h || []).join(" ")].join(" "); } catch (e) {} return wset(h); });
    const need = items.map((it) => { const hint = /\(([a-záéíóúñ]+(?:ar|er|ir|ír)(?:se)?)(?![a-záéíóúñ])[^)]*\)/i.exec(String(it.q || "")); if (!hint) return 0;
      const w = strip(hint[1].toLowerCase()), f = head.findIndex((t) => t.has(w)); return f > 0 ? f : 0; });
    scored.sort((a, b) => b.best - a.best).forEach((x) => { const lo = need[x.k] || 0, order = x.sc.map((v, i) => [v, i]).filter(([, i]) => i >= lo).sort((a, b) => b[0] - a[0] || a[1] - b[1]); const pick = order.find(([v, i]) => v > 0 && out[i].length < cap);
      if (pick) out[pick[1]].push(x.k); else { const i = out.map((o, j) => [o.length, j]).filter(([, j]) => j >= lo).sort((a, b) => a[0] - b[0])[0]; out[i ? i[1] : out.length - 1].push(x.k); } });
    out.forEach((o) => o.sort((a, b) => a - b));
    return out;
  }
  function qcBuild(key, o, secs) { // 15 Nov 2026: one "Check yourself" card per section, opening interactive skill drills for it (tools/skilldrills.js)
    QC[key] = { items: pxItems(o), key };
    return secs.map((_, si) => { try { return skCard(key, si); } catch (e) { return ""; } });
  }
  function qcItem(key, k, it, rev) {
    const head = '<p class="qcq"><span class="qct">' + (rev ? "↺ From earlier · " : "") + PXT[it.t][0] + "</span>" + blanks(it.q) + "</p>";
    const body = it.t === "mc" ? '<div class="qcopts">' + it.opts.map((o, i) => '<button class="btn small" data-act="qc-pick" data-key="' + esc(key) + '" data-k="' + k + '" data-v="' + i + '">' + esc(o) + "</button>").join("") + "</div>"
      : '<form class="qcform" data-key="' + esc(key) + '" data-k="' + k + '"><input class="qcin" autocomplete="off" autocapitalize="off" spellcheck="false" lang="es" aria-label="Your answer" placeholder="' + (it.t === "tr" ? "Translate…" : it.t === "fix" ? "Write it correctly…" : "Your answer…") + '"><button class="btn small primary" type="submit">Check</button><button class="btn small" type="button" data-act="qc-show" data-key="' + esc(key) + '" data-k="' + k + '">Show</button></form>';
    return '<div class="qcitem" data-k="' + k + '">' + head + body + '<div class="qcfb" hidden></div></div>';
  }
  function qcResult(box, it, ok, html) {
    box.classList.add(ok ? "ok" : "no"); const fb = box.querySelector(".qcfb"); fb.hidden = false; fb.innerHTML = html;
    box.querySelectorAll("button, input").forEach((b) => { if (!b.closest(".qcfb")) b.disabled = true; });
    try { sfx(ok); } catch (e) {} try { actAdd(ok ? 2 : 1); if (!ok) mistakeAdd(it, box.closest("[data-qckey]") ? box.closest("[data-qckey]").dataset.qckey : location.hash.slice(1)); } catch (e) {} try { window.__tm && window.__tm(box.closest("[data-qckey]") ? box.closest("[data-qckey]").dataset.qckey : location.hash.slice(1), !!ok, "lesson", it.q); } catch (e) {}
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target.closest('[data-act="qc-pick"],[data-act="qc-show"]'); if (!t) return; const Q = QC[t.dataset.key]; if (!Q) return; const it = Q.items[+t.dataset.k], box = t.closest(".qcitem");
    if (t.dataset.act === "qc-pick") { const v = +t.dataset.v, ok = v === it.c; box.querySelectorAll('[data-act="qc-pick"]').forEach((b, i) => { if (i === it.c) b.classList.add("ok"); }); if (!ok) t.classList.add("no");
      qcResult(box, it, ok, (ok ? "✓ Correct. " : "✗ Not quite. The answer is <b>" + esc(it.opts[it.c]) + "</b>. ") + (it.why ? '<span class="why">' + esc(it.why) + "</span>" : "")); }
    else qcResult(box, it, false, "The answer is <b>" + esc(it.a[0]) + "</b>" + (it.a.length > 1 ? ' <span class="muted">(also: ' + esc(it.a.slice(1).join(" · ")) + ")</span>" : "") + (it.why ? '<span class="why">' + esc(it.why) + "</span>" : ""));
  });
  document.addEventListener("submit", (e) => {
    const f = e.target.closest && e.target.closest(".qcform"); if (!f) return; e.preventDefault(); const Q = QC[f.dataset.key]; if (!Q) return; const it = Q.items[+f.dataset.k], inp = f.querySelector(".qcin"), val = inp.value;
    if (!val.trim()) { inp.classList.add("shake"); inp.focus(); setTimeout(() => inp.classList.remove("shake"), 400); return; }
    const ex = explainAns(val, it.a, it.why), ok = ex.cls === "ok"; qcResult(f.closest(".qcitem"), it, ok, ok ? "✓ Correct." + (it.why ? '<span class="why">' + esc(it.why) + "</span>" : "") : (ex.cls === "near" ? "" : "✗ Not quite. ") + ex.html);
  });
  window.__qc = { assign: qcAssign, store: QC };
  /* ==/CHECKS== */
