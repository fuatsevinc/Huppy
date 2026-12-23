package com.huppio.app;

import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(HuppioPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // Geri tuşu: önce oyundan çıkar, sonra önceki sayfaya döner, ana sayfada uygulamayı arka plana alır.
        getOnBackPressedDispatcher()
            .addCallback(
                this,
                new OnBackPressedCallback(true) {
                    @Override
                    public void handleOnBackPressed() {
                        if (bridge == null) {
                            finish();
                            return;
                        }
                        WebView web = bridge.getWebView();
                        web.evaluateJavascript("!!window.huppioApp?.back()", (handled) -> {
                            if ("true".equals(handled)) return;
                            if (web.canGoBack()) web.goBack();
                            else moveTaskToBack(true);
                        });
                    }
                }
            );
    }
}
