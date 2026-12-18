import type { Metadata } from "next"
import allActivities from "@/data/activities.json"
import { SITE_LOGO, SITE_NAME, SITE_URL, SITE_LOCALE, DEFAULT_OG_IMAGE, DEFAULT_OG_ALT, CONTACT } from "@/lib/site"

export const ORGANIZATION_ID = `${SITE_URL}/#organization`
export const WEBSITE_ID = `${SITE_URL}/#website`

/**
 * Other ways people write the brand. Google reads WebSite.alternateName for the site name
 * shown in results, and "RaidAtlas" is also the name of an unrelated gaming-maps site,
 * so the Moroccan variants help Google tell the two apart.
 */
const BRAND_ALTERNATE_NAMES = ["RaidAtlas", "Raid Atlas Maroc", "Raid Atlas Marrakech", "raidatlas.com"]

/**
 * The business's own profiles (Instagram, Facebook, TikTok, YouTube, Google Business Profile,
 * TripAdvisor...). Listed in Organization.sameAs so Google ties them to the site.
 * Only add profiles the business really owns.
 */
export const SOCIAL_PROFILES: string[] = []

/** Google shows roughly 60 characters of a title; drop the brand suffix when it would be cut off. */
const TITLE_MAX = 60
export function withBrand(title: string): string {
  const branded = `${title} | ${SITE_NAME}`
  return branded.length <= TITLE_MAX ? branded : title
}

/**
 * A 1200x630 crop for link previews. Cloudinary images are cropped on the fly so the
 * declared size is the real one; local images are assumed to be 1200x630 already.
 */
export function socialImage(src: string | undefined): string {
  if (!src) return DEFAULT_OG_IMAGE
  const marker = "/image/upload/"
  if (src.includes("res.cloudinary.com") && src.includes(marker)) {
    return src.replace(marker, `${marker}c_fill,g_auto,w_1200,h_630,q_auto,f_jpg/`)
  }
  return src
}

/**
 * Page metadata with complete Open Graph and Twitter tags. Next.js replaces (does not merge)
 * a parent's openGraph/twitter objects, so every page must restate site name, locale and image.
 */
export function pageMetadata(input: {
  title: string
  description: string
  path: string
  socialTitle?: string
  image?: string
  imageAlt?: string
  type?: "website" | "article"
  article?: { publishedTime?: string; modifiedTime?: string; authors?: string[]; tags?: string[] }
}): Metadata {
  const image = socialImage(input.image)
  const alt = input.imageAlt ?? (input.image ? input.title : DEFAULT_OG_ALT)
  const socialTitle = input.socialTitle ?? input.title
  return {
    title: { absolute: withBrand(input.title) },
    description: input.description,
    alternates: { canonical: input.path },
    openGraph: {
      title: socialTitle,
      description: input.description,
      url: input.path,
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      images: [{ url: image, width: 1200, height: 630, alt }],
      ...(input.type === "article"
        ? { type: "article" as const, ...input.article }
        : { type: "website" as const }),
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: input.description,
      images: [image],
    },
  }
}

const FRENCH_MONTHS: Record<string, string> = {
  jan: "01",
  fév: "02",
  fev: "02",
  mar: "03",
  avr: "04",
  mai: "05",
  juin: "06",
  juil: "07",
  aoû: "08",
  aou: "08",
  sep: "09",
  oct: "10",
  nov: "11",
  déc: "12",
  dec: "12",
}

/** "15 Fév 2026" → "2026-02-15". Returns undefined when the date cannot be read. */
export function frenchDateToIso(date: string): string | undefined {
  const match = date.trim().match(/^(\d{1,2})\s+([^\s.]+)\.?\s+(\d{4})$/)
  if (!match) return undefined
  const [, day, monthName, year] = match
  const month = FRENCH_MONTHS[monthName.toLowerCase()] ?? FRENCH_MONTHS[monthName.toLowerCase().slice(0, 3)]
  if (!month) return undefined
  return `${year}-${month}-${day.padStart(2, "0")}`
}

export type ActivityRecord = {
  id: string
  slug: string
  title: string
  seoTitle?: string
  shortDescription: string
  description?: string
  duration: string
  nights?: string
  type?: string
  difficulty?: string
  startLocation?: string
  endLocation?: string
  srcImage?: string
  seoDescription?: string
  highlights?: string[]
  included?: string[]
  notIncluded?: string[]
  practicalInfo?: string[]
  program?: { day: string; title: string; distance: string; details: string[] }[]
}

