package app.sixtysec.news;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.util.Collections;

public class MainActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net";
    private WebView web;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(getResources().getColor(R.color.bg, getTheme()));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        final String agent = s.getUserAgentString();
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!HOST.equals(u.getHost())) return reply(403, "Blocked", "text/plain", null);
                if ("/net".equals(u.getPath())) return fromNet(u.getQueryParameter("u"), agent);
                return fromApp(u.getPath());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
                Uri u = Uri.parse(url);
                if ("sixtysec".equals(u.getScheme()) && "share".equals(u.getHost())) share(u);
                else if ("https".equals(u.getScheme()) && !HOST.equals(u.getHost())) start(new Intent(Intent.ACTION_VIEW, u));
                return true;
            }
        });
        setContentView(web);
        web.loadUrl("https://" + HOST + "/index.html");
    }

    private WebResourceResponse fromApp(String path) {
        if (path == null || path.contains("..")) return reply(404, "Not Found", "text/plain", null);
        try {
            return reply(200, "OK", type(path), getAssets().open("www" + path));
        } catch (IOException e) {
            return reply(404, "Not Found", "text/plain", null);
        }
    }

    private WebResourceResponse fromNet(String address, String agent) {
        try {
            HttpURLConnection c = Net.open(address, agent);
            int code = c.getResponseCode();
            if (code != 200) { c.disconnect(); return reply(502, "Source error " + code, "text/plain", null); }
            return reply(200, "OK", "text/plain", c.getInputStream());
        } catch (Exception e) {
            return reply(502, "Unreachable", "text/plain", null);
        }
    }

    static String type(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }

    static WebResourceResponse reply(int code, String reason, String type, InputStream body) {
        if (body == null) body = new ByteArrayInputStream(new byte[0]);
        return new WebResourceResponse(type, "UTF-8", code, reason, Collections.singletonMap("Cache-Control", "no-store"), body);
    }

    private void share(Uri u) {
        Intent i = new Intent(Intent.ACTION_SEND);
        i.setType("text/plain");
        i.putExtra(Intent.EXTRA_TEXT, u.getQueryParameter("t") + "\n" + u.getQueryParameter("u"));
        start(Intent.createChooser(i, "Share story"));
    }

    private void start(Intent i) {
        try { startActivity(i); } catch (ActivityNotFoundException e) { /* no browser or sharing app installed */ }
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("!!(window.onBack&&window.onBack())", new ValueCallback<String>() {
            @Override public void onReceiveValue(String handled) { if (!"true".equals(handled)) finish(); }
        });
    }

    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
