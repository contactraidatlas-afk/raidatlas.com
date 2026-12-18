import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Blog quad et buggy au Maroc",
  socialTitle: "Blog Raid Atlas — guides quad et buggy au Maroc",
  description:
    "Guides pour préparer un raid quad ou buggy au Maroc : Agafay, Atlas, choix du véhicule, saison, sécurité et conseils pratiques.",
  path: "/blog",
})

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
