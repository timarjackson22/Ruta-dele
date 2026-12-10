package app.rutadele;

/* v397 — what the voice is SAYING, not only how loud it is. For every 20 ms of the audio the speech engine hands the app (the same
   copy the loudness comes from), the vocal tract's two lowest resonances are measured: F1 (how open the jaw is — high for «a»,
   low for «i»/«u») and F2 (front or back — high for «e»/«i», low for «o»/«u», where the lips round), plus how hissy the sound is
   (zero crossings: «s», «f», «j»). Method: linear prediction (LPC, order 12, Levinson–Durbin) on the frame brought down to about
   11 kHz with pre-emphasis and a Hamming window; the peaks of the LPC envelope between 200 Hz and 3.2 kHz are the formants.
   Pure Java, no Android calls, so it is tested on a desktop (tools/profe-tests/specJava.sh). */
public final class SpecFrame {
    static final int ORDER = 12, NB = 100; static final double FMAX = 4000;
    private final int dec; private final double fs; private final double[] cosT, sinT; // per-bin, per-lag tables
    public SpecFrame(int sr) {
        dec = Math.max(1, (int) Math.round(sr / 11025.0)); fs = sr / (double) dec;
        cosT = new double[NB * (ORDER + 1)]; sinT = new double[NB * (ORDER + 1)];
        for (int b = 0; b < NB; b++) { double w = 2 * Math.PI * (b * FMAX / (NB - 1)) / fs; for (int k = 0; k <= ORDER; k++) { cosT[b * (ORDER + 1) + k] = Math.cos(w * k); sinT[b * (ORDER + 1) + k] = Math.sin(w * k); } }
    }
    /** x: one 20 ms frame (samples −1…1). Returns {F1 Hz, F2 Hz, zero-crossing rate ×100, level dB}; F1 = F2 = 0 when the frame is quiet or unvoiced. */
    public int[] analyse(double[] x, int len) {
        double s2 = 0; int zc = 0; for (int i = 0; i < len; i++) { s2 += x[i] * x[i]; if (i > 0 && (x[i] >= 0) != (x[i - 1] >= 0)) zc++; }
        double db = 20 * Math.log10(Math.sqrt(s2 / Math.max(1, len)) + 1e-9); int z = (int) Math.round(100.0 * zc / Math.max(1, len - 1));
        if (db < -38 || z > 30) return new int[] { 0, 0, z, (int) Math.round(db) }; // quiet, or a hiss («s»): no vowel here
        int m = len / dec; if (m < ORDER + 4) return new int[] { 0, 0, z, (int) Math.round(db) };
        double[] y = new double[m];
        for (int i = 0; i < m; i++) { double a = 0; for (int k = 0; k < dec; k++) a += x[i * dec + k]; y[i] = a / dec; }
        for (int i = m - 1; i > 0; i--) y[i] -= 0.95 * y[i - 1];
        for (int i = 0; i < m; i++) y[i] *= 0.54 - 0.46 * Math.cos(2 * Math.PI * i / (m - 1));
        double[] r = new double[ORDER + 1];
        for (int k = 0; k <= ORDER; k++) { double a = 0; for (int i = 0; i + k < m; i++) a += y[i] * y[i + k]; r[k] = a; }
        if (r[0] <= 0) return new int[] { 0, 0, z, (int) Math.round(db) };
        r[0] *= 1.0001;
        double[] a = new double[ORDER + 1], t = new double[ORDER + 1]; a[0] = 1; double e = r[0];
        for (int i = 1; i <= ORDER; i++) { double acc = r[i]; for (int j = 1; j < i; j++) acc += a[j] * r[i - j]; double k = -acc / e;
            System.arraycopy(a, 0, t, 0, ORDER + 1); for (int j = 1; j < i; j++) a[j] = t[j] + k * t[i - j]; a[i] = k; e *= (1 - k * k); if (e <= 0) return new int[] { 0, 0, z, (int) Math.round(db) }; }
        double[] H = new double[NB];
        for (int b = 0; b < NB; b++) { double re = 0, im = 0; int o = b * (ORDER + 1); for (int k = 0; k <= ORDER; k++) { re += a[k] * cosT[o + k]; im -= a[k] * sinT[o + k]; } H[b] = -10 * Math.log10(re * re + im * im + 1e-18); }
        double f1 = 0, f2 = 0;
        for (int b = 1; b < NB - 1; b++) { if (!(H[b] > H[b - 1] && H[b] >= H[b + 1])) continue; double f = b * FMAX / (NB - 1);
            // the peak's exact place from a parabola through the three bins
            double d = (H[b - 1] - H[b + 1]) / (2 * (H[b - 1] - 2 * H[b] + H[b + 1]) - 1e-12); f += d * FMAX / (NB - 1);
            if (f < 200) continue; if (f1 == 0) { if (f < 1100) f1 = f; continue; } if (f > f1 + 200 && f < 3200) { f2 = f; break; } }
        return new int[] { (int) Math.round(f1), (int) Math.round(f2), z, (int) Math.round(db) };
    }
}
