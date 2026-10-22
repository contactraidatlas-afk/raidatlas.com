import type React from "react"
import type { Metadata } from "next"
import allActivities from "@/data/activities.json"
import {
  activityPath,
  activitySeoDescription,
  activitySeoTitle,
  breadcrumbJsonLd,
  findActivityBySlug,
  touristTripJsonLd,
} from "@/lib/seo"

function jsonLdScript(data: unknown, id: string) {
  return (
    <script
      key={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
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

  const title = activitySeoTitle(activity)
  const description = activitySeoDescription(activity)
  const path = activityPath(activity)

  return {
    title: { absolute: `${title} | Raid Atlas` },
    description,
    openGraph: {
      title,
      description,
      url: path,
      type: "website",
      images: activity.srcImage
        ? [
            {
              url: activity.srcImage,
              width: 1200,
              height: 630,
              alt: activity.title,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: activity.srcImage ? [activity.srcImage] : undefined,
    },
    alternates: {
      canonical: path,
    },
  }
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