export const activities = allActivities as ActivityRecord[]

export function absoluteUrl(path = "/"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`
  return `${SITE_URL}${normalized === "/" ? "/" : normalized}`
}

export function findActivityBySlug(slug: string): ActivityRecord | undefined {
  return activities.find((activity) => (activity.slug ?? activity.id) === slug)
}

export function activityPath(activity: Pick<ActivityRecord, "id" | "slug">): string {
  return `/activities/${activity.slug ?? activity.id}`
}

function raidStartsAwayFromPickup(activity: ActivityRecord): boolean {
  const pickup = activity.startLocation?.toLowerCase()
  if (!pickup) return false
  return (activity.practicalInfo ?? []).some((item) => {
    const match = item.match(/démarre à\s+([^.,]+)/i)
    return Boolean(match && !match[1].toLowerCase().includes(pickup))
  })
}

export function activitySeoTitle(activity: ActivityRecord): string {
  if (activity.seoTitle) return activity.seoTitle
  const place = activity.startLocation
  if (!place) return activity.title
  if (activity.title.toLowerCase().includes(place.toLowerCase())) return activity.title
  // Pickup city is not the motorized start (e.g. Marrakech transfer, Ouarzazate stages).
  if (raidStartsAwayFromPickup(activity)) return activity.title
  return `${activity.title} depuis ${place}`
}

export function activitySeoDescription(activity: ActivityRecord): string {
  if (activity.seoDescription) return activity.seoDescription
  const bits = [
    activity.shortDescription,
    activity.duration ? `Durée : ${activity.duration}.` : "",
    activity.type ? `Véhicule : ${activity.type}.` : "",
  ]
    .filter(Boolean)
    .join(" ")
  return bits.length > 160 ? `${bits.slice(0, 157)}...` : bits
}

export function relatedActivities(activity: ActivityRecord, limit = 3): ActivityRecord[] {
  return activities
    .filter((candidate) => candidate.id !== activity.id)
    .sort((a, b) => {
      const sameType = Number(b.type === activity.type) - Number(a.type === activity.type)
      if (sameType !== 0) return sameType
      return 0
    })
    .slice(0, limit)
}

export const BLOG_RELATED_ACTIVITY_SLUGS: Record<string, string[]> = {
  "guide-complet-raid-quad-maroc-atlas-agafay": [
    "quad-1-jour-marrakech-agafay",
    "raid-quad-3-jours-2-nuits",
    "raid-quad-5-jours-4-nuits-ouarzazate-chegaga-agafay",
    "raid-buggy-5-jours-4-nuits-ouarzazate-chegaga-agafay",
  ],
  "buggy-vs-quad-quelle-aventure-choisir-maroc": [
    "quad-1-jour-marrakech-agafay",
    "raid-buggy-1-jour",
    "raid-buggy-3-jours-2-nuits",
    "raid-buggy-5-jours-4-nuits-ouarzazate-chegaga-agafay",
  ],
  "top-5-paysages-incontournables-raid-maroc": [
    "quad-1-jour-marrakech-agafay",
    "raid-quad-3-jours-2-nuits",
    "raid-buggy-1-jour",
    "raid-buggy-3-jours-2-nuits",
  ],
  "preparer-premier-raid-quad-maroc-checklist-complete": [
    "quad-1-jour-marrakech-agafay",
    "raid-quad-2-jours-marrakech-atlas-agafay",
    "raid-buggy-1-jour",
  ],
  "meilleurs-moments-photographier-raid-quad-maroc": [
    "quad-1-jour-marrakech-agafay",
    "raid-buggy-1-jour",
  ],
  "culture-berbere-rencontres-villages-raid-maroc": [
    "raid-quad-2-jours-marrakech-atlas-agafay",
    "raid-quad-3-jours-2-nuits",
  ],
  "securite-raid-quad-maroc-tout-savoir": [
    "quad-1-jour-marrakech-agafay",
    "raid-buggy-1-jour",
  ],
  "meilleure-saison-raid-quad-maroc-guide-complet": [
    "raid-quad-3-jours-2-nuits",
    "raid-buggy-3-jours-2-nuits",
  ],
  "raid-quad-famille-maroc-conseils-activites": [
    "raid-buggy-1-jour",
    "raid-buggy-2-jours-1-nuit",
    "quad-1-jour-marrakech-agafay",
  ],
  "gastronomie-marocaine-raid-quad-specialites-culinaires": [
    "raid-quad-2-jours-marrakech-atlas-agafay",
    "raid-quad-3-jours-2-nuits",
  ],
}

export function relatedActivitiesForBlog(slug: string): ActivityRecord[] {
  const slugs = BLOG_RELATED_ACTIVITY_SLUGS[slug] ?? []
  return slugs
    .map((item) => activities.find((activity) => (activity.slug ?? activity.id) === item))
    .filter((activity): activity is ActivityRecord => Boolean(activity))
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    alternateName: BRAND_ALTERNATE_NAMES,
    slogan: "Aventure & Sport",
    url: SITE_URL,
    ...(SOCIAL_PROFILES.length ? { sameAs: SOCIAL_PROFILES } : {}),
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}${SITE_LOGO}`,
      width: 1200,
      height: 630,
    },
    image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
    description:
      "Raid Atlas organise des raids quad et buggy au Maroc, au départ de Marrakech : désert d’Agafay, Atlas et circuits de plusieurs jours.",
    areaServed: {
      "@type": "Country",
      name: "Morocco",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Marrakech",
      addressCountry: "MA",
    },
    telephone: CONTACT.phoneTel,
    email: CONTACT.email,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "reservations",
      telephone: CONTACT.phoneTel,
      email: CONTACT.email,
      availableLanguage: ["French"],
    },
  }
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    alternateName: BRAND_ALTERNATE_NAMES,
    url: SITE_URL,
    inLanguage: "fr-FR",
    publisher: { "@id": ORGANIZATION_ID },
  }
}

