import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Contact et réservation : raids quad et buggy",
  socialTitle: "Contact Raid Atlas",
  description:
    "Contactez Raid Atlas à Marrakech pour réserver un raid quad ou buggy. WhatsApp, téléphone et email pour un devis ou une question sur nos circuits.",
  path: "/contact",
})

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children
}
