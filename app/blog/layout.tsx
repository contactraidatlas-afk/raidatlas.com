import type { Metadata } from "next"
import { DEFAULT_OG_ALT, DEFAULT_OG_IMAGE } from "@/lib/site"

export const metadata: Metadata = {
  title: "Blog quad et buggy au Maroc",
  description:
    "Guides pour préparer un raid quad ou buggy au Maroc : Agafay, Atlas, choix du véhicule, saison, sécurité et conseils pratiques.",
  openGraph: {
    title: "Blog Raid Atlas — guides quad et buggy au Maroc",
    description:
      "Conseils et guides pour choisir et préparer un raid quad ou buggy au Maroc.",
    url: "/blog",
    type: "website",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: DEFAULT_OG_ALT,
      },
    ],
  },
  alternates: {
    canonical: "/blog",
  },
}

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
