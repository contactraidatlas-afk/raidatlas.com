import { blogPosts } from "@/data/blog"
import { BlogIndex, type BlogListItem } from "@/components/blog-index"

// Server component: only the fields the list shows are sent to the browser,
// not the full markdown of every article.
export default function BlogPage() {
	const posts: BlogListItem[] = blogPosts.map(
		({ content: _content, metaKeywords: _metaKeywords, metaDescription: _metaDescription, ...item }) => item,
	)
	return <BlogIndex posts={posts} />
}
