"use client"

import { useEffect, useRef, useState } from "react"
import { formatEuro } from "@/lib/utils/pricing"

// Telt bij het openen van de pagina van 0 omhoog naar het verdiende bedrag.
// Elke keer dat je Verdiensten opent, mount deze component opnieuw en loopt de
// telling opnieuw. Respecteert prefers-reduced-motion (dan meteen het eindbedrag)
// en toont tijdens het tellen hele euro's; op het eind het exacte bedrag.
export function CountUpEuro({
  value,
  className,
  durationMs = 1100,
}: {
  value: number
  className?: string
  durationMs?: number
}) {
  const [shown, setShown] = useState(() => formatEuro(value))
  const raf = useRef<number | null>(null)

  useEffect(() => {
    if (value <= 0) {
      setShown(formatEuro(value))
      return
    }
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    if (reduce) {
      setShown(formatEuro(value))
      return
    }

    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs)
      // easeOutCubic: snel starten, zacht uitlopen.
      const eased = 1 - Math.pow(1 - p, 3)
      if (p < 1) {
        setShown(formatEuro(Math.round(value * eased)))
        raf.current = requestAnimationFrame(tick)
      } else {
        setShown(formatEuro(value))
      }
    }
    // Begin zichtbaar op 0 en loop omhoog.
    setShown(formatEuro(0))
    raf.current = requestAnimationFrame(tick)

    return () => {
      if (raf.current) cancelAnimationFrame(raf.current)
    }
  }, [value, durationMs])

  return (
    <span className={className} aria-label={formatEuro(value)}>
      {shown}
    </span>
  )
}
