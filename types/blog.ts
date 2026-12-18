export type BlogPost = {
  id: string
  slug: string
  title: string
  /** Shorter title for search results when `title` would be cut off (about 60 characters). */
  seoTitle?: string
  excerpt: string
  category: string
  image: string
  date: string
  readTime: string
  tags: string[]
  author: string
  metaDescription: string
  metaKeywords: string[]
  content: string
}