/** Serialize JSON-LD for a <script> tag; escapes "<" so content cannot close the tag. */
export function jsonLdHtml(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c")
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

export function touristTripJsonLd(activity: ActivityRecord) {
  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: activity.title,
    description: activity.shortDescription,
    url: absoluteUrl(activityPath(activity)),
    image: activity.srcImage ? [activity.srcImage] : [`${SITE_URL}${DEFAULT_OG_IMAGE}`],
    inLanguage: "fr-FR",
    touristType: activity.type ? [`${activity.type} Morocco`] : ["Adventure travel"],
    itinerary: {
      "@type": "ItemList",
      numberOfItems: (activity.program ?? []).length,
      itemListElement: (activity.program ?? []).map((day, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "TouristAttraction",
          name: `${day.day} — ${day.title}`,
          description: day.details?.join(" "),
        },
      })),
    },
    provider: {
      "@type": "TravelAgency",
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
      url: SITE_URL,
      telephone: CONTACT.phoneTel,
    },
  }
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  if (faqs.length === 0) return null
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  }
}

export function articleJsonLd(input: {
  title: string
  description: string
  slug: string
  image: string
  datePublished?: string
  dateModified?: string
  author?: string
  section?: string
  keywords?: string[]
}) {
  const url = absoluteUrl(`/blog/${input.slug}`)
  const authorIsBrand = !input.author || input.author === SITE_NAME
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: input.title,
    description: input.description,
    image: [input.image, socialImage(input.image)].filter((value, index, list) => list.indexOf(value) === index),
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified || input.datePublished
      ? { dateModified: input.dateModified ?? input.datePublished }
      : {}),
    author: authorIsBrand
      ? { "@type": "Organization", "@id": ORGANIZATION_ID, name: SITE_NAME, url: SITE_URL }
      : { "@type": "Person", name: input.author },
    publisher: {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}${SITE_LOGO}`,
      },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    ...(input.section ? { articleSection: input.section } : {}),
    ...(input.keywords?.length ? { keywords: input.keywords.join(", ") } : {}),
    inLanguage: "fr-FR",
    isPartOf: { "@id": WEBSITE_ID },
  }
}

export const KEYWORD_MAP = [
  {
    keyword: "raid quad Maroc",
    url: "/blog/guide-complet-raid-quad-maroc-atlas-agafay",
    intent: "informational",
    commercial: "/activities",
  },
  {
    keyword: "randonnée quad Maroc",
    url: "/activities",
    intent: "commercial",
  },
  {
    keyword: "excursion quad Agafay",
    url: "/activities/quad-1-jour-marrakech-agafay",
    intent: "commercial",
  },
  {
    keyword: "raid quad Atlas",
    url: "/activities/raid-quad-3-jours-2-nuits",
    intent: "commercial",
  },
  {
    keyword: "raid quad Maroc 2 jours",
    url: "/activities/raid-quad-2-jours-marrakech-atlas-agafay",
    intent: "commercial",
  },
  {
    keyword: "raid quad Maroc 3 jours",
    url: "/activities/raid-quad-3-jours-2-nuits",
    intent: "commercial",
  },
  {
    keyword: "raid quad Maroc 4 jours",
    url: "/activities/raid-quad-4-jours-3-nuits",
    intent: "commercial",
  },
  {
    keyword: "excursion buggy Maroc",
    url: "/activities/raid-buggy-1-jour",
    intent: "commercial",
  },
  {
    keyword: "raid buggy Atlas",
    url: "/activities/raid-buggy-3-jours-2-nuits",
    intent: "commercial",
  },
  {
    keyword: "buggy Agafay",
    url: "/activities/raid-buggy-1-jour",
    intent: "commercial",
  },
  {
    keyword: "raid buggy Maroc",
    url: "/activities",
    intent: "commercial",
  },
  {
    keyword: "buggy Marrakech",
    url: "/activities/raid-buggy-1-jour",
    intent: "commercial",
  },
  {
    keyword: "raid buggy Chegaga",
    url: "/activities/raid-buggy-5-jours-4-nuits-ouarzazate-chegaga-agafay",
    intent: "commercial",
  },
  {
    keyword: "raid buggy Zagora",
    url: "/activities/raid-buggy-5-jours-4-nuits-ouarzazate-chegaga-agafay",
    intent: "commercial",
  },
  {
    keyword: "circuit quad et buggy Maroc",
    url: "/activities",
    intent: "commercial",
  },
  {
    keyword: "randonnée motorisée Maroc",
    url: "/activities",
    intent: "commercial",
  },
  {
    keyword: "raid aventure Maroc",
    url: "/",
    intent: "navigational",
  },
  {
    keyword: "excursion quad depuis Marrakech",
    url: "/activities/quad-1-jour-marrakech-agafay",
    intent: "commercial",
  },
  {
    keyword: "circuit Atlas en quad",
    url: "/activities/raid-quad-3-jours-2-nuits",
    intent: "commercial",
  },
  {
    keyword: "raid quad désert Maroc",
    url: "/activities/raid-quad-5-jours-4-nuits-ouarzazate-chegaga-agafay",
    intent: "commercial",
  },
  {
    keyword: "quad biking Morocco",
    url: "/activities",
    intent: "commercial",
  },
  {
    keyword: "Morocco quad tour",
    url: "/activities/quad-1-jour-marrakech-agafay",
    intent: "commercial",
  },
  {
    keyword: "Agafay desert quad tour",
    url: "/activities/quad-1-jour-marrakech-agafay",
    intent: "commercial",
  },
  {
    keyword: "Atlas Mountains quad tour",
    url: "/activities/raid-quad-3-jours-2-nuits",
    intent: "commercial",
  },
  {
    keyword: "Morocco quad adventure",
    url: "/",
    intent: "navigational",
  },
  {
    keyword: "multi-day quad tour Morocco",
    url: "/activities/raid-quad-3-jours-2-nuits",
    intent: "commercial",
  },
  {
    keyword: "Morocco buggy tour",
    url: "/activities/raid-buggy-1-jour",
    intent: "commercial",
  },
  {
    keyword: "Atlas Mountains buggy tour",
    url: "/activities/raid-buggy-3-jours-2-nuits",
    intent: "commercial",
  },
  {
    keyword: "Agafay buggy tour",
    url: "/activities/raid-buggy-1-jour",
    intent: "commercial",
  },
  {
    keyword: "Morocco quad expedition",
    url: "/activities/raid-quad-5-jours-4-nuits-ouarzazate-chegaga-agafay",
    intent: "commercial",
  },
  {
    keyword: "Marrakech quad excursion",
    url: "/activities/quad-1-jour-marrakech-agafay",
    intent: "commercial",
  },
  {
    keyword: "buggy vs quad Maroc",
    url: "/blog/buggy-vs-quad-quelle-aventure-choisir-maroc",
    intent: "informational",
  },
  {
    keyword: "préparer raid quad Maroc",
    url: "/blog/preparer-premier-raid-quad-maroc-checklist-complete",
    intent: "informational",
  },
] as const
