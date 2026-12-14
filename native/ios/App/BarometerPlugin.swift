import Foundation
import Capacitor
import CoreMotion
import WidgetKit

// Reads the iPhone's built-in barometer (CMAltimeter) and feeds the home screen widget.
@objc(BarometerPlugin)
public class BarometerPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BarometerPlugin"
    public let jsName = "Barometer"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "isAvailable", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getPressure", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "startAltitude", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopAltitude", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "saveWidget", returnType: CAPPluginReturnPromise)
    ]

    static let appGroup = "group.com.gwynnllc.isobar"
    private let altimeter = CMAltimeter()

    @objc func isAvailable(_ call: CAPPluginCall) {
        call.resolve(["available": CMAltimeter.isRelativeAltitudeAvailable()])
    }

    // One reading. CMAltimeter reports kPa; we return hPa to match the web app.
    @objc func getPressure(_ call: CAPPluginCall) {
        guard CMAltimeter.isRelativeAltitudeAvailable() else {
            call.reject("Barometer not available on this device"); return
        }
        var done = false
        altimeter.startRelativeAltitudeUpdates(to: OperationQueue.main) { [weak self] data, error in
            guard !done else { return }
            done = true
            self?.altimeter.stopRelativeAltitudeUpdates()
            if let d = data {
                call.resolve(["pressure": d.pressure.doubleValue * 10.0])
            } else {
                call.reject(error?.localizedDescription ?? "No reading")
            }
        }
    }

    // Continuous readings for an altitude session. Emits "altitude" events.
    @objc func startAltitude(_ call: CAPPluginCall) {
        guard CMAltimeter.isRelativeAltitudeAvailable() else {
            call.reject("Barometer not available on this device"); return
        }
        altimeter.startRelativeAltitudeUpdates(to: OperationQueue.main) { [weak self] data, _ in
            guard let d = data else { return }
            self?.notifyListeners("altitude", data: [
                "relativeAltitude": d.relativeAltitude.doubleValue,
                "pressure": d.pressure.doubleValue * 10.0,
                "timestamp": Date().timeIntervalSince1970 * 1000
            ])
        }
        call.resolve()
    }

    @objc func stopAltitude(_ call: CAPPluginCall) {
        altimeter.stopRelativeAltitudeUpdates()
        call.resolve()
    }

    // Saves the latest reading to the shared App Group so the widget can show it.
    @objc func saveWidget(_ call: CAPPluginCall) {
        guard let defaults = UserDefaults(suiteName: BarometerPlugin.appGroup) else {
            call.reject("App Group not configured"); return
        }
        let payload: [String: Any] = [
            "pressure": call.getString("pressure") ?? "--",
            "unit": call.getString("unit") ?? "inHg",
            "change": call.getString("change") ?? "",
            "trend": call.getString("trend") ?? "steady",
            "place": call.getString("place") ?? "",
            "updated": call.getDouble("updated") ?? Date().timeIntervalSince1970 * 1000
        ]
        defaults.set(payload, forKey: "latest")
        if #available(iOS 14.0, *) { WidgetCenter.shared.reloadAllTimelines() }
        call.resolve()
    }
}
