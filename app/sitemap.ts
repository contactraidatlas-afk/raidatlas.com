import type { MetadataRoute } from "next"
import allActivities from "@/data/activities.json"
import { blogPosts } from "@/data/blog"
import { SITE_URL } from "@/lib/site"
import { frenchDateToIso } from "@/lib/seo"

export default function sitemap(): MetadataRoute.Sitemap {
  const blogDates = blogPosts
    .map((post) => frenchDateToIso(post.date))
    .filter((date): date is string => Boolean(date))
    .sort()
  const latestPost = blogDates[blogDates.length - 1]

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/activities`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.6 },
    {
      url: `${SITE_URL}/blog`,
      changeFrequency: "weekly",
      priority: 0.7,
      ...(latestPost ? { lastModified: latestPost } : {}),
    },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.7 },
  ]

  const activityRoutes: MetadataRoute.Sitemap = (allActivities as { slug?: string; id: string }[]).map(
    (activity) => ({
      url: `${SITE_URL}/activities/${activity.slug ?? activity.id}`,
      changeFrequency: "weekly",
      priority: 0.8,
    }),
  )

  // Only real publication dates: a build-time lastmod on every URL teaches Google to ignore it.
  const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((post) => {
    const published = frenchDateToIso(post.date)
    return {
      url: `${SITE_URL}/blog/${post.slug}`,
      changeFrequency: "monthly",
      priority: 0.6,
      ...(published ? { lastModified: published } : {}),
    }
  })

  return [...staticRoutes, ...activityRoutes, ...blogRoutes]
}
