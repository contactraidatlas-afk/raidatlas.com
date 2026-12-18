import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "À propos : raids quad et buggy à Marrakech",
  socialTitle: "À propos de Raid Atlas",
  description:
    "Raid Atlas organise des raids quad et buggy au départ de Marrakech : désert d’Agafay, Haut Atlas et sud marocain. Découvrez l’équipe et nos circuits.",
  path: "/about",
})

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children
}
