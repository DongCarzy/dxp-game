package com.dongcarzy.dxpgame;

import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Iterator;
import org.json.JSONObject;
/**
 * App 自更新插件（自托管服务器，不走应用商店）
 *
 * JS 侧调用流程：
 *   getInfo()                 -> 当前安装的 versionCode / versionName
 *   check({url})              -> 拉取服务器上的 latest.json
 *   canRequestInstall()       -> 是否已允许"安装未知应用"（Android 8+）
 *   requestInstallPermission()-> 跳系统设置页让用户授权，返回 { granted }
 *   downloadAndInstall({url, fileName, sha256}) -> 下载到缓存并调起系统安装器
 *       过程中通过 "downloadProgress" 事件推送 { loaded, total }
 */
@CapacitorPlugin(name = "AppUpdate")
public class AppUpdatePlugin extends Plugin {

    private static final int CONNECT_TIMEOUT_MS = 8000;
    private static final int READ_TIMEOUT_MS = 15000;
    private static final String UPDATE_DIR = "update";
    private volatile boolean downloading = false;

    /** 当前 App 版本信息 */
    @PluginMethod
    public void getInfo(PluginCall call) {
        JSObject ret = new JSObject();
        try {
            android.content.pm.PackageInfo pi = getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
            ret.put("versionCode", pi.versionCode);
            ret.put("versionName", pi.versionName);
        } catch (Exception e) {
            call.reject("cannot read version: " + e.getMessage(), e);
            return;
        }
        ret.put("packageName", getContext().getPackageName());
        call.resolve(ret);
    }

    /** 拉取版本清单（JSON），失败则 reject */
    @PluginMethod
    public void check(PluginCall call) {
        final String url = call.getString("url");
        if (url == null || url.isEmpty()) {
            call.reject("url is required");
            return;
        }
        bridge.execute(() -> {
            try {
                JSONObject json = new JSONObject(fetchText(url));
                JSObject ret = new JSObject();
                Iterator<String> keys = json.keys();
                while (keys.hasNext()) {
                    String k = keys.next();
                    ret.put(k, json.get(k));
                }
                call.resolve(ret);
            } catch (Exception e) {
                call.reject("check failed: " + e.getMessage(), e);
            }
        });
    }

    /** 是否已允许安装未知来源应用（Android 8+；更低版本始终为 true） */
    @PluginMethod
    public void canRequestInstall(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("granted", canInstall());
        call.resolve(ret);
    }

