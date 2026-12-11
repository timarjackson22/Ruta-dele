package app.rutadele;

import android.app.Activity;
import android.app.NotificationManager;
import android.content.ContentValues;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.webkit.JavascriptInterface;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Files and the daily reminder, for the web app. */
public class AppBridge {
    final Activity a;
    AppBridge(Activity a) { this.a = a; }

    /** the installed app's version and when it was installed or last updated (shown in Settings) */
    @android.webkit.JavascriptInterface
    public String version() {
        try { android.content.pm.PackageInfo p = a.getPackageManager().getPackageInfo(a.getPackageName(), 0);
            return "{\"name\":\"" + p.versionName + "\",\"code\":" + p.getLongVersionCode() + ",\"updated\":" + p.lastUpdateTime + "}"; }
        catch (Exception e) { return "{}"; }
    }

    /** v405: why the app's process ended the last few times (Android 11+): low memory, a native crash, the app not responding…
     *  The page logs it in Session vitals at start, so a crash during a call can be traced. JSON array, newest first. */
    @JavascriptInterface
    public String exits() {
        if (Build.VERSION.SDK_INT < 30) return "[]";
        try {
            android.app.ActivityManager am = (android.app.ActivityManager) a.getSystemService(android.content.Context.ACTIVITY_SERVICE);
            java.util.List<android.app.ApplicationExitInfo> L = am.getHistoricalProcessExitReasons(a.getPackageName(), 0, 4);
            org.json.JSONArray out = new org.json.JSONArray();
            for (android.app.ApplicationExitInfo x : L) {
                org.json.JSONObject o = new org.json.JSONObject();
                o.put("t", x.getTimestamp()); o.put("reason", x.getReason()); o.put("status", x.getStatus());
                o.put("importance", x.getImportance()); o.put("pss", x.getPss()); o.put("rss", x.getRss());
                String d = x.getDescription(); if (d != null) o.put("desc", d.length() > 300 ? d.substring(0, 300) : d);
                out.put(o);
            }
            return out.toString();
        } catch (Throwable e) { return "[]"; }
    }

    /** v406: the page's renderer ended (crash or killed for memory) and the app restarted it: "time|crash|priority", read once. */
    @JavascriptInterface
    public String renderGone() {
        try { android.content.SharedPreferences p = a.getSharedPreferences("ruta-diag", android.content.Context.MODE_PRIVATE); String v = p.getString("renderGone", ""); if (v.length() > 0) p.edit().remove("renderGone").apply(); return v; } catch (Throwable e) { return ""; }
    }

    /** v263: the file chooser opens the camera for «Take a photo» and the photo picker for «Choose photos» */
    @JavascriptInterface
    public boolean photos() { return true; }

    /** Save a text file (a progress backup) to Downloads. Returns where it went, or "ERR:…". */
    @JavascriptInterface
    public String saveText(String name, String text) {
        try {
            byte[] b = text.getBytes(StandardCharsets.UTF_8);
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues v = new ContentValues();
                v.put(MediaStore.Downloads.DISPLAY_NAME, name);
                v.put(MediaStore.Downloads.MIME_TYPE, "application/json");
                v.put(MediaStore.Downloads.IS_PENDING, 1);
                Uri u = a.getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                if (u == null) return "ERR:no access";
                try (OutputStream o = a.getContentResolver().openOutputStream(u)) { o.write(b); }
                v.clear(); v.put(MediaStore.Downloads.IS_PENDING, 0);
                a.getContentResolver().update(u, v, null, null);
                return "Downloads/" + name;
            }
            File f = new File(a.getExternalFilesDir(null), name);
            try (FileOutputStream o = new FileOutputStream(f)) { o.write(b); }
            return f.getAbsolutePath();
        } catch (Exception e) {
            return "ERR:" + e.getMessage();
        }
    }

    /** v236: the automatic backup. Keeps ONE file in Downloads up to date (overwrites the copy this install made),
     *  so a learner who deletes the app can restore everything from it. Returns where it went, or "ERR:…". */
    @JavascriptInterface
    public String saveAuto(String name, String text) {
        if (Build.VERSION.SDK_INT < 29) return saveText(name, text);
        try {
            byte[] b = text.getBytes(StandardCharsets.UTF_8);
            Uri found = null;
            try (android.database.Cursor c = a.getContentResolver().query(MediaStore.Downloads.EXTERNAL_CONTENT_URI, new String[]{MediaStore.Downloads._ID},
                    MediaStore.Downloads.DISPLAY_NAME + "=?", new String[]{name}, null)) {
                if (c != null && c.moveToFirst()) found = android.content.ContentUris.withAppendedId(MediaStore.Downloads.EXTERNAL_CONTENT_URI, c.getLong(0));
            } catch (Exception ignored) { }
            if (found != null) {
                try (OutputStream o = a.getContentResolver().openOutputStream(found, "wt")) { o.write(b); return "Downloads/" + name; }
                catch (Exception notOurs) { /* made by an earlier install: write a new one beside it */ }
            }
            return saveText(name, text);
        } catch (Exception e) { return "ERR:" + e.getMessage(); }
    }

    /** Daily reminder at hour:minute (local time). */
    @JavascriptInterface
    public void setReminder(int hour, int minute, String title, String text) {
        prefs().edit().putBoolean("on", true).putInt("h", hour).putInt("m", minute).putString("title", title).putString("text", text).apply();
        ReminderReceiver.schedule(a);
        if (a instanceof MainActivity) a.runOnUiThread(() -> ((MainActivity) a).askNotifications());
    }

    /** Study-plan reminders: replaces all of them with this JSON list. Returns "OK n" or "ERR". Asks for notification permission if needed. */
    @JavascriptInterface
    public String setPlanReminders(String json) {
        int n = PlanReminderReceiver.setAll(a, json);
        if (n > 0 && a instanceof MainActivity) a.runOnUiThread(() -> ((MainActivity) a).askNotifications());
        return n < 0 ? "ERR bad list" : "OK " + n;
    }

    @JavascriptInterface
    public void cancelReminder() {
        prefs().edit().putBoolean("on", false).apply();
        ReminderReceiver.cancel(a);
    }

    /** Tell the reminder you practised today (it then stays quiet), and update its text. */
    @JavascriptInterface
    public void practised(String day, String text) {
        SharedPreferences.Editor e = prefs().edit().putString("done", day);
        if (text != null && !text.isEmpty()) e.putString("text", text);
        e.apply();
    }

    @JavascriptInterface
    public boolean notificationsAllowed() {
        NotificationManager nm = (NotificationManager) a.getSystemService(Activity.NOTIFICATION_SERVICE);
        return nm == null || nm.areNotificationsEnabled();
    }

    SharedPreferences prefs() { return a.getSharedPreferences("rd-reminder", 0); }
}
