package org.jkhair.cases;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.ContactsContract;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.view.View;
import android.view.WindowInsets;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;

public class MainActivity extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private static final int FILE_CHOOSER_REQUEST = 1001;
    private static final int CONTACTS_REQUEST = 1002;
    private static final int MEDIA_REQUEST = 1003;
    /** رابط الموقع: التطبيق يفتحه لو فيه إنترنت (فيوصله أي تحديث على GitHub فورًا)، ولو مفيش يرجع للنسخة اللي جوه التطبيق */
    private static final String ONLINE_ORIGIN = "https://ahmedyosf8920-cloud.github.io";
    private static final String ONLINE_URL = ONLINE_ORIGIN + "/jameih.-/index.html";
    private static final String BUNDLED_URL = "file:///android_asset/www/index.html";
    private volatile String curUrl = "";
    private boolean usingBundled = false;
    private boolean onlineLoaded = false;
    private PermissionRequest pendingMedia;
    private final Handler handler = new Handler(Looper.getMainLooper());

    private boolean trustedUrl(String u) {
        return u != null && (u.startsWith("file:///android_asset/") || u.startsWith(ONLINE_ORIGIN + "/"));
    }

    private boolean isOnline() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            NetworkInfo ni = cm == null ? null : cm.getActiveNetworkInfo();
            return ni != null && ni.isConnected();
        } catch (Exception e) {
            return true;
        }
    }

    private void fallbackToBundled() {
        if (usingBundled || web == null) return;
        usingBundled = true;
        web.stopLoading();
        web.loadUrl(BUNDLED_URL);
    }

    private void handleWebPermission(PermissionRequest request) {
        String origin = request.getOrigin() == null ? "" : request.getOrigin().toString();
        if (!(origin.startsWith("file://") || origin.startsWith(ONLINE_ORIGIN))) { request.deny(); return; }
        ArrayList<String> need = new ArrayList<String>();
        for (String r : request.getResources()) {
            if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r)
                    && checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) need.add(Manifest.permission.CAMERA);
            if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)
                    && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) need.add(Manifest.permission.RECORD_AUDIO);
        }
        if (need.isEmpty()) { request.grant(request.getResources()); return; }
        if (pendingMedia != null) { try { pendingMedia.deny(); } catch (Exception e) { } }
        pendingMedia = request;
        requestPermissions(need.toArray(new String[0]), MEDIA_REQUEST);
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                curUrl = url == null ? "" : url;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                curUrl = url == null ? "" : url;
                if (url != null && url.startsWith(ONLINE_ORIGIN)) onlineLoaded = true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame() && request.getUrl().toString().startsWith(ONLINE_ORIGIN)) fallbackToBundled();
            }

            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse errorResponse) {
                if (request.isForMainFrame() && request.getUrl().toString().startsWith(ONLINE_ORIGIN)
                        && errorResponse != null && errorResponse.getStatusCode() >= 400) fallbackToBundled();
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String u = request.getUrl().toString();
                // روابط واتساب والاتصال تُفتح في التطبيقات الخارجية
                if (u.startsWith("https://wa.me/") || u.startsWith("https://api.whatsapp.com/")
                        || u.startsWith("whatsapp:") || u.startsWith("tel:") || u.startsWith("mailto:")) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u)));
                    } catch (Exception e) { }
                    return true;
                }
                return false;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() { handleWebPermission(request); }
                });
            }

            @Override
            public boolean onShowFileChooser(WebView webView, ValueCallback<Uri[]> callback,
                    FileChooserParams fileChooserParams) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                try {
                    Intent intent = fileChooserParams.createIntent();
                    startActivityForResult(intent, FILE_CHOOSER_REQUEST);
                    return true;
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
            }
        });
        web.addJavascriptInterface(new NativeBridge(), "JKHNative");
        if (isOnline()) {
            web.loadUrl(ONLINE_URL);
            // لو الموقع ما فتحش خلال 15 ثانية (إنترنت ضعيف) نرجع للنسخة اللي جوه التطبيق
            handler.postDelayed(new Runnable() {
                @Override
                public void run() { if (!onlineLoaded) fallbackToBundled(); }
            }, 15000);
        } else {
            usingBundled = true;
            web.loadUrl(BUNDLED_URL);
        }
        // Android 15 (targetSdk 35) يرسم المحتوى خلف شريط الحالة؛ نضيف حشوة بقدر الشريطين
        web.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets in) {
                v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(),
                        in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
                return in;
            }
        });
        setContentView(web);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_CHOOSER_REQUEST) {
            if (fileCallback == null) return;
            Uri[] results = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
            fileCallback.onReceiveValue(results);
            fileCallback = null;
        }
    }


    /** جسر قراءة جهات الاتصال للواجهة (استيراد الأسماء من الهاتف) */
    public class NativeBridge {
        /** طباعة مستند HTML أو حفظه PDF عبر نافذة الطباعة في أندرويد */
        @JavascriptInterface
        public void printHtml(final String html, final String title) {
            if (!trustedUrl(curUrl)) return;
            runOnUiThread(new Runnable() {
                @Override
                public void run() { doPrint(html, title); }
            });
        }

        @JavascriptInterface
        public void requestContacts() {
            if (!trustedUrl(curUrl)) return;
            runOnUiThread(new Runnable() {
                @Override
                public void run() { startContacts(); }
            });
        }
    }

    private final ArrayList<WebView> printViews = new ArrayList<WebView>();

    private void doPrint(String html, String title) {
        while (printViews.size() > 2) { try { printViews.remove(0).destroy(); } catch (Exception e) { } }
        final String name = (title == null || title.length() == 0) ? "مستند" : title;
        final boolean[] done = new boolean[]{false};
        final WebView w = new WebView(this);
        w.getSettings().setAllowFileAccess(true);
        printViews.add(w);
        w.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView v, String url) {
                if (done[0]) return;
                done[0] = true;
                PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                PrintDocumentAdapter adapter = v.createPrintDocumentAdapter(name);
                pm.print(name, adapter, new PrintAttributes.Builder().build());
            }
        });
        w.loadDataWithBaseURL("file:///android_asset/www/", html, "text/html", "UTF-8", null);
    }

    private void startContacts() {
        if (Build.VERSION.SDK_INT >= 23
                && checkSelfPermission(Manifest.permission.READ_CONTACTS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.READ_CONTACTS}, CONTACTS_REQUEST);
            return;
        }
        sendContacts();
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == MEDIA_REQUEST) {
            PermissionRequest pr = pendingMedia;
            pendingMedia = null;
            if (pr == null) return;
            boolean all = grantResults.length > 0;
            for (int g : grantResults) if (g != PackageManager.PERMISSION_GRANTED) all = false;
            if (all) pr.grant(pr.getResources()); else pr.deny();
            return;
        }
        if (requestCode == CONTACTS_REQUEST) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) sendContacts();
            else deliverContacts("");
        }
    }

    private void sendContacts() {
        new Thread(new Runnable() {
            @Override
            public void run() {
                String out = "";
                try {
                    JSONArray arr = new JSONArray();
                    Cursor c = getContentResolver().query(
                            ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
                            new String[]{ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
                                    ContactsContract.CommonDataKinds.Phone.NUMBER},
                            null, null, ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME + " ASC");
                    if (c != null) {
                        while (c.moveToNext()) {
                            JSONObject o = new JSONObject();
                            String n = c.getString(0), p = c.getString(1);
                            o.put("name", n == null ? "" : n);
                            o.put("phone", p == null ? "" : p);
                            arr.put(o);
                        }
                        c.close();
                    }
                    out = Base64.encodeToString(arr.toString().getBytes("UTF-8"), Base64.NO_WRAP);
                } catch (Exception e) {
                    out = "";
                }
                deliverContacts(out);
            }
        }).start();
    }

    private void deliverContacts(final String b64) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (web != null) web.evaluateJavascript("window.__nativeContacts&&window.__nativeContacts('" + b64 + "')", null);
            }
        });
    }

    @Override
    public void onBackPressed() {
        // الرجوع داخل البرنامج فقط ولا يغلق التطبيق
        if (web != null) web.evaluateJavascript("window.__appBack&&window.__appBack()", null);
    }

    @Override
    protected void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        if (web != null) web.destroy();
        super.onDestroy();
    }
}
