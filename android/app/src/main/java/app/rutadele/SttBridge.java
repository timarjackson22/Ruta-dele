package app.rutadele;

import android.content.Context;
import android.content.Intent;
import android.media.AudioManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import org.json.JSONObject;

import java.util.ArrayList;

/** Native speech recognition for the web app (Android WebView has no SpeechRecognition). */
public class SttBridge {
    final MainActivity act;
    final WebView web;
    final Handler main = new Handler(Looper.getMainLooper());
    SpeechRecognizer rec;
    String lang = "es-US";
    boolean interim = true, continuous = false, active = false, pending = false, ended = true;
    // each start() is a new session: late events from the previous one (a delayed end, an error from cancelling it) are ignored
    int sid = 0; boolean stale = false, ready = false, retried = false;
    // the last words shown while speaking; some phones end a segment with "no match" instead of a result, so they are kept
    String lastPartial = "";

    SttBridge(MainActivity act, WebView web) { this.act = act; this.web = web; main.postDelayed(() -> { try { if (act.hasMic()) ensure(); } catch (Exception ignored) { } }, 1500); }

    void end() { if (ended) return; ended = true; keepStop(); js("end", null); }

    /* v381 (Tab S9 FE call log, 8 Dec): the recogniser plays a beep each time it starts listening, and in a call it restarts
       about every 5 s of silence («no match»): a beep again and again. The streams that carry it (system, notification and,
       on Samsung, media) are muted from just before startListening until the mic is open, never longer than 1.5 s. Media is
       left alone while anything plays on it (Profe's voice). Unmuted on every path; nothing else is changed. */
    boolean[] quietM = new boolean[3]; boolean quiet = false;
    static final int[] QS = { AudioManager.STREAM_SYSTEM, AudioManager.STREAM_NOTIFICATION, AudioManager.STREAM_MUSIC };
    void hush() {
        try {
            AudioManager am = (AudioManager) act.getSystemService(Context.AUDIO_SERVICE); if (am == null) return;
            if (!quiet) for (int k = 0; k < QS.length; k++) {
                quietM[k] = false;
                if (QS[k] == AudioManager.STREAM_MUSIC && am.isMusicActive()) continue;
                try { if (!am.isStreamMute(QS[k])) { am.adjustStreamVolume(QS[k], AudioManager.ADJUST_MUTE, 0); quietM[k] = true; } } catch (Exception ignored) { } // DND can refuse
            }
            quiet = true; main.removeCallbacks(unhushR); main.postDelayed(unhushR, 1500);
        } catch (Exception ignored) { }
    }
    final Runnable unhushR = this::unhush;
    void unhush() {
        main.removeCallbacks(unhushR); if (!quiet) return; quiet = false;
        try { AudioManager am = (AudioManager) act.getSystemService(Context.AUDIO_SERVICE); if (am == null) return;
            for (int k = 0; k < QS.length; k++) if (quietM[k]) { quietM[k] = false; try { am.adjustStreamVolume(QS[k], AudioManager.ADJUST_UNMUTE, 0); } catch (Exception ignored) { } } } catch (Exception ignored) { }
    }
    /** the page can ask whether this app hushes the beep and reports restarts (APK v381) */
    @JavascriptInterface
    public boolean hushes() { return true; }

    void js(String type, String arg) {
        String a = arg == null ? "null" : JSONObject.quote(arg);
        final int s = sid; // the session this event belongs to: the page ignores events from an older session
        main.post(() -> web.evaluateJavascript("window.__astt && __astt.ev('" + type + "'," + a + "," + s + ")", null));
    }

    /** this version understands "en-US|es-US" (several languages, auto-switching on Android 14+) */
    @JavascriptInterface
    public boolean multiLang() { return true; }

    @JavascriptInterface
    public boolean available() { return SpeechRecognizer.isRecognitionAvailable(act); }

    /** v338: this version falls back to the phone's offline recogniser after a network error (the page reads this flag) */
    @JavascriptInterface
    public boolean offline() { return true; }
    // v338 (S24 vitals 5 Dec 20:48: four «network» errors in a row, ~5 s each, though the offline Spanish model is installed):
    // after a network error the same session is restarted at once with EXTRA_PREFER_OFFLINE, and the next sessions stay offline
    // for 5 minutes, so the learner doesn't wait 5 s for Google's servers on every tap.
    boolean offline = false; long offlineUntil = 0;
    // v394 (S24 9 Dec 18:12: network error → offline → error 13 → online → network error… four times in 20 s, every answer lost):
    // once the offline recogniser has refused the language, it is never tried again in this app run; network errors retry online
    boolean offlineBroken = false; int netTries = 0;

