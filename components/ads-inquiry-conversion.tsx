"use client"

import { useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { markInquiryConversionSent, shouldFireInquiryConversion } from "@/lib/ads-inquiry"
import { GOOGLE_ADS, isValidRequestId } from "@/lib/site"

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

export function AdsInquiryConversion() {
  const searchParams = useSearchParams()
  const requestId = searchParams.get("request")

  useEffect(() => {
    if (!isValidRequestId(requestId)) return
    if (!shouldFireInquiryConversion(requestId)) return

    let attempts = 0
    const timer = window.setInterval(() => {
      attempts += 1
      if (!shouldFireInquiryConversion(requestId)) {
        window.clearInterval(timer)
        return
      }
      if (typeof window.gtag === "function") {
        markInquiryConversionSent(requestId)
        window.gtag("event", "conversion", {
          send_to: GOOGLE_ADS.inquiryConversion,
          transaction_id: requestId,
        })
        window.clearInterval(timer)
        return
      }
      if (attempts >= 20) window.clearInterval(timer)
    }, 250)

    return () => window.clearInterval(timer)
  }, [requestId])

  return null
}