    /** 跳转系统设置页申请"安装未知应用"权限 */
    @PluginMethod
    public void requestInstallPermission(PluginCall call) {
        if (canInstall()) {
            JSObject ret = new JSObject();
            ret.put("granted", true);
            call.resolve(ret);
            return;
        }
        Intent intent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName()));
        try {
            startActivityForResult(call, intent, "permissionResult");
        } catch (ActivityNotFoundException e) {
            call.reject("unable to open install permission settings", e);
        }
    }

    @ActivityCallback
    private void permissionResult(PluginCall call, ActivityResult result) {
        JSObject ret = new JSObject();
        ret.put("granted", canInstall());
        call.resolve(ret);
    }

    /** 下载 APK 到应用缓存目录并调起系统安装器 */
    @PluginMethod
    public void downloadAndInstall(final PluginCall call) {
        final String url = call.getString("url");
        final String fileName = call.getString("fileName", "app-update.apk");
        final String sha256 = call.getString("sha256");
        if (url == null || url.isEmpty()) {
            call.reject("url is required");
            return;
        }
        if (downloading) {
            call.reject("download already in progress");
            return;
        }
        if (!canInstall()) {
            call.reject("install permission not granted");
            return;
        }
        downloading = true;

        new Thread(() -> {
            try {
                File dir = new File(getContext().getCacheDir(), UPDATE_DIR);
                if (!dir.exists() && !dir.mkdirs()) {
                    throw new RuntimeException("cannot create update dir");
                }
                File target = new File(dir, fileName);
                File partial = new File(dir, fileName + ".part");

                // 同步锁用于进度节流
                final long[] lastEmit = { 0 };
                download(url, partial, (loaded, total) -> {
                    long now = System.currentTimeMillis();
                    if (now - lastEmit[0] >= 400 || loaded == total) {
                        lastEmit[0] = now;
                        JSObject data = new JSObject();
                        data.put("loaded", loaded);
                        data.put("total", total);
                        notifyListeners("downloadProgress", data);
                    }
                });

                if (sha256 != null && !sha256.isEmpty()) {
                    String actual = sha256(partial);
                    if (!actual.equalsIgnoreCase(sha256)) {
                        partial.delete();
                        throw new RuntimeException("sha256 mismatch: expected " + sha256 + ", got " + actual);
                    }
                }
                if (target.exists() && !target.delete()) {
                    throw new RuntimeException("cannot overwrite old apk");
                }
                if (!partial.renameTo(target)) {
                    throw new RuntimeException("cannot move downloaded apk");
                }

                Uri apkUri = FileProvider.getUriForFile(
                    getContext(), getContext().getPackageName() + ".fileprovider", target);
                Intent intent = new Intent(Intent.ACTION_VIEW);
                intent.setDataAndType(apkUri, "application/vnd.android.package-archive");
                intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);

                getActivity().runOnUiThread(() -> {
                    try {
                        getActivity().startActivity(intent);
                        JSObject ret = new JSObject();
                        ret.put("installed", true);
                        call.resolve(ret);
                    } catch (ActivityNotFoundException e) {
                        call.reject("no activity to install apk", e);
                    }
                });
            } catch (final Exception e) {
                getActivity().runOnUiThread(() -> call.reject("download failed: " + e.getMessage(), e));
            } finally {
                downloading = false;
            }
        }, "AppUpdateDownload").start();
    }

    /* ---------------- 内部工具 ---------------- */

    private boolean canInstall() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return true;
        return getContext().getPackageManager().canRequestPackageInstalls();
    }

    private interface ProgressListener {
        void onProgress(long loaded, long total);
    }

    private static String fetchText(String url) throws Exception {
        HttpURLConnection conn = null;
        try {
            conn = (HttpURLConnection) new URL(url).openConnection();
            conn.setConnectTimeout(CONNECT_TIMEOUT_MS);
            conn.setReadTimeout(READ_TIMEOUT_MS);
            conn.setRequestProperty("Cache-Control", "no-cache");
            int code = conn.getResponseCode();
            if (code != 200) throw new RuntimeException("HTTP " + code);
            InputStream in = conn.getInputStream();
            try {
                java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                return new String(out.toByteArray(), StandardCharsets.UTF_8);
            } finally {
                in.close();
            }
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private static void download(String url, File target, ProgressListener listener) throws Exception {
        HttpURLConnection conn = null;
        try {
            conn = (HttpURLConnection) new URL(url).openConnection();
            conn.setConnectTimeout(CONNECT_TIMEOUT_MS);
            conn.setReadTimeout(READ_TIMEOUT_MS);
            int code = conn.getResponseCode();
            if (code != 200) throw new RuntimeException("HTTP " + code);
            long total = conn.getContentLengthLong();
            InputStream in = conn.getInputStream();
            try (FileOutputStream out = new FileOutputStream(target, false)) {
                byte[] buf = new byte[16384];
                long loaded = 0;
                int n;
                while ((n = in.read(buf)) > 0) {
                    out.write(buf, 0, n);
                    loaded += n;
                    if (listener != null) listener.onProgress(loaded, total);
                }
            } finally {
                in.close();
            }
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private static String sha256(File file) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        try (FileInputStream in = new FileInputStream(file)) {
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) md.update(buf, 0, n);
        }
        StringBuilder sb = new StringBuilder();
        for (byte b : md.digest()) sb.append(String.format("%02x", b));
        return sb.toString();
    }
}
