export const SITE_NAME = "Raid Atlas"
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://raidatlas.com"
export const SITE_LOCALE = "fr_FR"

export const CONTACT = {
  phoneDisplay: "+212 601 921 044",
  phoneTel: "+212601921044",
  phoneHref: "tel:+212601921044",
  email: "contactraidatlas@gmail.com",
  emailHref: "mailto:contactraidatlas@gmail.com",
  whatsappHref: "https://wa.me/+212601921044",
  city: "Marrakech, Maroc",
} as const

export const SITE_LOGO = "/logo.png"
export const SITE_FAVICON = "/favicon.ico"
export const DEFAULT_OG_IMAGE = "/og-image.jpg"
export const DEFAULT_OG_ALT = "Logo Raid Atlas — raids quad et buggy au Maroc"

/** Google Ads: one base tag in app/layout.tsx. Conversion fires only after a successful inquiry. */
export const GOOGLE_ADS = {
  id: "AW-17616410969",
  inquiryConversion: "AW-17616410969/lK0-CNj_rawbENmylNBB",
} as const

export const REQUEST_ID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function isValidRequestId(value: string | null | undefined): value is string {
  return typeof value === "string" && REQUEST_ID_RE.test(value)
}