    // v348: the recogniser's evidence (alternatives, confidence, per-word confidence and timing, speech start/end) — sent only
    // when the page asks (TS.sttEv), so the page can tell a sure result from a guess and never correct a word it isn't sure of
    boolean evidence = false;
    @JavascriptInterface
    public boolean evidence() { return true; }
    @JavascriptInterface
    public void setEvidence(final boolean on) { main.post(() -> evidence = on); }

    String evJson(Bundle b) {
        try {
            JSONObject o = new JSONObject();
            ArrayList<String> r = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
            org.json.JSONArray alts = new org.json.JSONArray(); if (r != null) for (String x : r) alts.put(x == null ? "" : x);
            o.put("alts", alts);
            float[] c = b.getFloatArray(SpeechRecognizer.CONFIDENCE_SCORES);
            org.json.JSONArray conf = new org.json.JSONArray(); if (c != null) for (float f : c) conf.put((double) f);
            o.put("conf", conf);
            if (android.os.Build.VERSION.SDK_INT >= 34) {
                ArrayList<android.speech.RecognitionPart> ps = b.getParcelableArrayList(SpeechRecognizer.RECOGNITION_PARTS, android.speech.RecognitionPart.class);
                if (ps != null) {
                    org.json.JSONArray parts = new org.json.JSONArray();
                    for (android.speech.RecognitionPart p : ps) {
                        org.json.JSONArray a = new org.json.JSONArray();
                        a.put(p.getRawText()); a.put(p.getConfidenceLevel()); a.put(p.getTimestampMillis());
                        parts.put(a);
                    }
                    o.put("parts", parts);
                }
            }
            return o.toString();
        } catch (Throwable t) { return null; }
    }
    /* v391 — app-owned microphone audio (beta, Android 13+, only when the page asks: Profe › Settings). The app records the
       microphone into memory (MicKeep) and hands the recogniser a pipe (EXTRA_AUDIO_SOURCE). When the recogniser answers
       «no match» although speech was heard, the kept stretch is sent to it once more (recover) before the page is told;
       and a restarted session reads on from where the last one stopped, so nothing is lost in between.
       Safety: any sign that this phone's recogniser does not take the app's audio turns it off for this run of the app
       (ownOff) and the ordinary microphone path is used again. Nothing is saved; the memory is cleared at the end. */
    boolean own = false, ownOk = true, useOwn = false, recovering = false, ownPend = false, heard = false;
    int ownBefore = 0, ownFail = 0, recovId = 0; long nextFrom = -1, recovEnd = -1;
    final MicKeep keep = new MicKeep(); MicKeep.Feed feed;
    /** v438: the last maxMs of the learner's audio as a base64 WAV (16 kHz mono), once; "" when there is none. Memory only. */
    @JavascriptInterface
    public String clip(int maxMs) {
        try { byte[] pcm = keep.last(maxMs); if (pcm == null || pcm.length < MicKeep.bytes(300)) return "";
            return android.util.Base64.encodeToString(MicKeep.wav(pcm), android.util.Base64.NO_WRAP); } catch (Throwable t) { return ""; }
    }
    @JavascriptInterface
    public boolean clips() { return true; }
    /* v442 (S24 call 19 Dec: «Whisper: no audio kept (0 chars)» on most turns): a clip of more than ~9 s as one base64 string is larger than
       the WebView bridge passes in one call (about 1 MB as UTF-16), so it arrived empty. clipBegin() prepares the clip and says how many
       pieces it has; clipPart(i) hands one piece (120,000 characters) at a time. Memory only; dropped after the last piece or the next clip. */
    String clipB64 = null; static final int CLIP_PART = 120000;
    @JavascriptInterface
    public int clipBegin(int maxMs) {
        try { clipB64 = null; byte[] pcm = keep.last(maxMs); if (pcm == null || pcm.length < MicKeep.bytes(300)) return 0;
            clipB64 = android.util.Base64.encodeToString(MicKeep.wav(pcm), android.util.Base64.NO_WRAP);
            return (clipB64.length() + CLIP_PART - 1) / CLIP_PART; } catch (Throwable t) { clipB64 = null; return 0; }
    }
    @JavascriptInterface
    public String clipPart(int i) {
        String b = clipB64; if (b == null || i < 0) return ""; int a = i * CLIP_PART; if (a >= b.length()) return "";
        int e = Math.min(b.length(), a + CLIP_PART); String out = b.substring(a, e); if (e >= b.length()) clipB64 = null; return out;
    }
    /* v442: the page says whether Whisper (the learner's free Groq key) hears the answers. With it on, a stretch the recogniser returned no
       words for is exactly what Whisper rescues, so it no longer counts toward switching the app's own audio off for the run. */
    volatile boolean whisper = false;
    @JavascriptInterface
    public void setWhisper(boolean on) { whisper = on; }
    @JavascriptInterface
    public boolean ownAudio() { return android.os.Build.VERSION.SDK_INT >= 33; }
    @JavascriptInterface
    public void setOwnAudio(final boolean on) { main.post(() -> own = on); }
    /** for Session vitals: on / off and why */
    @JavascriptInterface
    public String ownState() { return !own ? "off" : !ownOk ? "off for this run" : useOwn ? "on" : "ready"; }
    /* v431 (learner 15 Dec: «my first words get truncated — the mic takes too long to open after Profe speaks»): the recogniser
       needs 0.3–1 s to open after start(), and the page waits for Profe's voice to end before asking. With app-owned audio the
       microphone is now kept from the moment Profe is quiet (prime): the page calls prime() as soon as his voice ends, recording
       starts (memory only) once the phone has stopped speaking, and the next session reads from that point — so what the learner
       says before the recogniser is ready reaches it. Nothing is kept if no session starts within 9 s. */
    long primeFrom = -1, primeAt = 0; int primeGen = 0; boolean capSent = false;
    @JavascriptInterface
    public void prime() { main.post(this::primeNow); }
    void primeNow() {
        if (!ended || !own || !ownOk || android.os.Build.VERSION.SDK_INT < 33) return;
        try { if (!act.hasMic()) return; } catch (Throwable t) { return; }
        if (primeFrom >= 0 && System.currentTimeMillis() - primeAt < 6000) return;
        final int my = ++primeGen; primeWait(my, System.currentTimeMillis());
    }
    void primeWait(final int my, final long t0) {
        if (my != primeGen || !ended) return;
        if (ttsBusy() && System.currentTimeMillis() - t0 < 6000) { main.postDelayed(() -> primeWait(my, t0), 60); return; }
        if (!keep.running() && !keep.start()) return;
        // the position is taken 200 ms after the voice stopped, so its last echo is not handed to the recogniser
        main.postDelayed(() -> { if (my != primeGen || !ended || !keep.running()) return; primeFrom = keep.pos(); primeAt = System.currentTimeMillis(); }, 200);
        main.postDelayed(() -> { if (my == primeGen && ended && keep.running()) { primeFrom = -1; keep.stop(); } }, 9000);
    }
    void feedClose() { if (feed != null) { try { feed.close(); } catch (Throwable ignored) { } feed = null; } }
    void keepStop() { feedClose(); recovering = false; recovId++; nextFrom = -1; if (keep.running()) keep.stop(); useOwn = false; }
    void ownOff(String why) { ownOk = false; js("note", "own audio off for this run: " + why); keepStop(); }
    boolean ttsBusy() { try { return act.tts != null && act.tts.speaking(); } catch (Throwable t) { return false; } }
    /** the recogniser lost a stretch of speech: send the kept audio once more, as one plain session */
    long spAt = 0; // v410: when the phone last reported «speech started» in this session
    String noRecover = "";
    boolean recover(final int my, int e) {
        noRecover = "";
        if (!useOwn) { noRecover = "app-owned audio not in use"; return false; }
        if (recovering) { noRecover = "already sending a stretch"; return false; }
        if (!keep.running() || feed == null) { noRecover = "no recording"; return false; }
        if (ttsBusy()) { noRecover = "Profe was speaking"; return false; }
        int v = keep.voiced(); long vs = keep.voiceStart(), b = keep.pos(), a;
        /* v410 (Tab S9 FE call 11 Dec: five stretches of 0.8–1.7 s after a recognised phrase came back as error 7 and no second
           pass ran — the app's own voice detector had not counted them): the phone's own «speech started» also starts a second pass */
        recovVoiced = v >= 300 && vs >= 0; // v453: only speech the app's own detector heard counts against the second pass
        if (v >= 300 && vs >= 0) a = Math.max(feed.from, Math.max(vs - MicKeep.bytes(450), b - MicKeep.bytes(12000)));
        else if (heard && spAt > 0) { long ago = System.currentTimeMillis() - spAt; a = Math.max(feed.from, Math.max(b - MicKeep.bytes((int) Math.min(12000, ago + 450)), b - MicKeep.bytes(12000))); v = (int) ago; }
        else { noRecover = "no speech counted (voiced " + v + " ms)"; return false; }
        if (b - a < MicKeep.bytes(350)) { noRecover = "stretch too short (" + MicKeep.ms(b - a) + " ms)"; return false; }
        js("note", "recover: error " + e + " after " + v + " ms of speech; sending " + MicKeep.ms(b - a) + " ms to the recogniser again");
        feedClose();
        try { feed = keep.feed(a, b, 900); } catch (Throwable t) { js("note", "recover: no pipe"); return false; }
        recovering = true; recovEnd = b; recovA = a; recovTry = 0; final int id = ++recovId;
        main.postDelayed(() -> recoverGo(my, id), 80); // the recogniser has just reported its error: give it a moment
        main.postDelayed(() -> { if (recovering && id == recovId && my == sid) { js("note", "recover: no answer in 6 s"); try { rec.cancel(); } catch (Throwable ignored) { } recoverDone(my, null); } }, 6000);
        return true;
    }
    long recovA = 0; int recovTry = 0; boolean recovVoiced = false;
    void recoverGo(final int my, final int id) {
        if (!recovering || id != recovId || my != sid) return;
        if (feed == null) { try { feed = keep.feed(recovA, recovEnd, 900); } catch (Throwable t) { recoverDone(my, null); return; } }
        Intent i = intent(false);
        hush();
        try { rec.startListening(i); } catch (Throwable t) { recoverDone(my, null); }
    }
    /** the second pass is over: its words (if any) are the result; then listening goes on from where the kept stretch ended */
    void recoverDone(final int my, String text) {
        if (!recovering) return; recovering = false; recovId++;
        if (text != null && !text.isEmpty()) { ownFail = 0; js("note", "recovered «" + text + "»"); js("final", text); }
        else if (!whisper && recovVoiced && ++ownFail >= 5) ownOff("5 stretches of speech with no words");
        lastPartial = "";
        if (continuous && active) {
            if (text == null || text.isEmpty()) js("note", "reopen after error 7 (recover: nothing)");
            nextFrom = recovEnd;
            main.postDelayed(() -> { if (active && my == sid) listenOnce(); }, 60);
        } else {
            active = false;
            if (text == null || text.isEmpty()) js("error", "no-speech");
            end();
        }
    }

