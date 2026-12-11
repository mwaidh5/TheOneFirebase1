package com.theone.training;

import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.appcompat.app.AppCompatDelegate;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    static {
        // The site has a light design only. Keep the app in light mode so the
        // status/navigation bar icons stay dark on the white page even when the
        // phone is in dark mode (Capacitor's SystemBars picks the icon colour
        // from the app's day/night mode).
        AppCompatDelegate.setDefaultNightMode(AppCompatDelegate.MODE_NIGHT_NO);
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Plugins compiled into the app (not npm packages) are not auto-discovered;
        // they must be registered before super.onCreate builds the bridge.
        // Same JS names as the iOS app's SoundPlugin / WorkoutActivityPlugin.
        registerPlugin(SoundPlugin.class);
        registerPlugin(WorkoutActivityPlugin.class);
        super.onCreate(savedInstanceState);

        // Android back button / back gesture: go back inside the site (HashRouter
        // history) instead of closing the app. Only when there is nothing left to
        // go back to does it fall through to the system default (leave the app).
        getOnBackPressedDispatcher().addCallback(
            this,
            new OnBackPressedCallback(true) {
                @Override
                public void handleOnBackPressed() {
                    WebView webView = bridge != null ? bridge.getWebView() : null;
                    if (webView != null && webView.canGoBack()) {
                        webView.goBack();
                        return;
                    }
                    setEnabled(false);
                    getOnBackPressedDispatcher().onBackPressed();
                    setEnabled(true);
                }
            }
        );
    }
}
