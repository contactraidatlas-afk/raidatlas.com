import type { Metadata } from "next"

// Not indexed, so no canonical: a canonical on a noindex page sends Google mixed signals.
export const metadata: Metadata = {
  title: "Demande reçue",
  description: "Votre demande de réservation Raid Atlas a bien été reçue.",
  robots: {
    index: false,
    follow: false,
  },
}

export default function ThankYouLayout({ children }: { children: React.ReactNode }) {
  return children
}
