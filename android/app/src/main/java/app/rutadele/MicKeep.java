package app.rutadele;

import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import android.os.ParcelFileDescriptor;

import java.io.FileOutputStream;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;

/**
 * v391 — app-owned microphone audio (RecognizerIntent.EXTRA_AUDIO_SOURCE, Android 13+).
 *
 * The phone's recogniser normally opens the microphone itself, so when it answers «no match» (error 7) for a short word the
 * audio is gone. Here the app records the microphone (16 kHz, mono, 16-bit) into a ring kept ONLY in memory (the last 20 s,
 * never written to disk, cleared when listening ends) and streams it to the recogniser through a pipe. A stretch the
 * recogniser lost can then be sent to it a second time (SttBridge.recover), and nothing is lost between two sessions
 * because the next session starts reading where the previous one stopped.
 *
 * Positions are absolute byte counts since start(); the ring holds the last CAP bytes.
 */
class MicKeep {
    static final int RATE = 16000, BPS = RATE * 2, CAP = BPS * 20, FRAME = 640; // 20 ms frames
    final byte[] ring = new byte[CAP];
    final Object lock = new Object();
    long head = 0;                 // bytes captured so far
    volatile boolean run = false; volatile int gen = 0;
    AudioRecord ar; Thread cap;
    String err = "";

    // a small voice detector, so «speech happened» does not depend on the recogniser saying so
    long markAt = 0, voiceFrom = -1; int voicedMs = 0; double floor = 250;

    static long ms(long bytes) { return bytes * 1000 / BPS; }
    static long bytes(long ms) { return (ms * BPS / 1000) & ~1L; }

    boolean running() { return run; }
    long pos() { synchronized (lock) { return head; } }
    /** a new stretch of listening starts at this position: the voice detector starts again */
    void mark(long at) { synchronized (lock) { markAt = at; voiceFrom = -1; voicedMs = 0; } }
    int voiced() { synchronized (lock) { return voicedMs; } }
    long voiceStart() { synchronized (lock) { return voiceFrom; } }

