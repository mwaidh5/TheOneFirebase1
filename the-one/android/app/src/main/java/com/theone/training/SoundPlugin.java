package com.theone.training;

import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioTrack;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Android twin of ios/App/App/SoundPlugin.swift (JS name "Sound", method beep({ kind })).
 *
 * utils/feedback.ts sends every timer beep to this native plugin when the site runs
 * inside the app, so without it the workout timer would be silent on Android.
 * Plays the same square-wave tones on the media stream, which the phone's
 * silent/vibrate ringer mode does not mute. No audio focus is requested, so the
 * beeps mix with the user's music instead of pausing it.
 */
@CapacitorPlugin(name = "Sound")
public class SoundPlugin extends Plugin {

    private static final int SAMPLE_RATE = 44100;

    // { frequencyHz, durationSeconds, volume } — frequency 0 is a silent gap.
    private static double[][] segments(String kind) {
        switch (kind) {
            case "switch":
                return new double[][] { { 990, 0.14, 0.9 }, { 0, 0.02, 0 }, { 1245, 0.14, 0.85 } };
            case "done":
                return new double[][] {
                    { 880, 0.18, 0.95 },
                    { 0, 0.04, 0 },
                    { 1175, 0.18, 0.95 },
                    { 0, 0.04, 0 },
                    { 1568, 0.34, 0.95 }
                };
            default: // countdown
                return new double[][] { { 880, 0.14, 0.95 } };
        }
    }

    private static short[] makeSamples(String kind) {
        double[][] segs = segments(kind);
        int total = 0;
        for (double[] s : segs) total += (int) (s[1] * SAMPLE_RATE);
        short[] out = new short[total];
        int fade = (int) (0.005 * SAMPLE_RATE); // 5 ms fade in/out avoids clicks
        int idx = 0;
        for (double[] s : segs) {
            double freq = s[0];
            int n = (int) (s[1] * SAMPLE_RATE);
            double vol = s[2];
            for (int i = 0; i < n; i++) {
                double sample = 0;
                if (freq > 0) {
                    double phase = 2.0 * Math.PI * freq * i / SAMPLE_RATE;
                    sample = (Math.sin(phase) >= 0 ? 1.0 : -1.0) * vol;
                    if (i < fade) sample *= (double) i / fade;
                    if (i > n - fade) sample *= (double) (n - i) / fade;
                }
                out[idx++] = (short) (sample * Short.MAX_VALUE * 0.8);
            }
        }
        return out;
    }

    @PluginMethod
    public void beep(PluginCall call) {
        String kind = call.getString("kind", "countdown");
        call.resolve();
        new Thread(() -> play(kind)).start();
    }

    private void play(String kind) {
        short[] samples = makeSamples(kind);
        AudioTrack track = null;
        try {
            track = new AudioTrack.Builder()
                .setAudioAttributes(
                    new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build()
                )
                .setAudioFormat(
                    new AudioFormat.Builder()
                        .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                        .setSampleRate(SAMPLE_RATE)
                        .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                        .build()
                )
                .setTransferMode(AudioTrack.MODE_STATIC)
                .setBufferSizeInBytes(samples.length * 2)
                .build();
            track.write(samples, 0, samples.length);
            track.play();
            long durationMs = (long) samples.length * 1000L / SAMPLE_RATE;
            Thread.sleep(durationMs + 100);
        } catch (Exception ignored) {
            // A missed beep must never break the workout screen.
        } finally {
            if (track != null) {
                try {
                    track.stop();
                } catch (Exception ignored) {}
                track.release();
            }
        }
    }
}