    void sendEvidence(Bundle b) { if (!evidence || b == null) return; String j = evJson(b); if (j != null) js("evidence", j); }

    @JavascriptInterface
    public void start(final String lang, final boolean interim, final boolean continuous) {
        main.post(() -> {
            this.lang = lang == null || lang.isEmpty() ? "es-US" : lang;
            if (!this.lang.equals(langChecked) && rec != null && this.ended) { langChecked = this.lang; warm(); } // v418: report what the service offers for these languages
            this.interim = interim;
            this.continuous = continuous;
            wasOpen = !this.ended; // a session still open: cancel it and give the service a moment before the next one
            primeGen++; // v431: a waiting prime never starts the recording after this session began
            capSent = false;
            sid++; ready = false; retried = false; tries = 0; offline = System.currentTimeMillis() < offlineUntil;
            this.ended = false;
            if (!SpeechRecognizer.isRecognitionAvailable(act)) { js("error", "service-not-allowed"); end(); return; }
            if (!act.hasMic()) { pending = true; act.askMic(); return; }
            active = true;
            ownStart();
            begin();
        });
    }

    /** v391: this session records the microphone itself when the page asked for it and this phone has not refused it */
    void ownStart() {
        feedClose(); recovering = false; recovId++; nextFrom = -1; heard = false;
        if (ownPend && ++ownBefore >= 3) { ownPend = false; ownOff("the recogniser did not open with the app's audio, 3 times in a row"); }
        boolean want = own && ownOk && android.os.Build.VERSION.SDK_INT >= 33;
        if (!want) { if (keep.running()) keep.stop(); useOwn = false; return; }
        if (!keep.running() && !keep.start()) { js("note", "own audio: " + keep.err + "; using the phone's own microphone path"); useOwn = false; return; }
        useOwn = true; ownPend = true;
    }

