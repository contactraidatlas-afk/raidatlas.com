import type React from "react"
import type { Metadata } from "next"
import { DEFAULT_OG_ALT, DEFAULT_OG_IMAGE } from "@/lib/site"

export const metadata: Metadata = {
  title: "Raids quad et buggy au Maroc",
  description:
    "Comparez les raids quad et buggy au Maroc, au départ de Marrakech : journée à Agafay, Atlas, ou 5 jours vers Zagora et Chegaga. Devis sur demande.",
  alternates: { canonical: "/activities" },
  openGraph: {
    title: "Raids quad et buggy au Maroc | Raid Atlas",
    description:
      "Tous les circuits quad et buggy : journée à Agafay, Atlas, ou 5 jours vers Zagora et Chegaga. Départ depuis Marrakech.",
    url: "/activities",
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
  twitter: {
    card: "summary_large_image",
    title: "Raids quad et buggy au Maroc | Raid Atlas",
    description:
      "Tous les circuits quad et buggy : journée à Agafay, Atlas, ou 5 jours vers Zagora et Chegaga. Départ depuis Marrakech.",
    images: [DEFAULT_OG_IMAGE],
  },
}

export default function ActivitiesLayout({ children }: { children: React.ReactNode }) {
  return children
}
