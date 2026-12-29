  /* ==FSRS (v457)== one memory model for every card (flashcards, synonyms, Word Builder): FSRS-6, default parameters.
     Formulas and parameters: open-spaced-repetition (ts-fsrs 5.4.2, MIT). S = days until recall falls to 90 %, D = difficulty 1–10.
     Why it replaced SM-2, and what it was checked against: tools/LEARNING_RESEARCH.md. */
  const FS_W = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
  const fsC = (x, a, b) => Math.min(b, Math.max(a, x)), FS_F = Math.pow(0.9, -1 / FS_W[20]) - 1, FS_MAX = 3650;
  function fsD0(g) { return FS_W[4] - Math.exp((g - 1) * FS_W[5]) + 1; }
  function fsR(days, S) { return Math.pow(1 + FS_F * Math.max(0, days) / S, -FS_W[20]); }
  /* what one answer (1 again, 2 hard, 3 good, 4 easy) does to a memory {S, D}; `days` since the last answer, 0 = the same day */
  function fsNext(m, g, days) { const w = FS_W;
    if (!m || !m.S) return { S: Math.max(w[g - 1], 0.1), D: fsC(fsD0(g), 1, 10) };
    const S = m.S, D = m.D, R = fsR(days, S); let s2;
    if (days < 1) { const k = Math.pow(S, -w[19]) * Math.exp(w[17] * (g - 3 + w[18])); s2 = S * (g >= 2 ? Math.max(k, 1) : k); }
    else if (g === 1) s2 = Math.min(w[11] * Math.pow(D, -w[12]) * (Math.pow(S + 1, w[13]) - 1) * Math.exp((1 - R) * w[14]), S / Math.exp(w[17] * w[18]));
    else s2 = S * (1 + Math.exp(w[8]) * (11 - D) * Math.pow(S, -w[9]) * (Math.exp((1 - R) * w[10]) - 1) * (g === 2 ? w[15] : 1) * (g === 4 ? w[16] : 1));
    const d1 = D - w[6] * (g - 3) * (10 - D) / 9;
    return { S: fsC(s2, 0.001, 36500), D: fsC(w[7] * fsD0(4) + (1 - w[7]) * d1, 1, 10) }; }
  const fsDays = (S) => fsC(Math.round(S), 1, FS_MAX);
  /* the next interval for a remembered card: Hard < Good < Easy, always */
  function fsIvl(m, g, days) { const h = fsDays(fsNext(m, 2, days).S), G = fsDays(fsNext(m, 3, days).S), hh = Math.min(h, G), gg = Math.max(G, hh + 1), ee = Math.max(fsDays(fsNext(m, 4, days).S), gg + 1); return m && m.S && days >= 1 ? (g === 2 ? hh : g === 3 ? gg : ee) : fsDays(fsNext(m, g, days).S); }
  /* a card learned under the old scheduler keeps its place: its interval becomes S, its ease (2.5 = normal) becomes D */
  function fsFromSm2(ivl, ease) { const S = Math.max(1, +ivl || 1), k = Math.exp(FS_W[8]) * Math.pow(S, -FS_W[9]) * (Math.exp(0.1 * FS_W[10]) - 1); return { S, D: fsC(11 - ((+ease || 2.5) - 1) / k, 1, 10) }; }
  /* spread cards learned together (± 5 %), the same for the same card so the button shows what will really happen */
  function fsFuzz(n, id) { if (n < 3) return n; let h = 7; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return Math.max(1, Math.round(n * (0.95 + (h % 1000) / 10000))); }
  window.__fsrs = { next: fsNext, ivl: fsIvl, R: fsR, from: fsFromSm2, w: FS_W, rate: (c, g, dry) => schedule(c, g, dry), cards: () => SRD.c };
  /* ==/FSRS== */