    void onPermission(boolean ok) {
        if (!pending) return;
        pending = false;
        if (ok) { active = true; ownStart(); begin(); }
        else { js("error", "not-allowed"); end(); }
    }

    int tries = 0;
    /*
     * v222 (S24 log, 17 Nov 2026: "retry 1 after error 11" on nearly every tap, then the start of the sentence lost).
     * Root cause: a new SpeechRecognizer was created (and the old one destroyed) for every session. Google's recognition
     * service drops a client that binds right after the previous one unbinds (ERROR_SERVER_DISCONNECTED = 11), so the
     * first try failed and the retry opened the mic ~0.5-1 s late, while the page already said "Listening".
     * Now: ONE recogniser, created and bound when the app starts and reused for every session. Each session gets its own
     * listener (late events from an older session are ignored by its session id). The recogniser is rebuilt only when the
     * service really dropped it (error 11 / client error), after a pause so the old connection is gone.
     * Continuous listening uses a segmented session on Android 13+: one session across pauses, no restart, no beep, no gap.
     */
    void ensure() {
        if (rec != null) return;
        rec = SpeechRecognizer.createSpeechRecognizer(act);
        warm();
    }
    /** bind the recognition service now, so the first tap does not pay for it */
    void warm() {
        if (android.os.Build.VERSION.SDK_INT < 33 || rec == null) return;
        try {
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH); i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang.split("\\|")[0]);
            rec.checkRecognitionSupport(i, act.getMainExecutor(), new android.speech.RecognitionSupportCallback() {
                @Override public void onSupportResult(android.speech.RecognitionSupport r) { supportNote(r); }
                @Override public void onError(int e) { }
            });
        } catch (Throwable ignored) { }
    }
    String lastDet = "", lastSup = "", langChecked = "";
    /** v418: what the speech service can do for each language the page asks for (on the phone, online, not downloaded) — for Session vitals */
    void supportNote(android.speech.RecognitionSupport r) { try { StringBuilder b = new StringBuilder(); for (String l : lang.split("\\|")) { String st = Recog.has(r.getInstalledOnDeviceLanguages(), l) ? "on the phone" : Recog.has(r.getPendingOnDeviceLanguages(), l) ? "downloading" : Recog.has(r.getOnlineLanguages(), l) ? "online only" : Recog.has(r.getSupportedOnDeviceLanguages(), l) ? "not downloaded" : "not offered"; b.append(b.length() > 0 ? " · " : "").append(l).append(": ").append(st); }
        String t = b.toString(); if (!t.equals(lastSup)) { lastSup = t; js("note", "recogniser languages — " + t); } } catch (Throwable ignored) { } }
    void rebuild() { if (rec != null) { try { rec.cancel(); rec.destroy(); } catch (Exception ignored) { } rec = null; } }
    boolean segmented = false, gotSegment = false, wasOpen = false;

    void begin() {
        final int my = sid;
        ensure();
        final boolean settle = wasOpen; wasOpen = false;
        if (settle) { try { rec.cancel(); } catch (Exception ignored) { } } // end what the previous session left open; same connection
        rec.setRecognitionListener(new RecognitionListener() {
            boolean mine() { return my == sid; }
            @Override public void onReadyForSpeech(Bundle b) { if (!mine()) return; if (useOwn) { ownPend = false; ownBefore = 0; } if (recovering) return; boolean first = !ready; ready = true; tries = 0;
                // the start beep plays right after this: unmute a moment later. A restart tells the page it is listening again.
                main.removeCallbacks(unhushR); main.postDelayed(unhushR, 450);
                if (first) js("start", null); else js("note", "ready again"); }
            @Override public void onBeginningOfSpeech() { if (mine()) { heard = true; spAt = System.currentTimeMillis(); } if (mine() && evidence && !recovering) js("speech", "start"); }
            @Override public void onRmsChanged(float v) { }
            @Override public void onBufferReceived(byte[] b) { }
            @Override public void onEndOfSpeech() { if (mine() && evidence && !recovering) js("speech", "end"); }
            @Override public void onEvent(int t, Bundle b) { }
            // v418: which language the recogniser thinks it heard (Android 14+, when two languages are allowed) — for Session vitals
            @Override public void onLanguageDetection(Bundle b) { if (!mine() || b == null) return; try { String l = b.getString(SpeechRecognizer.DETECTED_LANGUAGE); int c = b.getInt(SpeechRecognizer.LANGUAGE_DETECTION_CONFIDENCE_LEVEL, -1);
                if (l != null && !l.equals(lastDet)) { lastDet = l; js("note", "language heard: " + l + " (confidence level " + c + ")"); } } catch (Throwable ignored) { } }
            @Override public void onPartialResults(Bundle b) {
                if (!mine()) return;
                ArrayList<String> r = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (r != null && !r.isEmpty() && !r.get(0).isEmpty()) { lastPartial = r.get(0); ownFail = 0; if (interim) js("partial", r.get(0)); }
            }
            // segmented session (Android 13+): each pause gives a segment; the session (and the mic) stays open
            @Override public void onSegmentResults(Bundle b) {
                if (!mine()) return; gotSegment = true; ownFail = 0; spAt = 0; if (useOwn && keep.running()) keep.mark(keep.pos());
                ArrayList<String> r = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (r != null && !r.isEmpty() && !r.get(0).isEmpty()) { sendEvidence(b); js("final", r.get(0)); }
                else if (!lastPartial.isEmpty()) js("final", lastPartial);
                lastPartial = "";
            }
            @Override public void onEndOfSegmentedSession() {
                if (!mine()) return;
                if (!lastPartial.isEmpty()) { js("final", lastPartial); lastPartial = ""; }
                if (continuous && active) { main.postDelayed(() -> { if (active && my == sid) listenOnce(); }, 60); }
                else { active = false; end(); }
            }
            @Override public void onResults(Bundle b) { netTries = 0;
                if (!mine()) return;
                ArrayList<String> r = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (recovering) { String t = r != null && !r.isEmpty() && !r.get(0).isEmpty() ? r.get(0) : lastPartial; if (t != null && !t.isEmpty() && r != null && !r.isEmpty() && t.equals(r.get(0))) sendEvidence(b); recoverDone(my, t); return; }
                ownFail = 0;
                if (r != null && !r.isEmpty() && !r.get(0).isEmpty()) { sendEvidence(b); js("final", r.get(0)); }
                else if (!lastPartial.isEmpty()) js("final", lastPartial);
                lastPartial = "";
                if (continuous && active) { main.postDelayed(() -> { if (active && my == sid) listenOnce(); }, 60); }
                else { active = false; end(); }
            }
            @Override public void onError(int e) {
                if (!mine() || ended) return;
                if (recovering) {
                    // the recogniser was still busy with the session that failed: once more, a little later
                    if ((e == SpeechRecognizer.ERROR_RECOGNIZER_BUSY || e == SpeechRecognizer.ERROR_CLIENT) && lastPartial.isEmpty() && recovTry++ == 0) { feedClose(); final int id = recovId; main.postDelayed(() -> recoverGo(my, id), 250); return; }
                    String t = lastPartial; js("note", "recover: " + (t.isEmpty() ? "nothing (error " + e + ")" : "kept the words heard (error " + e + ")")); recoverDone(my, t); return; }
                // v391: speech was heard and the recogniser has no words for it: the kept audio goes to it once more first
                noRecover = "";
                if (useOwn && ready && active && lastPartial.isEmpty() && (e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) && recover(my, e)) return;
                // v391: this phone's recogniser refuses the app's audio (an error before it opens, twice): the ordinary path from now on
                if (useOwn && !ready && active && e != SpeechRecognizer.ERROR_RECOGNIZER_BUSY && ++ownBefore >= 3) { ownPend = false; ownOff("error " + e + " before the recogniser opened"); main.postDelayed(() -> { if (sid == my && active) listenOnce(); }, 150); return; }
                js("note", "error " + e + (ready ? " after open" : " before open") + (useOwn && (e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) ? " · no second pass: " + (noRecover.isEmpty() ? (!ready ? "not open" : !lastPartial.isEmpty() ? "words already heard" : "skipped") : noRecover) : "")); // v328: every native error is in Session vitals; v410: why the kept audio was not sent again
                // v338: no connection to Google's servers: the phone's offline recogniser, now and for the next 5 minutes
                if ((e == SpeechRecognizer.ERROR_NETWORK || e == SpeechRecognizer.ERROR_NETWORK_TIMEOUT || e == SpeechRecognizer.ERROR_SERVER) && active && !offline && offlineBroken && netTries < 6) {
                    netTries++; js("note", "network error " + e + ": the offline recogniser has no Spanish here, trying online again (" + netTries + ")");
                    if (!lastPartial.isEmpty()) { js("final", lastPartial); lastPartial = ""; }
                    main.postDelayed(() -> { if (sid == my && active) listenOnce(); }, 400L + 300L * netTries);
                    return;
                }
                if ((e == SpeechRecognizer.ERROR_NETWORK || e == SpeechRecognizer.ERROR_NETWORK_TIMEOUT || e == SpeechRecognizer.ERROR_SERVER) && active && !offline && !offlineBroken) {
                    offline = true; offlineUntil = System.currentTimeMillis() + 5 * 60 * 1000;
                    js("note", "network error " + e + ": switching to the phone's offline recogniser");
                    if (!lastPartial.isEmpty()) { js("final", lastPartial); lastPartial = ""; }
                    main.postDelayed(() -> { if (sid == my && active) listenOnce(); }, 150);
                    return;
                }
                // v374 (S24, 7 Dec 14:15): the offline recogniser answered every session with error 13 «language not supported»:
                // the call's mic was dead for the 5 offline minutes. Offline without Spanish → back to the online recogniser at once.
                if (offline && (e == 12 || e == 13) && active) {
                    offline = false; offlineUntil = 0; offlineBroken = true;
                    js("note", "offline recogniser has no " + lang + " (error " + e + "): back to the online recogniser");
                    main.postDelayed(() -> { if (sid == my && active) listenOnce(); }, 150);
                    return;
                }
                // the service dropped this client: rebuild the recogniser once the old connection has gone, then try again (silently)
                // a "client" error right at the start is usually the echo of cancelling the previous session: just start again
                if (e == SpeechRecognizer.ERROR_CLIENT && !ready && active && tries == 0) { tries++; main.postDelayed(() -> { if (sid == my && active) listenOnce(); }, 200); return; }
                if ((e == 11 || e == SpeechRecognizer.ERROR_CLIENT) && active && tries < 3) {
                    tries++; js("note", "rebuild " + tries + " after error " + e + (ready ? " (mid-session)" : ""));
                    rebuild(); main.postDelayed(() -> { if (sid == my && active) { ensure(); begin(); } }, 350L * tries);
                    return;
                }
                // the microphone is still held (wake listener, Profe's voice ending): same recogniser, short wait
                if ((e == SpeechRecognizer.ERROR_RECOGNIZER_BUSY || e == SpeechRecognizer.ERROR_AUDIO) && !ready && active && tries < 4) {
                    tries++; js("note", "retry " + tries + " after error " + e);
                    main.postDelayed(() -> { if (sid == my && active) listenOnce(); }, 200L * tries);
                    return;
                }
                // the segmented session isn't supported by this recogniser: plain sessions from now on
                if (segmented && !gotSegment && !ready && active && (e == SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE || e == 14 || e == 15)) { noSeg = true; main.post(() -> { if (sid == my && active) listenOnce(); }); return; }
                if (!lastPartial.isEmpty() && (e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT)) { js("final", lastPartial); lastPartial = ""; if (!continuous || !active) { active = false; end(); return; } }
                if (!active && (e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT || e == SpeechRecognizer.ERROR_CLIENT)) { end(); return; }
                if (continuous && active && ready && (e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT)) {
                    js("note", "reopen after error " + e); // v381: the page shows «one moment» until «ready again»
                    main.postDelayed(() -> { if (active && my == sid) listenOnce(); }, 60);
                    return;
                }
                active = false;
                js("error", code(e) + (ready ? "" : " (before the mic opened, code " + e + ")"));
                end();
            }
        });
        if (settle) main.postDelayed(() -> { if (my == sid && active) listenOnce(); }, 150); else listenOnce();
    }
    boolean noSeg = false;

    // words the recognizer should favour (the conversation and the page the learner is on)
    final ArrayList<String> bias = new ArrayList<>();

    @JavascriptInterface
    public void setBias(String json) {
        main.post(() -> {
            bias.clear();
            try { org.json.JSONArray a = new org.json.JSONArray(json); for (int k = 0; k < a.length() && k < 100; k++) bias.add(a.getString(k)); } catch (Exception ignored) { }
        });
    }

    void listenOnce() {
        lastPartial = ""; heard = false; spAt = 0; // v453 (Tab 28 Dec 17:32: one 0.4 s noise was counted again as «6171 ms», then «11786 ms» of speech in the two silent sessions after it, and the app's own audio was switched off)
        Intent i = intent(true);
        hush();
        try { rec.startListening(i); }
        catch (Exception e) { rebuild(); final int my = sid; main.postDelayed(() -> { if (sid == my && active) { ensure(); begin(); } }, 350); }
    }

    /** the recognition request; live = the ordinary session (segmented when continuous), else one plain pass over kept audio */
    Intent intent(boolean live) {
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        if (android.os.Build.VERSION.SDK_INT >= 33 && !bias.isEmpty()) i.putStringArrayListExtra(RecognizerIntent.EXTRA_BIASING_STRINGS, new ArrayList<>(bias));
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        // "en-US|es-US": listen for the first language and, on Android 14+, also detect and switch to the others
        // (hands-free commands are often English while practice is Spanish; the Spanish recogniser turned «level A1» into «Levy One»)
        String[] langs = lang.split("\\|"); String primary = langs[0];
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, primary);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, primary);
        if (offline) i.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
        if (langs.length > 1 && android.os.Build.VERSION.SDK_INT >= 34 && !offline) {
            ArrayList<String> all = new ArrayList<>(java.util.Arrays.asList(langs));
            i.putExtra(RecognizerIntent.EXTRA_ENABLE_LANGUAGE_DETECTION, true);
            i.putStringArrayListExtra(RecognizerIntent.EXTRA_LANGUAGE_DETECTION_ALLOWED_LANGUAGES, all);
            i.putExtra(RecognizerIntent.EXTRA_ENABLE_LANGUAGE_SWITCH, RecognizerIntent.LANGUAGE_SWITCH_BALANCED);
            i.putStringArrayListExtra(RecognizerIntent.EXTRA_LANGUAGE_SWITCH_ALLOWED_LANGUAGES, all);
        }
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, interim);
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, evidence ? 5 : 1);
        if (evidence && android.os.Build.VERSION.SDK_INT >= 34) {
            i.putExtra(RecognizerIntent.EXTRA_REQUEST_WORD_CONFIDENCE, true);
            i.putExtra(RecognizerIntent.EXTRA_REQUEST_WORD_TIMING, true);
        }
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, !live ? 600 : continuous ? 3500 : 2000);
        segmented = false; gotSegment = false;
        if (useOwn && android.os.Build.VERSION.SDK_INT >= 33) {
            if (live) { // read on from where the last session stopped (a restart), else from a moment before now
                feedClose();
                long p = keep.pos(), from = nextFrom >= 0 ? nextFrom : (primeFrom >= 0 && primeFrom <= p && System.currentTimeMillis() - primeAt < 9000) ? Math.max(primeFrom, p - MicKeep.bytes(3000)) : Math.max(0, p - MicKeep.bytes(ready ? 250 : 0));
                if (nextFrom < 0 && primeFrom >= 0 && from == Math.max(primeFrom, p - MicKeep.bytes(3000))) js("note", "kept " + MicKeep.ms(p - from) + " ms of audio from before the mic opened");
                nextFrom = -1; primeFrom = -1;
                try { feed = keep.feed(from, -1, 0); keep.mark(feed.from); } catch (Throwable t) { feed = null; }
            }
            if (feed != null && feed.read != null) {
                /* v431: the app's own recording already holds what the learner says from here, so the page may show «speak now»
                   before the recogniser itself reports it is ready (once per session) */
                if (live && !ready && !capSent) { capSent = true; js("note", "capturing"); }
                i.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE, feed.read);
                i.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_CHANNEL_COUNT, 1);
                i.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_ENCODING, android.media.AudioFormat.ENCODING_PCM_16BIT);
                i.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_SAMPLING_RATE, MicKeep.RATE);
            } else if (live) { ownOff("no pipe for the audio"); }
        }
        if (live && continuous && !noSeg && android.os.Build.VERSION.SDK_INT >= 33) {
            // one session through the learner's pauses (the page decides when they have finished and stops it)
            segmented = true;
            i.putExtra(RecognizerIntent.EXTRA_SEGMENTED_SESSION, RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS);
            i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 2000); // v329: a thinking pause of 1.2–2 s no longer splits the sentence (words were lost at the joins)
        }
        return i;
    }

    static String code(int e) {
        switch (e) {
            case SpeechRecognizer.ERROR_NO_MATCH:
            case SpeechRecognizer.ERROR_SPEECH_TIMEOUT: return "no-speech";
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS: return "not-allowed";
            case SpeechRecognizer.ERROR_NETWORK:
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
            case SpeechRecognizer.ERROR_SERVER: return "network";
            case SpeechRecognizer.ERROR_AUDIO: return "audio-capture";
            case 12: case 13: return "language-not-supported";
            default: return "aborted";
        }
    }

    @JavascriptInterface
    public void stop() {
        main.post(() -> {
            if (rec == null) return;
            active = false; hush(); main.removeCallbacks(unhushR); main.postDelayed(unhushR, 400); // the closing beep only: Profe may answer soon
            if (recovering) return; // the second pass is about to answer: its words are the result, then the session ends (recoverDone)
            rec.stopListening();
            if (feed != null) { final MicKeep.Feed f = feed; main.postDelayed(() -> { try { f.close(); } catch (Throwable ignored) { } }, 300); } // v391: the end of the app's audio
            final int my = sid;
            // the recogniser never sent a result after Stop: the words shown so far become the final result instead of being lost
            main.postDelayed(() -> { if (sid == my && !ended) { if (!lastPartial.isEmpty()) { js("final", lastPartial); lastPartial = ""; } end(); } }, 2500);
        });
    }

    @JavascriptInterface
    public void cancel() {
        main.post(() -> {
            active = false;
            if (rec != null) { hush(); rec.cancel(); main.removeCallbacks(unhushR); main.postDelayed(unhushR, 400); }
            keepStop();
            end();
        });
    }

    /** the app left the front: never keep recording */
    void pauseKeep() { main.post(() -> { if (keep.running()) { active = false; try { if (rec != null) rec.cancel(); } catch (Throwable ignored) { } keepStop(); end(); } }); }

    void destroy() { unhush(); keepStop(); if (rec != null) { rec.destroy(); rec = null; } }
}
