package com.huppio.app;

import android.Manifest;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.graphics.Color;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.Window;
import androidx.core.content.FileProvider;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

// Oyunda çekilen videoyu galeriye yazar ve sistemin paylaşma ekranını açar. JavaScript tarafı: uygulama/kaynak/uygulama.js
@CapacitorPlugin(
    name = "Huppio",
    permissions = @Permission(alias = "storage", strings = { Manifest.permission.WRITE_EXTERNAL_STORAGE }) // yalnızca Android 8 ve 9
)
public class HuppioPlugin extends Plugin {

    private File file(PluginCall call) throws IOException {
        String name = call.getString("name", "");
        if (!name.matches("[A-Za-z0-9_-]+\\.(mp4|webm)")) throw new IOException("Geçersiz dosya adı");
        File dir = new File(getContext().getCacheDir(), "video");
        if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("Klasör açılamadı");
        return new File(dir, name);
    }

    @PluginMethod
    public void write(PluginCall call) {
        try {
            File file = file(call);
            boolean first = Boolean.TRUE.equals(call.getBoolean("first", false));
            if (first) {
                File[] old = file.getParentFile().listFiles();
                if (old != null) for (File f : old) f.delete();
            }
            try (OutputStream out = new FileOutputStream(file, !first)) {
                out.write(Base64.decode(call.getString("data", ""), Base64.DEFAULT));
            }
            call.resolve();
        } catch (IOException | IllegalArgumentException e) {
            call.reject("Video yazılamadı", e);
        }
    }

    @PluginMethod
    public void save(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q && getPermissionState("storage") != PermissionState.GRANTED) {
            requestPermissionForAlias("storage", call, "saveAllowed");
            return;
        }
        toGallery(call);
    }

    @PermissionCallback
    private void saveAllowed(PluginCall call) {
        if (getPermissionState("storage") == PermissionState.GRANTED) toGallery(call);
        else call.reject("İzin verilmedi");
    }

    private void toGallery(PluginCall call) {
        try {
            File file = file(call);
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
                File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_MOVIES), "Huppio");
                if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("Klasör açılamadı");
                File to = new File(dir, file.getName());
                try (OutputStream out = new FileOutputStream(to)) {
                    copy(file, out);
                }
                MediaScannerConnection.scanFile(getContext(), new String[] { to.getPath() }, null, null);
            } else {
                ContentResolver resolver = getContext().getContentResolver();
                ContentValues row = new ContentValues();
                row.put(MediaStore.Video.Media.DISPLAY_NAME, file.getName());
                row.put(MediaStore.Video.Media.MIME_TYPE, type(file));
                row.put(MediaStore.Video.Media.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/Huppio");
                row.put(MediaStore.Video.Media.IS_PENDING, 1);
                Uri uri = resolver.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, row);
                if (uri == null) throw new IOException("Galeri açılamadı");
                try (OutputStream out = resolver.openOutputStream(uri)) {
                    copy(file, out);
                } catch (IOException e) {
                    resolver.delete(uri, null, null);
                    throw e;
                }
                row.clear();
                row.put(MediaStore.Video.Media.IS_PENDING, 0);
                resolver.update(uri, row, null, null);
            }
            call.resolve();
        } catch (IOException | RuntimeException e) {
            call.reject("Video kaydedilemedi", e);
        }
    }

    @PluginMethod
    public void share(PluginCall call) {
        try {
            File file = file(call);
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
            Intent send = new Intent(Intent.ACTION_SEND)
                .setType(type(file))
                .putExtra(Intent.EXTRA_STREAM, uri)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            send.setClipData(android.content.ClipData.newRawUri(null, uri));
            getActivity().startActivity(Intent.createChooser(send, null));
            call.resolve();
        } catch (IOException | RuntimeException e) {
            call.reject("Paylaşma ekranı açılamadı", e);
        }
    }

    // Sistem çubuklarının arkası: sayfada sarı, oyunda koyu.
    @PluginMethod
    public void frame(PluginCall call) {
        boolean dark = Boolean.TRUE.equals(call.getBoolean("dark", false));
        getActivity()
            .runOnUiThread(() -> {
                Window window = getActivity().getWindow();
                View decor = window.getDecorView();
                decor.setBackgroundColor(Color.parseColor(dark ? "#0d0a16" : "#ffcb2e"));
                WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(window, decor);
                bars.setAppearanceLightStatusBars(!dark);
                bars.setAppearanceLightNavigationBars(!dark);
                call.resolve();
            });
    }

    private static String type(File file) {
        return file.getName().endsWith(".mp4") ? "video/mp4" : "video/webm";
    }

    private static void copy(File from, OutputStream out) throws IOException {
        if (out == null) throw new IOException("Dosya açılamadı");
        try (InputStream in = new FileInputStream(from)) {
            byte[] part = new byte[65536];
            for (int n; (n = in.read(part)) > 0; ) out.write(part, 0, n);
        }
    }
}
