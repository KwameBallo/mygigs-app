#!/usr/bin/env python3
"""Zorgt dat de door Capacitor gegenereerde iOS-AppDelegate de APNs-callbacks
doorgeeft aan Capacitor. Zonder deze twee methodes vuurt het JS-event
'registration' van @capacitor/push-notifications nooit (iOS levert de
device-token aan de AppDelegate, die 'm dan nergens heen stuurt).

Idempotent: als de methodes er al staan, verandert er niets. Draait in de
Codemagic-build na `cap add ios` / `cap sync ios`.
"""
import pathlib
import sys

APP_DELEGATE = pathlib.Path("ios/App/App/AppDelegate.swift")

METHODS = """
    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        NotificationCenter.default.post(name: .capacitorDidRegisterForRemoteNotifications, object: deviceToken)
    }

    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        NotificationCenter.default.post(name: .capacitorDidFailToRegisterForRemoteNotifications, object: error)
    }
"""


def main() -> int:
    if not APP_DELEGATE.exists():
        print(f"LET OP: {APP_DELEGATE} bestaat niet; overslaan.")
        return 0

    src = APP_DELEGATE.read_text(encoding="utf-8")

    if "didRegisterForRemoteNotificationsWithDeviceToken" in src:
        print("APNs-methodes stonden er al; niets gewijzigd.")
        return 0

    idx = src.rfind("}")
    if idx == -1:
        print("LET OP: geen sluit-accolade gevonden; overslaan.")
        return 0

    patched = src[:idx] + METHODS + "}\n"
    APP_DELEGATE.write_text(patched, encoding="utf-8")
    print("APNs-methodes toegevoegd aan AppDelegate.swift.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
