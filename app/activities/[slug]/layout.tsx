import type React from "react"
import type { Metadata } from "next"
import allActivities from "@/data/activities.json"
import {
  activityPath,
  activitySeoDescription,
  activitySeoTitle,
  breadcrumbJsonLd,
  findActivityBySlug,
  jsonLdHtml,
  pageMetadata,
  touristTripJsonLd,
} from "@/lib/seo"

function jsonLdScript(data: unknown, id: string) {
  return (
    <script
      key={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: jsonLdHtml(data),
      }}
    />
  )
}

export function generateStaticParams() {
  return (allActivities as { slug?: string; id: string }[]).map((activity) => ({
    slug: activity.slug ?? activity.id,
  }))
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const activity = findActivityBySlug(params.slug)

  if (!activity) {
    return {
      title: "Circuit introuvable",
      robots: { index: false, follow: false },
    }
  }

  return pageMetadata({
    title: activitySeoTitle(activity),
    description: activitySeoDescription(activity),
    path: activityPath(activity),
    image: activity.srcImage,
    imageAlt: activity.title,
  })
}

export default function ActivitySlugLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: { slug: string }
}) {
  const activity = findActivityBySlug(params.slug)
  const jsonLd = activity
    ? [
        breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Raids", path: "/activities" },
          { name: activity.title, path: activityPath(activity) },
        ]),
        touristTripJsonLd(activity),
      ]
    : []

  return (
    <>
      {jsonLd.map((data, index) => jsonLdScript(data, `activity-jsonld-${index}`))}
      {children}
    </>
  )
}
