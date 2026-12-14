package app.rutadele;

import android.Manifest;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/**
 * Videos › Identify a song (v425). Records up to 12 s from the microphone into memory only (never a file), turns it into
 * a small WAV (16 kHz mono 16-bit) and sends it to ACRCloud's identify service with the learner's own project keys
 * (entered in Videos › Settings on the phone; never in the app). The sample is dropped as soon as the reply comes,
 * on cancel, and on any error. ACRCloud is called from here because its service doesn't accept requests from web pages.
 * JavaScript: AndroidSong.identify(rid, host, accessKey, secret, secs), AndroidSong.cancel(), AndroidSong.hasMic(),
 * AndroidSong.askMic(). Events: window.__asong.ev(rid, kind, data) with kind = level ("seconds|0-99"), sending,
 * done (ACRCloud's JSON), error ("mic" | "network: …" | "http n" | "keys" | text), cancelled; mic (after askMic: "1"/"0").
 */
public class SongBridge {
    static final int REQ_SONG = 4711;
    static final int RATE = 16000;
    final MainActivity a;
    final WebView web;
    final Handler main = new Handler(Looper.getMainLooper());
    volatile boolean cancel;
    volatile Thread th;

    SongBridge(MainActivity a, WebView web) { this.a = a; this.web = web; }

    void ev(String rid, String kind, String data) {
        String js = "window.__asong&&window.__asong.ev(" + JSONObject.quote(rid) + "," + JSONObject.quote(kind) + "," + JSONObject.quote(data == null ? "" : data) + ")";
        main.post(() -> web.evaluateJavascript(js, null));
    }

