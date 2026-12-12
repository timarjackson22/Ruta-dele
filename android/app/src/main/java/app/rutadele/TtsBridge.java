package app.rutadele;

import android.content.Intent;
import android.media.AudioAttributes;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

/** Native text-to-speech for the web app: a speechSynthesis replacement plus a background "listen" queue. */
public class TtsBridge implements TextToSpeech.OnInitListener {
    static TtsBridge instance;
    final MainActivity act;
    final WebView web;
    final Handler main = new Handler(Looper.getMainLooper());
    TextToSpeech tts;
    volatile boolean ready = false;

    // listen queue
    int gen = 0;
    JSONArray qItems;
    int qNext = 0, qReps = 3, qGapMs = 1500;
    float qRate = 0.85f;
    boolean qEn = true;
    String esLang = "es-US", enLang = "en-US", esVoice = "", enVoice = "";
    static final int CHUNK = 25;

    TtsBridge(MainActivity act, WebView web) {
        this.act = act;
        this.web = web;
        instance = this;
        tts = new TextToSpeech(act.getApplicationContext(), this);
    }

    @Override
    public void onInit(int status) {
        if (status != TextToSpeech.SUCCESS) return;
        tts.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { Env e = id == null ? null : envs.get(id); if (e != null) flushEnv(id, e, false); event(id, "start"); onsetWatch(id); }
            @Override public void onDone(String id) { Env e = id == null ? null : envs.remove(id); if (e != null) flushEnv(id, e, true); event(id, "end"); }
            @Override public void onError(String id) { if (id != null) envs.remove(id); event(id, "error"); }
            @Override public void onError(String id, int code) { if (id != null) envs.remove(id); event(id, "error"); }
            @Override public void onStop(String id, boolean interrupted) { if (id != null) envs.remove(id); event(id, "stop"); } // v410: a sentence replaced by another (QUEUE_FLUSH) tells the page it stopped (a filler that never «ended» kept a call silent for 30 s)
            // each word as the engine starts it: lets the app keep the highlight and translation exactly with the voice
            @Override public void onRangeStart(String id, int start, int end, int frame) {
                if (id != null && id.startsWith("u:")) js("window.__atts && __atts.ev('word','" + id.substring(2).replaceAll("[^0-9]", "") + "'," + start + ")");
            }
            /* v392 — the voice's own loudness for the lip-sync. The engine hands the app a copy of the audio it will play for a speak()
               request (onAudioAvailable, Android 7+). Its loudness every 20 ms goes to the page, which opens the mouth by it from
               the moment the sentence starts: the lips follow the sound itself, not a guess from the letters or word events. */
            @Override public void onBeginSynthesis(String id, int sr, int fmt, int ch) {
                if (id == null || !id.startsWith("u:")) return;
                Env e = new Env(); e.sr = sr > 0 ? sr : 24000; e.fmt = fmt; e.ch = Math.max(1, ch); e.win = Math.max(1, e.sr / 50); envs.put(id, e);
            }
            @Override public void onAudioAvailable(String id, byte[] audio) {
                Env e = id == null ? null : envs.get(id); if (e == null || audio == null) return;
                synchronized (e) { e.add(audio); }
                long t = System.currentTimeMillis(); if (e.out.length() > 0 && (t - e.sent > 120 || e.out.length() > 600)) { e.sent = t; flushEnv(id, e, false); }
            }
        });
        ready = true;
        js("window.__atts && __atts.voices()");
    }

    void js(final String code) { main.post(() -> web.evaluateJavascript(code, null)); }

    /** one utterance's loudness, 20 ms a value (0–99, a log scale of the RMS), streamed to the page in batches */
    static class Env {
        int sr, fmt, ch, win, n = 0; double sum = 0; long sent = 0; boolean done = false; int carry = -1; StringBuilder out = new StringBuilder();
        /* v397: the same 20 ms frame also gives F1 / F2 / hiss (SpecFrame), sent beside the loudness as «F1.F2.z» */
        StringBuilder spec = new StringBuilder(); double[] fb; SpecFrame sf; boolean specOff = false;
        void push(double v) { sum += v * v; if (fb == null) fb = new double[Math.max(1, win)]; if (n < fb.length) fb[n] = v; if (++n >= win) { double rms = Math.sqrt(sum / n);
            int lv = rms < 1e-5 ? 0 : (int) Math.max(0, Math.min(99, Math.round((20 * Math.log10(rms) + 60) * 99 / 60))); // -60 dBFS → 0, 0 dBFS → 99
            String sp = "0.0.0"; if (!specOff) { try { if (sf == null) sf = new SpecFrame(sr); int[] r = sf.analyse(fb, Math.min(n, fb.length)); sp = r[0] + "." + r[1] + "." + r[2]; } catch (Throwable t) { specOff = true; } }
            n = 0; sum = 0;
            if (out.length() > 0) { out.append(','); spec.append(','); } out.append(lv); spec.append(sp); } }
        void add(byte[] a) {
            if (fmt == android.media.AudioFormat.ENCODING_PCM_8BIT) { for (int i = 0; i < a.length; i += ch) push(((a[i] & 0xff) - 128) / 128.0); return; }
            if (fmt == android.media.AudioFormat.ENCODING_PCM_FLOAT) { java.nio.ByteBuffer b = java.nio.ByteBuffer.wrap(a).order(java.nio.ByteOrder.LITTLE_ENDIAN); while (b.remaining() >= 4 * ch) { push(b.getFloat()); for (int c = 1; c < ch; c++) b.getFloat(); } return; }
            int i = 0; if (carry >= 0 && a.length > 0) { push((short) ((carry & 0xff) | (a[0] << 8)) / 32768.0); carry = -1; i = 1 + 2 * (ch - 1); } // a sample split across two chunks
            for (; i + 1 < a.length; i += 2 * ch) push((short) ((a[i] & 0xff) | (a[i + 1] << 8)) / 32768.0);
            if (i < a.length && ch == 1) carry = a[i] & 0xff;
        }
    }
    final java.util.concurrent.ConcurrentHashMap<String, Env> envs = new java.util.concurrent.ConcurrentHashMap<>();
    void flushEnv(String id, Env e, boolean end) {
        final String vals, sp; synchronized (e) { vals = e.out.toString(); e.out.setLength(0); sp = e.spec.toString(); e.spec.setLength(0); }
        if (vals.isEmpty() && !end) return;
        js("window.__atts && __atts.env && __atts.env('" + id.substring(2).replaceAll("[^0-9]", "") + "','" + vals + "'," + (end ? 1 : 0) + ",'" + sp + "')");
    }
    /* v395 — when the sound really starts. «start» comes when the engine begins a sentence, but the audio reaches the speaker
       0–150 ms later, and that delay changes from sentence to sentence (S24 log: 3–151 ms). A Visualizer on the output mix
       (session 0) measures what is actually playing; the first moment it gets loud after «start» is sent to the page as the
       sentence's onset, so the mouth lines up with the sound of THIS sentence, not an average. Any failure (some phones block
       the output mix) just turns it off: the page falls back to the learned delay. */
    android.media.audiofx.Visualizer viz; boolean vizOff = false; volatile String onId = null; volatile long onT = 0;
    final Runnable onPoll = new Runnable() { public void run() {
        final String id = onId; if (id == null || viz == null) return;
        long el = System.currentTimeMillis() - onT; if (el > 2500) { onId = null; return; }
        try { android.media.audiofx.Visualizer.MeasurementPeakRms m = new android.media.audiofx.Visualizer.MeasurementPeakRms(); viz.getMeasurementPeakRms(m);
            if (m.mRms > -4500) { onId = null; js("window.__atts && __atts.onset && __atts.onset('" + id.substring(2).replaceAll("[^0-9]", "") + "'," + el + ")"); return; } }
        catch (Throwable t) { vizStop("measure: " + t.getClass().getSimpleName()); return; }
        main.postDelayed(this, 12); } };
    void vizStop(String why) { vizOff = true; onId = null; try { if (viz != null) { viz.setEnabled(false); viz.release(); } } catch (Throwable t) {} viz = null; js("window.__vlog && __vlog('call','audio onset meter off: " + why.replace("'", "") + "')"); }
    void onsetWatch(final String id) {
        if (id == null || !id.startsWith("u:") || vizOff) return;
        main.post(() -> {
            if (vizOff) return;
            if (viz == null) { try { if (androidx.core.content.ContextCompat.checkSelfPermission(act, android.Manifest.permission.RECORD_AUDIO) != android.content.pm.PackageManager.PERMISSION_GRANTED) return;
                    viz = new android.media.audiofx.Visualizer(0); viz.setMeasurementMode(android.media.audiofx.Visualizer.MEASUREMENT_MODE_PEAK_RMS); viz.setEnabled(true); }
                catch (Throwable t) { vizStop("start: " + t.getClass().getSimpleName()); return; } }
            onId = id; onT = System.currentTimeMillis(); main.removeCallbacks(onPoll); main.post(onPoll); });
    }
    @JavascriptInterface
    public boolean onsets() { return !vizOff; }

    /** the page asks whether this app sends the voice's loudness */
    @JavascriptInterface
    public boolean envelope() { return true; }
    @JavascriptInterface
    public boolean spectrum() { return true; } // v397: F1 / F2 / hiss frames beside the loudness

    void event(String id, String type) {
        if (id == null) return;
        if (id.startsWith("u:")) { js("window.__atts && __atts.ev('" + type + "','" + id.substring(2).replaceAll("[^0-9]", "") + "')"); return; }
        if (!id.startsWith("q:")) return;
        String[] p = id.split(":");
        if (p.length < 4) return;
        final int g = Integer.parseInt(p[1]), i = Integer.parseInt(p[2]);
        final String k = p[3];
        main.post(() -> {
            if (g != gen) return;
            if ("start".equals(type) && !"end".equals(k)) {
                web.evaluateJavascript("window.__gpNative && __gpNative('pos'," + i + "," + k + ")", null);
                if ("0".equals(k) || (!qEn && "1".equals(k))) ListenService.update(act, word(i));
            } else if (!"start".equals(type) && "end".equals(k)) {
                if (qItems == null) return;
                if (i >= qItems.length() - 1) { finishQueue("done"); return; }
                if (qNext < qItems.length() && i >= qNext - 3) enqueue();
            }
        });
    }

    String word(int i) {
        try { JSONObject o = qItems.getJSONObject(i); return o.optString("show", o.optString("es")) + " · " + o.optString("en"); } catch (Exception e) { return ""; }
    }

    /** Picks the voice for this language. Returns false when the phone has no voice for it: the caller then reports an
     *  error instead of reading Spanish with an English voice (or the other way round). */
    final java.util.HashMap<String, Voice> lastVoice = new java.util.HashMap<>();
    boolean setVoice(String name, String lang) {
        String want = (lang == null || lang.isEmpty() ? "es-US" : lang);
        String wl = want.substring(0, Math.min(2, want.length())).toLowerCase(Locale.ROOT);
        if (name != null && !name.isEmpty()) {
            try {
                for (Voice v : tts.getVoices()) if (v.getName().equals(name) && v.getLocale().getLanguage().toLowerCase(Locale.ROOT).startsWith(wl)) { tts.setVoice(v); lastVoice.put(wl, v); return true; }
            } catch (Exception ignored) { }
        }
        // v275: no name (the page's voice list not loaded yet) or a name the engine no longer lists: keep the voice this
        // language used last time instead of the engine's default voice for the locale (often a woman's) — no voice switching
        Voice keep = lastVoice.get(wl);
        if (keep != null) { try { if (tts.setVoice(keep) == TextToSpeech.SUCCESS) return true; } catch (Exception ignored) { } }
        int r = tts.setLanguage(Locale.forLanguageTag(want));
        // v233: a Latin American country the engine has no voice for (es-PA, es-CO…) must not fall back to Spain's voice
        if ("es".equals(wl) && !want.toUpperCase(Locale.ROOT).endsWith("-ES")) {
            boolean spain = false; try { Voice cv = tts.getVoice(); spain = cv != null && "ES".equalsIgnoreCase(cv.getLocale().getCountry()); } catch (Exception ignored) { }
            if (r == TextToSpeech.LANG_AVAILABLE || r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED || spain) {
                for (String alt : new String[]{"es-US", "es-MX", "es-419"}) {
                    int r2 = tts.setLanguage(Locale.forLanguageTag(alt));
                    boolean sp2 = false; try { Voice cv = tts.getVoice(); sp2 = cv != null && "ES".equalsIgnoreCase(cv.getLocale().getCountry()); } catch (Exception ignored) { }
                    if (r2 >= TextToSpeech.LANG_COUNTRY_AVAILABLE && !sp2) { r = r2; break; }
                }
            }
        }
        if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) return false;
        try { Voice v = tts.getVoice(); if (v != null && !v.getLocale().getLanguage().toLowerCase(Locale.ROOT).startsWith(wl)) return false; } catch (Exception ignored) { }
        return true;
    }

    /** Opens Android's text-to-speech settings, where more (and more natural) voices can be downloaded. */
    @JavascriptInterface
    public void openSettings() {
        main.post(() -> {
            try {
                Intent i = new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                act.startActivity(i);
            } catch (Exception e) {
                try { Intent j = new Intent("com.android.settings.TTS_SETTINGS"); j.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); act.startActivity(j); } catch (Exception ignored) { }
            }
        });
    }

    /** Keeps the screen on while the app is reading aloud (the app dims it itself). */
    @JavascriptInterface
    public void keepScreenOn(final boolean on) {
        main.post(() -> {
            if (on) act.getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else act.getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        });
    }

    /** Screen brightness for this app only: 0.0 to 1.0, or a negative value for the phone's normal brightness. */
    @JavascriptInterface
    public void setBrightness(final float level) {
        main.post(() -> {
            android.view.WindowManager.LayoutParams lp = act.getWindow().getAttributes();
            lp.screenBrightness = level < 0 ? android.view.WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE : Math.max(0.01f, Math.min(1f, level));
            act.getWindow().setAttributes(lp);
        });
    }

    @JavascriptInterface
    public void refreshVoices() { js("window.__atts && __atts.voices()"); }

    // ---------- speechSynthesis replacement ----------
    @JavascriptInterface
    public String voices() {
        if (!ready) return "[]";
        JSONArray out = new JSONArray();
        try {
            Set<String> seen = new HashSet<>();
            for (Voice v : tts.getVoices()) {
                String lang = v.getLocale().toLanguageTag();
                if (!(lang.startsWith("es") || lang.startsWith("en"))) continue;
                if (v.getFeatures() != null && v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                // every distinct voice (Google has several per accent, male and female); skip legacy low-quality ones
                if (seen.contains(v.getName())) continue;
                seen.add(v.getName());
                if (v.getQuality() < Voice.QUALITY_NORMAL) continue;
                JSONObject o = new JSONObject();
                o.put("name", v.getName());
                o.put("lang", lang);
                o.put("network", v.isNetworkConnectionRequired());
                o.put("quality", v.getQuality());
                out.put(o);
            }
        } catch (Exception ignored) { }
        return out.toString();
    }

    @JavascriptInterface
    public void speak(final String id, final String text, final String lang, final float rate, final float pitch, final String voice) {
        main.post(() -> {
            if (!ready) { web.evaluateJavascript("window.__atts && __atts.ev('error','" + id.replaceAll("[^0-9]", "") + "')", null); return; }
            stopQueueSilently();
            if (!setVoice(voice, lang)) { tts.stop(); web.evaluateJavascript("window.__atts && __atts.ev('error','" + id.replaceAll("[^0-9]", "") + "')", null); return; }
            tts.setSpeechRate(rate <= 0 ? 1f : rate);
            tts.setPitch(pitch <= 0 ? 1f : pitch);
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, new Bundle(), "u:" + id);
        });
    }

    /* v392 (Tab S9 FE log 9 Dec 09:10: 2.8–3.8 s of silence between the sentences of a lesson): the page asked for each sentence only
       after the last one ended, so every switch between the Spanish and English online voices waited for the network. speakNext
       queues a sentence behind the one playing (QUEUE_ADD keeps its own voice, rate and pitch), so the engine prepares it meanwhile. */
    @JavascriptInterface
    public boolean queues() { return true; }
    @JavascriptInterface
    public void speakNext(final String id, final String text, final String lang, final float rate, final float pitch, final String voice) {
        main.post(() -> {
            final String n = id.replaceAll("[^0-9]", "");
            if (!ready || !setVoice(voice, lang)) { web.evaluateJavascript("window.__atts && __atts.ev('error','" + n + "')", null); return; }
            tts.setSpeechRate(rate <= 0 ? 1f : rate);
            tts.setPitch(pitch <= 0 ? 1f : pitch);
            tts.speak(text, TextToSpeech.QUEUE_ADD, new Bundle(), "u:" + id);
        });
    }

    @JavascriptInterface
    public void stop() { main.post(() -> { if (ready && qItems == null) tts.stop(); }); }

    @JavascriptInterface
    public boolean speaking() { return ready && tts.isSpeaking(); }

    // ---------- listen queue (keeps playing with the screen off) ----------
    @JavascriptInterface
    public boolean hasQueue() { return true; }

    @JavascriptInterface
    public void queue(final String json) {
        main.post(() -> {
            try {
                JSONObject o = new JSONObject(json);
                gen++;
                qItems = o.getJSONArray("items");
                qNext = o.optInt("start", 0);
                qReps = Math.max(1, o.optInt("reps", 3));
                qGapMs = (int) Math.round(o.optDouble("gap", 1.5) * 1000);
                qRate = (float) o.optDouble("rate", 0.85);
                qEn = o.optBoolean("en", true);
                esLang = o.optString("esLang", "es-US");
                enLang = o.optString("enLang", "en-US");
                esVoice = o.optString("esVoice", "");
                enVoice = o.optString("enVoice", "");
                if (!ready) { finishQueue("stopped"); return; }
                tts.stop();
                act.askNotifications();
                ListenService.start(act, word(qNext));
                enqueue();
            } catch (Exception e) {
                finishQueue("stopped");
            }
        });
    }

    void enqueue() {
        if (qItems == null) return;
        int end = Math.min(qItems.length(), qNext + CHUNK);
        for (int i = qNext; i < end; i++) {
            JSONObject it = qItems.optJSONObject(i);
            if (it == null) continue;
            String pre = "q:" + gen + ":" + i + ":";
            if (qEn) {
                setVoice(enVoice, enLang);
                tts.setSpeechRate(0.95f);
                tts.speak(it.optString("en"), TextToSpeech.QUEUE_ADD, new Bundle(), pre + "0");
                tts.playSilentUtterance(700, TextToSpeech.QUEUE_ADD, pre + "s0");
            }
            setVoice(esVoice, esLang);
            tts.setSpeechRate(qRate);
            for (int r = 1; r <= qReps; r++) {
                tts.speak(it.optString("es"), TextToSpeech.QUEUE_ADD, new Bundle(), pre + r);
                if (r < qReps) tts.playSilentUtterance(qGapMs, TextToSpeech.QUEUE_ADD, pre + "s" + r);
            }
            tts.playSilentUtterance(qGapMs + 800, TextToSpeech.QUEUE_ADD, pre + "end");
        }
        qNext = end;
    }

    @JavascriptInterface
    public void stopQueue() { main.post(this::stopQueueSilently); }

    void stopQueueSilently() {
        if (qItems == null) return;
        gen++;
        qItems = null;
        if (ready) tts.stop();
        ListenService.stop(act);
    }

    void finishQueue(String why) {
        stopQueueSilently();
        web.evaluateJavascript("window.__gpNative && __gpNative('" + why + "')", null);
    }

    /** Called from the notification's Stop button. */
    static void stopFromNotification() {
        if (instance != null) instance.main.post(() -> instance.finishQueue("stopped"));
    }

    void shutdown() {
        stopQueueSilently();
        try { tts.shutdown(); } catch (Exception ignored) { }
    }
}
