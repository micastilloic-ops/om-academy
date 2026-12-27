package app.omacademy;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;

/** El mismo comportamiento que construir_apk.py escribe directamente en DEX. */
public class MainActivity extends Activity {
  private WebView web;
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(0x80000000);
    getWindow().setStatusBarColor(0xFF07102A);
    getWindow().setNavigationBarColor(0xFF07102A);
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowUniversalAccessFromFileURLs(true); // leer los RSS; la app solo ejecuta su propio código
    s.setAllowFileAccess(false);
    web.setBackgroundColor(0xFF0A1633);
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
        if (!url.startsWith("http")) return false;
        startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        return true;
      }
    });
    web.setWebChromeClient(new WebChromeClient());
    setContentView(web);
    web.loadUrl("file:///android_asset/index.html");
  }
  @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
}
