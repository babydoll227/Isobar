package com.gwynnllc.isobar;

import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Reads the phone's pressure sensor (when it has one). Same API as the iOS plugin.
@CapacitorPlugin(name = "Barometer")
public class BarometerPlugin extends Plugin {
    private SensorManager sm;
    private Sensor sensor;
    private SensorEventListener stream;
    private float basePressure = -1f;

    @Override
    public void load() {
        sm = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        sensor = sm == null ? null : sm.getDefaultSensor(Sensor.TYPE_PRESSURE);
    }

    @PluginMethod
    public void isAvailable(PluginCall call) {
        JSObject r = new JSObject();
        r.put("available", sensor != null);
        call.resolve(r);
    }

    @PluginMethod
    public void getPressure(PluginCall call) {
        if (sensor == null) { call.reject("Barometer not available on this device"); return; }
        sm.registerListener(new SensorEventListener() {
            public void onSensorChanged(SensorEvent e) {
                sm.unregisterListener(this);
                JSObject r = new JSObject();
                r.put("pressure", (double) e.values[0]); // hPa
                call.resolve(r);
            }
            public void onAccuracyChanged(Sensor s, int a) {}
        }, sensor, SensorManager.SENSOR_DELAY_NORMAL);
    }

    @PluginMethod
    public void startAltitude(PluginCall call) {
        if (sensor == null) { call.reject("Barometer not available on this device"); return; }
        basePressure = -1f;
        stream = new SensorEventListener() {
            public void onSensorChanged(SensorEvent e) {
                float p = e.values[0];
                if (basePressure < 0) basePressure = p;
                float rel = SensorManager.getAltitude(SensorManager.PRESSURE_STANDARD_ATMOSPHERE, p)
                          - SensorManager.getAltitude(SensorManager.PRESSURE_STANDARD_ATMOSPHERE, basePressure);
                JSObject r = new JSObject();
                r.put("relativeAltitude", (double) rel);
                r.put("pressure", (double) p);
                r.put("timestamp", System.currentTimeMillis());
                notifyListeners("altitude", r);
            }
            public void onAccuracyChanged(Sensor s, int a) {}
        };
        sm.registerListener(stream, sensor, 1000000); // about once a second
        call.resolve();
    }

    @PluginMethod
    public void stopAltitude(PluginCall call) {
        if (stream != null) sm.unregisterListener(stream);
        stream = null;
        call.resolve();
    }

    @PluginMethod
    public void saveWidget(PluginCall call) {
        call.resolve(); // No Android widget yet.
    }
}
