package io.github.sfreminvillei.saldo;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.ServiceWorkerClient;
import android.webkit.ServiceWorkerController;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.ValueCallback;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Locale;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/saldo/";
    private static final int PICK_FILE = 1;
    private static final int SAVE_FILE = 2;
    private WebView webView;
    private ValueCallback<Uri[]> fileCallback;
    private File exportFile;
    private OutputStream exportStream;
    private String exportName;
    private String exportMime;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        webView = new WebView(this);
        setContentView(webView);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        webView.addJavascriptInterface(new ExportBridge(), "SaldoAndroid");
        webView.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return assetResponse(request.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (isLocal(request.getUrl())) return false;
                openExternal(request.getUrl());
                return true;
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                try { startActivityForResult(intent, PICK_FILE); }
                catch (Exception error) { fileCallback.onReceiveValue(null); fileCallback = null; return false; }
                return true;
            }
        });
        ServiceWorkerController.getInstance().setServiceWorkerClient(new ServiceWorkerClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebResourceRequest request) {
                return assetResponse(request.getUrl());
            }
        });
        webView.loadUrl(HOME);
    }

    private static boolean isLocal(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getHost())
            && uri.getPath() != null && uri.getPath().startsWith("/saldo/");
    }

    private WebResourceResponse assetResponse(Uri uri) {
        if (!isLocal(uri)) return null;
        String path = uri.getPath().substring("/saldo/".length());
        if (path.isEmpty()) path = "index.html";
        if (path.startsWith("/") || path.contains("..") || path.contains("\\")) return missing();
        try {
            InputStream stream = getAssets().open("saldo/" + path);
            WebResourceResponse response = new WebResourceResponse(mime(path), null, stream);
            HashMap<String, String> headers = new HashMap<>();
            headers.put("Cache-Control", "no-cache");
            response.setResponseHeaders(headers);
            return response;
        } catch (IOException error) { return missing(); }
    }

    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
            new HashMap<>(), new ByteArrayInputStream(new byte[0]));
    }

    private static String mime(String path) {
        String lower = path.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".html")) return "text/html";
        if (lower.endsWith(".js")) return "text/javascript";
        if (lower.endsWith(".css")) return "text/css";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".webp")) return "image/webp";
        if (lower.endsWith(".woff2")) return "font/woff2";
        if (lower.endsWith(".json") || lower.endsWith(".webmanifest")) return "application/json";
        return "application/octet-stream";
    }

    private void openExternal(Uri uri) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
        catch (Exception error) { Toast.makeText(this, "No se pudo abrir el enlace", Toast.LENGTH_SHORT).show(); }
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == PICK_FILE) {
            if (fileCallback != null) {
                Uri selected = resultCode == RESULT_OK && data != null ? data.getData() : null;
                fileCallback.onReceiveValue(selected == null ? null : new Uri[]{selected});
                fileCallback = null;
            }
        } else if (requestCode == SAVE_FILE) {
            if (resultCode == RESULT_OK && data != null && data.getData() != null && exportFile != null) {
                try (InputStream input = new FileInputStream(exportFile);
                     OutputStream output = getContentResolver().openOutputStream(data.getData())) {
                    if (output == null) throw new IOException("Destino no disponible");
                    byte[] buffer = new byte[65536];
                    int count;
                    while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
                    Toast.makeText(this, "Archivo guardado", Toast.LENGTH_SHORT).show();
                } catch (IOException error) {
                    Toast.makeText(this, "No se pudo guardar el archivo", Toast.LENGTH_LONG).show();
                }
            }
            if (exportFile != null) exportFile.delete();
            exportFile = null;
        }
    }

    @Override public void onBackPressed() {
        if (webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        webView.destroy();
        super.onDestroy();
    }

    private final class ExportBridge {
        @JavascriptInterface public synchronized boolean beginExport(String name, String mimeType) {
            try {
                if (exportStream != null || exportFile != null) return false;
                exportFile = File.createTempFile("saldo-export-", ".tmp", getCacheDir());
                exportStream = new FileOutputStream(exportFile);
                exportName = name.replaceAll("[^A-Za-z0-9._-]", "_");
                exportMime = mimeType.split(";", 2)[0];
                return true;
            } catch (IOException error) {
                abortExport();
                return false;
            }
        }
        @JavascriptInterface public synchronized boolean appendExport(String base64) {
            if (exportStream == null) return false;
            try {
                exportStream.write(Base64.decode(base64, Base64.DEFAULT));
                return true;
            } catch (Exception error) { return false; }
        }
        @JavascriptInterface public synchronized boolean finishExport() {
            if (exportStream == null) return false;
            try { exportStream.close(); }
            catch (IOException error) { return false; }
            exportStream = null;
            runOnUiThread(() -> {
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType(exportMime);
                intent.putExtra(Intent.EXTRA_TITLE, exportName);
                try { startActivityForResult(intent, SAVE_FILE); }
                catch (Exception error) { Toast.makeText(MainActivity.this, "No se pudo abrir el selector de archivos", Toast.LENGTH_LONG).show(); }
            });
            return true;
        }
        @JavascriptInterface public synchronized void abortExport() {
            if (exportStream != null) {
                try { exportStream.close(); } catch (IOException ignored) { }
                exportStream = null;
            }
            if (exportFile != null) exportFile.delete();
            exportFile = null;
        }
    }
}
