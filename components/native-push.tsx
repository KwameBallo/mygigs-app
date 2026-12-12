"use client"

import { useEffect } from "react"

// Native push-registratie voor de iOS/Android-app (Capacitor). Doet niets in een
// gewone browser: web-push loopt via PushOptin. Vraagt toestemming, registreert
// bij APNs/FCM, en stuurt de device-token naar de server.
export function NativePush() {
  useEffect(() => {
    let active = true
    // TIJDELIJKE DIAGNOSE: seint elke stap naar de server (push_debug).
    const beacon = (stage: string, detail = "") => {
      try {
        void fetch("/api/push/debug", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stage, detail }),
          keepalive: true,
        })
      } catch {}
    }
    // Per app-sessie maar één keer registreren (voorkomt herhaald proberen bij
    // elke paginawissel).
    const w = window as unknown as { __mgPushDone?: boolean }
    beacon("mount", `guard=${!!w.__mgPushDone} ua=${navigator.userAgent.slice(0, 40)}`)
    if (w.__mgPushDone) return
    w.__mgPushDone = true
    ;(async () => {
      try {
        const { Capacitor } = await import("@capacitor/core")
        const native = !!Capacitor?.isNativePlatform?.()
        beacon("start", `native=${native} platform=${Capacitor?.getPlatform?.()}`)
        if (!native) return

        try {
          const { App } = await import("@capacitor/app")
          const info = await App.getInfo()
          beacon("appinfo", `v${info.version} build=${info.build}`)
        } catch {}

        // Direct kanaal vanuit de native AppDelegate (omzeilt het plugin-event dat
        // bij een externe server.url niet betrouwbaar aankomt).
        ;(window as unknown as {
          __mgNativePush?: (kind: string, value: string) => void
        }).__mgNativePush = (kind, value) => {
          beacon(
            `native-${kind}`,
            kind === "token" ? `len=${(value || "").length}` : String(value).slice(0, 120),
          )
          if (kind === "token" && value) {
            void fetch("/api/push/native", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token: value, platform: "ios" }),
            })
          }
        }

        const { PushNotifications } = await import(
          "@capacitor/push-notifications"
        )

        let perm = await PushNotifications.checkPermissions()
        beacon("perm-check", perm.receive)
        if (
          perm.receive === "prompt" ||
          perm.receive === "prompt-with-rationale"
        ) {
          perm = await PushNotifications.requestPermissions()
          beacon("perm-request", perm.receive)
        }
        if (!active || perm.receive !== "granted") {
          beacon("perm-stop", perm.receive)
          return
        }

        await PushNotifications.addListener("registration", async (token) => {
          beacon("registration-event", `len=${token.value?.length ?? 0}`)
          try {
            await fetch("/api/push/native", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                token: token.value,
                platform: Capacitor.getPlatform() === "android" ? "android" : "ios",
              }),
            })
          } catch {}
        })

        await PushNotifications.addListener("registrationError", (e) => {
          beacon("registration-error", JSON.stringify(e).slice(0, 150))
        })

        // Tik op een melding: open de meegestuurde url.
        await PushNotifications.addListener(
          "pushNotificationActionPerformed",
          (action) => {
            const url = action?.notification?.data?.url
            if (typeof url === "string" && url.startsWith("/")) {
              window.location.href = url
            }
          },
        )

        await PushNotifications.register()
        beacon("register-called")
      } catch (e) {
        // Stil: zonder native plugin of toestemming blijft de app gewoon werken.
        beacon("throw", String(e).slice(0, 150))
      }
    })()
    return () => {
      active = false
    }
  }, [])

  return null
}
