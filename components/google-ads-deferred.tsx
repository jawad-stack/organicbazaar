"use client"

import { useEffect } from "react"

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: any[]) => void
  }
}

const GTAG_ID = "AW-17816832290"

export function GoogleAdsDeferred() {
  useEffect(() => {
    let loaded = false

    const loadGtag = () => {
      if (loaded) return
      loaded = true

      window.dataLayer = window.dataLayer || []
      window.gtag = function gtag(...args: any[]) {
        window.dataLayer?.push(args)
      }
      window.gtag("js", new Date())
      window.gtag("config", GTAG_ID)

      const script = document.createElement("script")
      script.src = `https://www.googletagmanager.com/gtag/js?id=${GTAG_ID}`
      script.async = true
      document.head.appendChild(script)
    }

    const events = ["pointerdown", "keydown", "scroll"] as const
    events.forEach((evt) => window.addEventListener(evt, loadGtag, { once: true, passive: true }))
    const timer = window.setTimeout(loadGtag, 6500)

    return () => {
      window.clearTimeout(timer)
      events.forEach((evt) => window.removeEventListener(evt, loadGtag))
    }
  }, [])

  return null
}
