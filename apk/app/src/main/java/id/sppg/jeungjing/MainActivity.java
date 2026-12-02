package id.sppg.jeungjing;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.webkit.GeolocationPermissions;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/**
 * Cangkang tipis: membuka portal dari alamat web (BuildConfig.APP_URL). Tidak membundel berkas portal,
 * sehingga setiap pembaruan tampilan langsung sampai tanpa memasang ulang APK.
 * Menangani: kamera (swafoto/scan QR), lokasi, pemilih berkas, tombol kembali, tautan keluar (WhatsApp, telepon, peta), halaman offline.
 * Sengaja TANPA jembatan JavaScript (addJavascriptInterface) agar halaman web tidak bisa memanggil kode Android.
 */
public class MainActivity extends Activity {
    private static final int REQ_KAMERA = 11, REQ_LOKASI = 12, REQ_BERKAS = 13;

    private WebView web;
    private String hostAplikasi = "";
    private PermissionRequest izinWebTertunda;
    private GeolocationPermissions.Callback lokasiTertunda;
    private String lokasiOrigin;
    private ValueCallback<Uri[]> pemilihBerkas;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Uri awal = Uri.parse(BuildConfig.APP_URL);
        hostAplikasi = awal.getHost() == null ? "" : awal.getHost();

        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setGeolocationEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setUserAgentString(s.getUserAgentString() + " SPPGApp/" + BuildConfig.KODE_VERSI);
        WebView.setWebContentsDebuggingEnabled(false);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                String skema = u.getScheme() == null ? "" : u.getScheme();
                if (("https".equals(skema) || "http".equals(skema)) && hostAplikasi.equalsIgnoreCase(u.getHost())) return false;
                if ("file".equals(skema) && u.getPath() != null && u.getPath().startsWith("/android_asset/")) return false;
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                } catch (Exception e) {
                    // tidak ada aplikasi yang bisa membuka: diabaikan
                }
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) {
                    view.loadUrl("file:///android_asset/offline.html?u=" + Uri.encode(BuildConfig.APP_URL));
                }
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        if (!hostAplikasi.equalsIgnoreCase(request.getOrigin().getHost())) { request.deny(); return; }
                        boolean mauKamera = false;
                        for (String r : request.getResources()) if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r)) mauKamera = true;
                        if (!mauKamera) { request.deny(); return; }       // mikrofon dan lainnya tidak diperlukan
                        if (Build.VERSION.SDK_INT < 23 || checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                            request.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                        } else {
                            izinWebTertunda = request;
                            requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_KAMERA);
                        }
                    }
                });
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(final String origin, final GeolocationPermissions.Callback callback) {
                String host = Uri.parse(origin).getHost();
                if (host == null || !hostAplikasi.equalsIgnoreCase(host)) { callback.invoke(origin, false, false); return; }
                if (Build.VERSION.SDK_INT < 23 || checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
                    callback.invoke(origin, true, false);
                } else {
                    lokasiTertunda = callback;
                    lokasiOrigin = origin;
                    requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, REQ_LOKASI);
                }
            }

            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (pemilihBerkas != null) pemilihBerkas.onReceiveValue(null);
                pemilihBerkas = callback;
                try {
                    startActivityForResult(params.createIntent(), REQ_BERKAS);
                } catch (Exception e) {
                    pemilihBerkas = null;
                    return false;
                }
                return true;
            }
        });

        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl(BuildConfig.APP_URL);
    }

    @Override
    public void onRequestPermissionsResult(int kode, String[] izin, int[] hasil) {
        boolean ok = hasil.length > 0 && hasil[0] == PackageManager.PERMISSION_GRANTED;
        if (kode == REQ_KAMERA && izinWebTertunda != null) {
            if (ok) izinWebTertunda.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE}); else izinWebTertunda.deny();
            izinWebTertunda = null;
        } else if (kode == REQ_LOKASI && lokasiTertunda != null) {
            lokasiTertunda.invoke(lokasiOrigin, ok, false);
            lokasiTertunda = null;
        }
    }

    @Override
    protected void onActivityResult(int kode, int hasil, Intent data) {
        if (kode == REQ_BERKAS && pemilihBerkas != null) {
            pemilihBerkas.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(hasil, data));   // null bila dibatalkan; selalu dipanggil agar tidak menggantung
            pemilihBerkas = null;
            return;
        }
        super.onActivityResult(kode, hasil, data);
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK && web != null && web.canGoBack()) { web.goBack(); return true; }
        return super.onKeyDown(keyCode, event);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (web != null) web.saveState(out);
    }

    @Override
    protected void onResume() { super.onResume(); if (web != null) web.onResume(); }

    @Override
    protected void onPause() { if (web != null) web.onPause(); super.onPause(); }

    @Override
    protected void onDestroy() { if (web != null) { web.destroy(); web = null; } super.onDestroy(); }
}
