import type React from "react"
import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Raids quad et buggy au Maroc",
  description:
    "Comparez les raids quad et buggy au Maroc, au départ de Marrakech : journée à Agafay, Atlas, ou 5 jours vers Zagora et Chegaga. Devis sur demande.",
  path: "/activities",
})

export default function ActivitiesLayout({ children }: { children: React.ReactNode }) {
  return children
}
