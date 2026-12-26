import UIKit
import Lynx

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
    ) -> Bool {
        let env = LynxEnv.sharedInstance()
        env.registerModule(AudioModule.self, withName: "AudioModule")
        env.registerModule(HapticsModule.self, withName: "HapticsModule")
        env.registerModule(StorageModule.self, withName: "StorageModule")

        let window = UIWindow(frame: UIScreen.main.bounds)
        window.rootViewController = ViewController()
        window.makeKeyAndVisible()
        self.window = window
        return true
    }
}
