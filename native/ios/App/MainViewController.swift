import UIKit
import Capacitor

// Registers the local Barometer plugin with Capacitor.
// In Main.storyboard, set the Bridge View Controller's custom class to MainViewController (module: App).
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(BarometerPlugin())
    }
}