    boolean start() {
        if (run) return true;
        try {
            int min = AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
            if (min <= 0) { err = "no 16 kHz microphone format"; return false; }
            ar = new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, Math.max(min * 2, BPS / 2));
            if (ar.getState() != AudioRecord.STATE_INITIALIZED) { err = "microphone not initialised"; release(); return false; }
            ar.startRecording();
            if (ar.getRecordingState() != AudioRecord.RECORDSTATE_RECORDING) { err = "microphone busy"; release(); return false; }
        } catch (Throwable t) { err = String.valueOf(t.getMessage()); release(); return false; }
        synchronized (lock) { head = 0; markAt = 0; voiceFrom = -1; voicedMs = 0; floor = 250; }
        run = true;
        final AudioRecord a = ar; final int my = ++gen; // a thread left over from an earlier start never touches this one
        cap = new Thread(() -> {
            byte[] b = new byte[FRAME];
            while (run && my == gen) {
                int n;
                try { n = a.read(b, 0, FRAME); } catch (Throwable t) { n = -1; }
                if (n <= 0) { if (run && my == gen) { err = "microphone read " + n; run = false; } break; }
                n &= ~1;
                long sum = 0; for (int k = 0; k + 1 < n; k += 2) { int s = (short) ((b[k] & 0xff) | (b[k + 1] << 8)); sum += (long) s * s; }
                double rms = Math.sqrt(sum / Math.max(1.0, n / 2.0));
                synchronized (lock) {
                    if (my != gen || !run) break;
                    int at = (int) (head % CAP), first = Math.min(n, CAP - at);
                    System.arraycopy(b, 0, ring, at, first); if (first < n) System.arraycopy(b, first, ring, 0, n - first);
                    boolean voice = rms > Math.max(450, floor * 3);
                    if (!voice) floor = floor * 0.97 + Math.min(rms, 2000) * 0.03; // the room's own noise, learned from quiet frames
                    if (voice && head >= markAt) { if (voiceFrom < 0) voiceFrom = head; voicedMs += (int) ms(n); }
                    head += n; lock.notifyAll();
                }
            }
            synchronized (lock) { lock.notifyAll(); }
        }, "mic-keep");
        cap.setDaemon(true); cap.start();
        return true;
    }

    void release() { try { if (ar != null) { try { ar.stop(); } catch (Throwable ignored) { } ar.release(); } } catch (Throwable ignored) { } ar = null; }

    /* v438 (learner 16 Dec: «solve all the missed or misheard word issues», «yes, use Gemini for unsure audio»): the page can ask for the
       last stretch of the learner's audio once, to have a second listener (Gemini, with the learner's own free key) check a turn the
       phone was unsure of or lost. The ring is read while it still records; at stop() the last 15 s are kept for 12 s more (memory only),
       then dropped. A clip is handed out once and forgotten. */
    byte[] tail = null; long tailAt = 0;
    byte[] last(int maxMs) {
        synchronized (lock) {
            long want = Math.min(bytes(Math.max(200, Math.min(15000, maxMs))), Math.min(head, CAP));
            if (run && head > 0 && want > 0) { byte[] out = new byte[(int) want]; long from = head - want;
                for (int k = 0; k < want; ) { int at = (int) ((from + k) % CAP), n = (int) Math.min(want - k, CAP - at); System.arraycopy(ring, at, out, k, n); k += n; }
                /* v439: the recording restarted since (a new listening session): the stretch kept at stop() comes first */
                long wantAll = bytes(Math.max(200, Math.min(15000, maxMs)));
                if (want < wantAll && tail != null && System.currentTimeMillis() - tailAt < 12000) { int t = (int) Math.min(tail.length, wantAll - want); byte[] all = new byte[t + out.length];
                    System.arraycopy(tail, tail.length - t, all, 0, t); System.arraycopy(out, 0, all, t, out.length); tail = null; return all; }
                return out; }
            if (tail != null && System.currentTimeMillis() - tailAt < 12000) { int n = (int) Math.min(tail.length, bytes(maxMs)); byte[] out = new byte[n]; System.arraycopy(tail, tail.length - n, out, 0, n); tail = null; return out; }
            return null;
        }
    }
    /** stop recording and forget the audio (the last 15 s are kept for 12 s for one second-listener request) */
    void stop() {
        /* v450 (S24 24 Dec: 15 of 21 clips came back empty): letting go of the microphone takes tens of ms, and the page asks for the clip in
           exactly that moment — so the stretch is put aside first, in the same step that ends the recording */
        synchronized (lock) {
            run = false; gen++;
            long keepB = Math.min(head, Math.min(CAP, bytes(15000)));
            if (keepB > bytes(300)) { tail = new byte[(int) keepB]; long from = head - keepB; for (int k = 0; k < keepB; ) { int at = (int) ((from + k) % CAP), n = (int) Math.min(keepB - k, CAP - at); System.arraycopy(ring, at, tail, k, n); k += n; } tailAt = System.currentTimeMillis(); }
            java.util.Arrays.fill(ring, (byte) 0); head = 0; voiceFrom = -1; voicedMs = 0;
            lock.notifyAll();
        }
        release();
    }
    static byte[] wav(byte[] pcm) {
        int n = pcm.length; byte[] h = new byte[44 + n]; java.nio.ByteBuffer b = java.nio.ByteBuffer.wrap(h).order(java.nio.ByteOrder.LITTLE_ENDIAN);
        b.put("RIFF".getBytes()).putInt(36 + n).put("WAVE".getBytes()).put("fmt ".getBytes()).putInt(16).putShort((short) 1).putShort((short) 1)
         .putInt(RATE).putInt(BPS).putShort((short) 2).putShort((short) 16).put("data".getBytes()).putInt(n).put(pcm);
        return h;
    }

    /** One recognition session's audio: the ring from `from` on (live, to = -1) or a kept stretch from..to followed by silence. */
    class Feed {
        ParcelFileDescriptor read; Thread th; volatile boolean closed = false; volatile long cursor; final long from;
        Feed(long from, final long to, final int tailMs) throws java.io.IOException {
            long lo; synchronized (lock) { lo = Math.max(0, head - CAP + BPS); }
            this.from = Math.max(lo, Math.max(0, from) & ~1L); cursor = this.from;
            ParcelFileDescriptor[] p = ParcelFileDescriptor.createPipe();
            read = p[0];
            final FileOutputStream out = new ParcelFileDescriptor.AutoCloseOutputStream(p[1]);
            th = new Thread(() -> {
                FileChannel ch = out.getChannel(); // channel writes can be interrupted, so close() never leaves this thread stuck
                byte[] b = new byte[3200];
                try {
                    while (!closed) {
                        int n = 0;
                        synchronized (lock) {
                            long end = to >= 0 ? Math.min(to, head) : head;
                            if (cursor < head - CAP) cursor = (head - CAP + FRAME) & ~1L; // fell behind the ring: skip ahead
                            if (cursor >= end) { if (to >= 0 || !run) break; lock.wait(250); continue; }
                            n = (int) Math.min(b.length, end - cursor);
                            int at = (int) (cursor % CAP), first = Math.min(n, CAP - at);
                            System.arraycopy(ring, at, b, 0, first); if (first < n) System.arraycopy(ring, 0, b, first, n - first);
                        }
                        ByteBuffer bb = ByteBuffer.wrap(b, 0, n); while (bb.hasRemaining()) ch.write(bb);
                        cursor += n;
                    }
                    if (!closed && tailMs > 0) { ByteBuffer z = ByteBuffer.wrap(new byte[(int) bytes(tailMs)]); while (z.hasRemaining()) ch.write(z); }
                } catch (Throwable ignored) { }
                try { out.close(); } catch (Throwable ignored) { } // end of the audio for the recogniser
            }, "mic-feed");
            th.setDaemon(true); th.start();
        }
        /** end this session's audio (the recogniser sees the end of the stream) */
        void close() {
            if (closed) return; closed = true;
            try { th.interrupt(); } catch (Throwable ignored) { }
            synchronized (lock) { lock.notifyAll(); }
            try { if (read != null) read.close(); } catch (Throwable ignored) { } read = null;
        }
    }

    Feed feed(long from, long to, int tailMs) throws java.io.IOException { return new Feed(from, to, tailMs); }
}
