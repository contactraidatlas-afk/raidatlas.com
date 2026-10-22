import type { MetadataRoute } from "next"
import allActivities from "@/data/activities.json"
import { blogPosts } from "@/data/blog"
import { SITE_URL } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/activities`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.7 },
  ]

  const activityRoutes: MetadataRoute.Sitemap = (allActivities as { slug?: string; id: string }[]).map(
    (activity) => ({
      url: `${SITE_URL}/activities/${activity.slug ?? activity.id}`,
      changeFrequency: "weekly",
      priority: 0.8,
    }),
  )

  const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    changeFrequency: "monthly",
    priority: 0.6,
  }))

  return [...staticRoutes, ...activityRoutes, ...blogRoutes]
}
