import type { Metadata } from "next"
import { DEFAULT_OG_ALT, DEFAULT_OG_IMAGE } from "@/lib/site"

export const metadata: Metadata = {
  title: "À propos",
  description:
    "Raid Atlas organise des raids quad et buggy au départ de Marrakech, dans le désert d’Agafay, l’Atlas et le sud marocain. Découvrez l’équipe et les circuits proposés.",
  openGraph: {
    title: "À propos de Raid Atlas",
    description:
      "Raids quad et buggy au Maroc depuis Marrakech : Agafay, Atlas et circuits de plusieurs jours.",
    url: "/about",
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
    canonical: "/about",
  },
}

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children
}
