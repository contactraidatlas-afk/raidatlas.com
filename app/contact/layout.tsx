import type { Metadata } from "next"
import { DEFAULT_OG_ALT, DEFAULT_OG_IMAGE } from "@/lib/site"

export const metadata: Metadata = {
  title: "Contact et réservation",
  description:
    "Contactez Raid Atlas à Marrakech pour réserver un raid quad ou buggy. WhatsApp, téléphone et email pour un devis ou une question sur nos circuits.",
  openGraph: {
    title: "Contact Raid Atlas",
    description:
      "Demandez un devis ou réservez un raid quad ou buggy au Maroc. WhatsApp, téléphone et email.",
    url: "/contact",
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
    canonical: "/contact",
  },
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children
}
