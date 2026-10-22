import allActivities from "@/data/activities.json"
import { SITE_LOGO, SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/site"

export type ActivityRecord = {
  id: string
  slug: string
  title: string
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
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}${SITE_LOGO}`,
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
    telephone: "+212601921044",
    email: "contactraidatlas@gmail.com",
  }
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: "fr-FR",
  }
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
    image: activity.srcImage,
    touristType: activity.type ? [`${activity.type} Morocco`] : ["Adventure travel"],
    itinerary: (activity.program ?? []).map((day) => ({
      "@type": "TouristDestination",
      name: `${day.day} — ${day.title}`,
      description: day.details?.join(" "),
    })),
    provider: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      telephone: "+212601921044",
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
  date?: string
  author?: string
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.title,
    description: input.description,
    image: input.image,
    author: {
      "@type": "Organization",
      name: input.author || SITE_NAME,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}${SITE_LOGO}`,
      },
    },
    mainEntityOfPage: absoluteUrl(`/blog/${input.slug}`),
    inLanguage: "fr-FR",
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
