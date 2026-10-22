import { isValidRequestId } from "@/lib/site"

export const PENDING_INQUIRY_KEY = "raidatlas-pending-inquiry"
export const SENT_INQUIRY_PREFIX = "raidatlas-ads-inquiry:"

const sentInMemory = new Set<string>()

export function markPendingInquiry(requestId: string): void {
  if (!isValidRequestId(requestId) || typeof window === "undefined") return
  try {
    sessionStorage.setItem(PENDING_INQUIRY_KEY, requestId)
  } catch {
    // Private mode / blocked storage: Google Ads transaction_id still dedupes.
  }
}

export function shouldFireInquiryConversion(requestId: string): boolean {
  if (!isValidRequestId(requestId) || typeof window === "undefined") return false
  if (sentInMemory.has(requestId)) return false
  try {
    if (sessionStorage.getItem(`${SENT_INQUIRY_PREFIX}${requestId}`) === "sent") return false
    return sessionStorage.getItem(PENDING_INQUIRY_KEY) === requestId
  } catch {
    return true
  }
}

export function markInquiryConversionSent(requestId: string): void {
  if (!isValidRequestId(requestId) || typeof window === "undefined") return
  sentInMemory.add(requestId)
  try {
    sessionStorage.setItem(`${SENT_INQUIRY_PREFIX}${requestId}`, "sent")
    if (sessionStorage.getItem(PENDING_INQUIRY_KEY) === requestId) {
      sessionStorage.removeItem(PENDING_INQUIRY_KEY)
    }
  } catch {
    // ignore
  }
}
