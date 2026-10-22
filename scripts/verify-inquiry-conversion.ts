import assert from "node:assert/strict"
import { escapeHtml, escapeHtmlMultiline, safeActivitySlug } from "../lib/html-escape"
import { isValidRequestId } from "../lib/site"
import {
  markInquiryConversionSent,
  markPendingInquiry,
  PENDING_INQUIRY_KEY,
  SENT_INQUIRY_PREFIX,
  shouldFireInquiryConversion,
} from "../lib/ads-inquiry"

const store = new Map<string, string>()
const memory = globalThis as typeof globalThis & {
  window: object
  sessionStorage: Storage
}

memory.window = {}
memory.sessionStorage = {
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, value: string) => {
    store.set(key, String(value))
  },
  removeItem: (key: string) => {
    store.delete(key)
  },
  clear: () => store.clear(),
  key: (index: number) => [...store.keys()][index] ?? null,
  get length() {
    return store.size
  },
}

assert.equal(escapeHtml('<img src=x onerror="alert(1)">'), "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;")
assert.equal(escapeHtml("O'Hara & Co"), "O&#39;Hara &amp; Co")
assert.equal(escapeHtmlMultiline("line1\nline2"), "line1<br>line2")
assert.equal(safeActivitySlug("../raid-quad-1-jour<script>"), "raid-quad-1-jourscript")
assert.equal(safeActivitySlug("https://evil.example/x"), "httpsevilexamplex")

const validId = "6ba7b810-9dad-11d1-80b4-00c04fd430c8"
assert.equal(isValidRequestId(validId), true)
assert.equal(isValidRequestId("not-a-uuid"), false)
assert.equal(isValidRequestId(""), false)

assert.equal(shouldFireInquiryConversion(validId), false)

markPendingInquiry(validId)
assert.equal(store.get(PENDING_INQUIRY_KEY), validId)
assert.equal(shouldFireInquiryConversion(validId), true)
assert.equal(shouldFireInquiryConversion("11111111-1111-1111-8111-111111111111"), false)

markInquiryConversionSent(validId)
assert.equal(store.get(`${SENT_INQUIRY_PREFIX}${validId}`), "sent")
assert.equal(store.has(PENDING_INQUIRY_KEY), false)
assert.equal(shouldFireInquiryConversion(validId), false)

markPendingInquiry(validId)
assert.equal(
  shouldFireInquiryConversion(validId),
  false,
  "refresh or repeat navigation must not fire again",
)

console.log("inquiry conversion helpers: ok")
