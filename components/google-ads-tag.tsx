"use client"

import { useEffect } from "react"
import { GOOGLE_ADS } from "@/lib/site"

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

// Present in the URL when a visitor arrives from a Google ad click.
const AD_CLICK_PARAMS = ["gclid", "gbraid", "wbraid"]
const INTERACTION_EVENTS = ["pointerdown", "keydown", "touchstart", "scroll"] as const

let scriptRequested = false

function loadGtagScript() {
  if (scriptRequested) return
  scriptRequested = true
  const script = document.createElement("script")
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS.id}`
  document.head.appendChild(script)
}

/**
 * Google Ads base tag. gtag() is defined at once, so calls made before the
 * library arrives (such as the inquiry conversion) wait in dataLayer.
 * The library itself (~800 ms of main-thread work on a phone) loads:
 * - immediately for visitors from an ad click, so the click id is recorded;
 * - immediately on /thank-you, where the conversion is sent;
 * - otherwise on the visitor's first tap, scroll or key press, so it never
 *   delays the first render.
 */
export function GoogleAdsTag() {
  useEffect(() => {
    window.dataLayer = window.dataLayer || []
    if (typeof window.gtag !== "function") {
      window.gtag = function gtag() {
        // gtag.js expects the arguments object itself, not an array.
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer!.push(arguments)
      }
      window.gtag("js", new Date())
      window.gtag("config", GOOGLE_ADS.id)
    }

    const params = new URLSearchParams(window.location.search)
    const fromAdClick = AD_CLICK_PARAMS.some((name) => params.has(name))
    if (fromAdClick || window.location.pathname.startsWith("/thank-you")) {
      loadGtagScript()
      return
    }

    const onFirstInteraction = () => {
      removeListeners()
      loadGtagScript()
    }
    const removeListeners = () => {
      for (const name of INTERACTION_EVENTS) window.removeEventListener(name, onFirstInteraction)
    }
    for (const name of INTERACTION_EVENTS) {
      window.addEventListener(name, onFirstInteraction, { passive: true })
    }
    return removeListeners
  }, [])

  return null
}
