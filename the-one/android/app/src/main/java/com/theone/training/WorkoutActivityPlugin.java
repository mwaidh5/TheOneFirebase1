package com.theone.training;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Android stand-in for the iOS Live Activity plugin (JS name "WorkoutActivity",
 * see hooks/liveActivity.ts). Live Activities / Dynamic Island are iOS-only.
 *
 * Without this, every workout start on Android would be rejected as "plugin not
 * found" and the workout screen would show an iOS-specific warning. Calls succeed
 * quietly instead; isSupported() reports false so diagnostics stay truthful.
 */
@CapacitorPlugin(name = "WorkoutActivity")
public class WorkoutActivityPlugin extends Plugin {

    @PluginMethod
    public void start(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("id", "android-noop");
        call.resolve(ret);
    }

    @PluginMethod
    public void update(PluginCall call) {
        call.resolve();
    }

    @PluginMethod
    public void end(PluginCall call) {
        call.resolve();
    }

    @PluginMethod
    public void isSupported(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("supported", false);
        call.resolve(ret);
    }
}
