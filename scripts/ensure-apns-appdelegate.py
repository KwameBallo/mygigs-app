#!/usr/bin/env python3
"""Vervangt de door Capacitor gegenereerde iOS-AppDelegate door een versie die
de APNs-device-token (en een eventuele registratiefout) RECHTSTREEKS aan de
webview doorgeeft via window.__mgNativePush(...).

Waarom: de app laadt een externe site via server.url. Het JS-event
'registration' van @capacitor/push-notifications bereikt die externe web-content
niet betrouwbaar, waardoor de token nooit bij de server komt. Door de token in de
AppDelegate zelf in de webview te evalueren, omzeilen we dat plugin-event.

Draait in de Codemagic-build na `cap add ios` / `cap sync ios`. Print eerst de
originele AppDelegate (voor in het log), schrijft dan de nieuwe.
"""
import pathlib
import sys

APP_DELEGATE = pathlib.Path("ios/App/App/AppDelegate.swift")

NEW_CONTENT = r"""import UIKit
import Capacitor

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        return true
    }

    func applicationWillResignActive(_ application: UIApplication) {}

    func applicationDidEnterBackground(_ application: UIApplication) {}

    func applicationWillEnterForeground(_ application: UIApplication) {}

    func applicationDidBecomeActive(_ application: UIApplication) {}

    func applicationWillTerminate(_ application: UIApplication) {}

    func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        return ApplicationDelegateProxy.shared.application(app, open: url, options: options)
    }

    func application(_ application: UIApplication, continue userActivity: NSUserActivity, restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void) -> Bool {
        return ApplicationDelegateProxy.shared.application(application, continue: userActivity, restorationHandler: restorationHandler)
    }

    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        NotificationCenter.default.post(name: .capacitorDidRegisterForRemoteNotifications, object: deviceToken)
        let hex = deviceToken.map { String(format: "%02x", $0) }.joined()
        mgReportPush("token", hex)
    }

    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        NotificationCenter.default.post(name: .capacitorDidFailToRegisterForRemoteNotifications, object: error)
        mgReportPush("error", error.localizedDescription)
    }

    // Geeft de token/fout rechtstreeks aan de web app door, los van het plugin-event.
    private func mgReportPush(_ kind: String, _ value: String) {
        let safe = value
            .replacingOccurrences(of: "\\", with: "")
            .replacingOccurrences(of: "'", with: "")
            .replacingOccurrences(of: "\n", with: " ")
        let js = "window.__mgNativePush && window.__mgNativePush('\(kind)','\(safe)')"
        func run(_ attemptsLeft: Int) {
            let keyWindow = UIApplication.shared.connectedScenes
                .compactMap { $0 as? UIWindowScene }
                .flatMap { $0.windows }
                .first { $0.isKeyWindow } ?? self.window
            var vc = keyWindow?.rootViewController
            while let presented = vc?.presentedViewController { vc = presented }
            if let bridgeVC = vc as? CAPBridgeViewController, let webView = bridgeVC.bridge?.webView {
                webView.evaluateJavaScript(js, completionHandler: nil)
            } else if attemptsLeft > 0 {
                DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) { run(attemptsLeft - 1) }
            }
        }
        DispatchQueue.main.async { run(10) }
    }
}
"""


def main() -> int:
    if not APP_DELEGATE.exists():
        print(f"LET OP: {APP_DELEGATE} bestaat niet; overslaan.")
        return 0

    original = APP_DELEGATE.read_text(encoding="utf-8")
    print("=== Originele AppDelegate.swift (voor overschrijven) ===")
    print(original)
    print("=== einde origineel ===")

    APP_DELEGATE.write_text(NEW_CONTENT, encoding="utf-8")
    print("AppDelegate.swift vervangen door versie met direct push-token-kanaal.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