    @JavascriptInterface public boolean available() { return true; }
    @JavascriptInterface public boolean hasMic() { return a.hasMic(); }
    @JavascriptInterface public void askMic() { main.post(() -> a.requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_SONG)); }
    void onMic(boolean ok) { ev("", "mic", ok ? "1" : "0"); }

    @JavascriptInterface public void cancel() { cancel = true; }

    @JavascriptInterface
    public void identify(final String rid, final String host, final String key, final String secret, final int secs0) {
        if (th != null) { cancel = true; try { th.join(800); } catch (InterruptedException ignored) {} }
        cancel = false;
        th = new Thread(() -> run(rid, host, key, secret, Math.max(4, Math.min(12, secs0))), "song-id");
        th.start();
    }

    void run(String rid, String host, String key, String secret, int secs) {
        if (!a.hasMic()) { ev(rid, "error", "mic"); return; }
        if (host == null || key == null || secret == null || host.trim().isEmpty() || key.trim().isEmpty() || secret.trim().isEmpty()) { ev(rid, "error", "keys"); return; }
        byte[] pcm;
        AudioRecord rec = null;
        try {
            int min = AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
            rec = new AudioRecord(MediaRecorder.AudioSource.MIC, RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, Math.max(min, RATE));
            if (rec.getState() != AudioRecord.STATE_INITIALIZED) { ev(rid, "error", "mic busy"); return; }
            ByteArrayOutputStream buf = new ByteArrayOutputStream(RATE * 2 * secs);
            byte[] b = new byte[RATE / 10 * 2]; // 100 ms
            rec.startRecording();
            long t0 = System.currentTimeMillis(), lastEv = 0;
            long end = t0 + secs * 1000L;
            while (!cancel && System.currentTimeMillis() < end) {
                int n = rec.read(b, 0, b.length);
                if (n <= 0) continue;
                buf.write(b, 0, n);
                long now = System.currentTimeMillis();
                if (now - lastEv >= 200) {
                    lastEv = now;
                    double sum = 0; int cnt = n / 2;
                    for (int i = 0; i + 1 < n; i += 2) { short s = (short) ((b[i] & 0xff) | (b[i + 1] << 8)); sum += (double) s * s; }
                    double rms = Math.sqrt(sum / Math.max(1, cnt)) / 32768.0;
                    int lvl = (int) Math.max(0, Math.min(99, (20 * Math.log10(rms + 1e-6) + 60) / 60 * 99));
                    ev(rid, "level", String.format(java.util.Locale.US, "%.1f|%d", (end - now) / 1000.0, lvl));
                }
            }
            rec.stop();
            if (cancel) { buf.reset(); ev(rid, "cancelled", ""); return; }
            pcm = buf.toByteArray();
        } catch (SecurityException se) {
            ev(rid, "error", "mic"); return;
        } catch (Exception e) {
            ev(rid, "error", "mic busy"); return;
        } finally {
            if (rec != null) try { rec.release(); } catch (Exception ignored) {}
        }
        ev(rid, "sending", "");
        byte[] wav = wav(pcm);
        pcm = null;
        HttpURLConnection c = null;
        try {
            String ts = String.valueOf(System.currentTimeMillis() / 1000);
            String toSign = "POST\n/v1/identify\n" + key.trim() + "\naudio\n1\n" + ts;
            Mac mac = Mac.getInstance("HmacSHA1");
            mac.init(new SecretKeySpec(secret.trim().getBytes(StandardCharsets.UTF_8), "HmacSHA1"));
            String sig = Base64.encodeToString(mac.doFinal(toSign.getBytes(StandardCharsets.UTF_8)), Base64.NO_WRAP);
            String h = host.trim().replaceAll("^https?://", "").replaceAll("/.*$", "");
            String bd = "----rutadele" + ts;
            c = (HttpURLConnection) new URL("https://" + h + "/v1/identify").openConnection();
            c.setConnectTimeout(10000); c.setReadTimeout(15000);
            c.setDoOutput(true); c.setRequestMethod("POST");
            c.setRequestProperty("Content-Type", "multipart/form-data; boundary=" + bd);
            ByteArrayOutputStream body = new ByteArrayOutputStream(wav.length + 1024);
            field(body, bd, "access_key", key.trim());
            field(body, bd, "sample_bytes", String.valueOf(wav.length));
            field(body, bd, "timestamp", ts);
            field(body, bd, "signature", sig);
            field(body, bd, "data_type", "audio");
            field(body, bd, "signature_version", "1");
            body.write(("--" + bd + "\r\nContent-Disposition: form-data; name=\"sample\"; filename=\"sample.wav\"\r\nContent-Type: audio/wav\r\n\r\n").getBytes(StandardCharsets.UTF_8));
            body.write(wav);
            body.write(("\r\n--" + bd + "--\r\n").getBytes(StandardCharsets.UTF_8));
            wav = null;
            byte[] out = body.toByteArray();
            body.reset();
            c.setFixedLengthStreamingMode(out.length);
            try (OutputStream os = c.getOutputStream()) { os.write(out); }
            out = null;
            int code = c.getResponseCode();
            if (cancel) { ev(rid, "cancelled", ""); return; }
            if (code != 200) { ev(rid, "error", "http " + code); return; }
            try (InputStream in = c.getInputStream()) {
                ByteArrayOutputStream r = new ByteArrayOutputStream();
                byte[] t = new byte[8192]; int n;
                while ((n = in.read(t)) > 0) r.write(t, 0, n);
                ev(rid, "done", r.toString(StandardCharsets.UTF_8.name()));
            }
        } catch (java.net.UnknownHostException | java.net.SocketTimeoutException | java.net.ConnectException e) {
            ev(rid, "error", "network: " + e.getClass().getSimpleName());
        } catch (java.io.IOException e) {
            ev(rid, "error", "network: " + e.getMessage());
        } catch (Exception e) {
            ev(rid, "error", String.valueOf(e.getMessage()));
        } finally {
            if (c != null) c.disconnect();
        }
    }

    static void field(ByteArrayOutputStream b, String bd, String name, String v) throws java.io.IOException {
        b.write(("--" + bd + "\r\nContent-Disposition: form-data; name=\"" + name + "\"\r\n\r\n" + v + "\r\n").getBytes(StandardCharsets.UTF_8));
    }

    static byte[] wav(byte[] pcm) {
        int n = pcm.length;
        byte[] w = new byte[44 + n];
        java.nio.ByteBuffer h = java.nio.ByteBuffer.wrap(w).order(java.nio.ByteOrder.LITTLE_ENDIAN);
        h.put("RIFF".getBytes(StandardCharsets.US_ASCII)).putInt(36 + n).put("WAVE".getBytes(StandardCharsets.US_ASCII));
        h.put("fmt ".getBytes(StandardCharsets.US_ASCII)).putInt(16).putShort((short) 1).putShort((short) 1).putInt(RATE).putInt(RATE * 2).putShort((short) 2).putShort((short) 16);
        h.put("data".getBytes(StandardCharsets.US_ASCII)).putInt(n);
        System.arraycopy(pcm, 0, w, 44, n);
        return w;
    }
}
