import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Demande reçue",
  description: "Votre demande de réservation Raid Atlas a bien été reçue.",
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "/thank-you",
  },
}

export default function ThankYouLayout({ children }: { children: React.ReactNode }) {
  return children
}
