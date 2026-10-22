import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { JetBrains_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import Script from "next/script"
import "./globals.css"
import Footer from "@/components/footer"
import { SITE_NAME, SITE_URL, SITE_LOGO, SITE_FAVICON, DEFAULT_OG_IMAGE, DEFAULT_OG_ALT, GOOGLE_ADS } from "@/lib/site"
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo"

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  weight: ["300", "400", "500", "600", "700", "800"],
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains-mono",
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Raid Atlas : quad et buggy depuis Marrakech",
    template: "%s | Raid Atlas",
  },
  description:
    "Raid Atlas organise des raids quad et buggy au départ de Marrakech. Désert d’Agafay, Atlas et circuits de plusieurs jours. Choisissez votre formule et demandez un devis.",
  applicationName: SITE_NAME,
  referrer: "origin-when-cross-origin",
  publisher: SITE_NAME,
  formatDetection: {
    email: false,
    telephone: false,
    address: false,
  },
  openGraph: {
    title: "Raid Atlas : quad et buggy depuis Marrakech",
    description:
      "Organisateur de raids quad et buggy au départ de Marrakech : Agafay, Atlas et circuits de plusieurs jours.",
    url: "/",
    siteName: SITE_NAME,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: DEFAULT_OG_ALT,
        type: "image/jpeg",
      },
    ],
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Raid Atlas : quad et buggy depuis Marrakech",
    description:
      "Organisateur de raids quad et buggy au départ de Marrakech : Agafay, Atlas et circuits de plusieurs jours.",
    images: [DEFAULT_OG_IMAGE],
  },
  icons: {
    icon: [
      { url: SITE_FAVICON, sizes: "any" },
      { url: SITE_LOGO, type: "image/png" },
    ],
    shortcut: [SITE_FAVICON],
    apple: [{ url: SITE_LOGO, type: "image/png" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  manifest: "/manifest.webmanifest",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr">
      <body className={`font-sans ${inter.variable} ${jetbrainsMono.variable}`}>
        <Suspense fallback={null}>{children}</Suspense>
        <Footer />
        <Analytics />
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS.id}`}
          strategy="lazyOnload"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GOOGLE_ADS.id}');`}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd()).replace(/</g, "\\u003c"),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd()).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  )
}
