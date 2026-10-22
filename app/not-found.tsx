import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="min-h-screen">
      <Navigation />
      <section className="container mx-auto px-4 py-24 text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary mb-4">Erreur 404</p>
        <h1 className="text-4xl sm:text-5xl font-bold mb-6">Page introuvable</h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-10">
          Cette page n’existe pas ou a été déplacée. Retrouvez nos raids quad et buggy depuis Marrakech.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild>
            <Link href="/activities">Voir les raids</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Retour à l’accueil</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
