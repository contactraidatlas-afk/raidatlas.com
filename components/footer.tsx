import Link from "next/link"
import { Phone, Mail, MapPin, Clock, MessageCircle } from "lucide-react"
import Image from "next/image"

export default function Footer() {
  return (
    <footer className="bg-gradient-to-br from-muted/50 to-muted border-t border-border/50">
      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Company Info */}
          <div className="lg:col-span-1 space-y-6">
            <div className="flex items-center space-x-3">
              <Image
                src="/logo.png"
                alt="Raid Atlas Logo"
                width={64}
                height={64}
                sizes="64px"
                className="h-16 w-16 object-contain"
              />
              <div>
                <h3 className="text-xl font-bold text-foreground">RAID ATLAS</h3>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Aventure & Sport</p>
              </div>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Raids quad et buggy au Maroc depuis Marrakech : désert d’Agafay, Atlas et circuits de plusieurs jours dans le sud.
            </p>

            <div className="flex space-x-3">
              <Link
                href="https://wa.me/+212601921044"
                className="p-2 rounded-lg bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366] hover:text-white transition-all duration-300"
                aria-label="WhatsApp"
              >
                <MessageCircle className="h-5 w-5" />
              </Link>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-6">
            <h4 className="font-semibold text-foreground text-lg">Liens Rapides</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:translate-x-1 inline-block">
                  Accueil
                </Link>
              </li>
              <li>
                <Link href="/activities" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:translate-x-1 inline-block">
                  Toutes les Aventures
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:translate-x-1 inline-block">
                  À Propos de Raid Atlas
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:translate-x-1 inline-block">
                  Nous Contacter
                </Link>
              </li>
            </ul>
          </div>

          {/* Popular Adventures */}
          <div className="space-y-6">
            <h4 className="font-semibold text-foreground text-lg">Aventures Populaires</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/activities/quad-1-jour-marrakech-agafay" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:translate-x-1 inline-block">
                  Raid Quad 1 Jour
                </Link>
              </li>
              <li>
                <Link href="/activities/raid-quad-2-jours-marrakech-atlas-agafay" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:translate-x-1 inline-block">
                  Raid Quad 2 Jours
                </Link>
              </li>
              <li>
                <Link href="/activities/raid-buggy-1-jour" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:translate-x-1 inline-block">
                  Raid Buggy 1 Jour
                </Link>
              </li>
              <li>
                <Link href="/activities/raid-quad-3-jours-2-nuits" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:translate-x-1 inline-block">
                  Raid Quad 3 Jours
                </Link>
              </li>
              <li>
                <Link href="/activities/raid-quad-5-jours-4-nuits-ouarzazate-chegaga-agafay" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:translate-x-1 inline-block">
                  Raid Quad 5 Jours
                </Link>
              </li>
              <li>
                <Link href="/activities/raid-buggy-5-jours-4-nuits-ouarzazate-chegaga-agafay" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:translate-x-1 inline-block">
                  Raid Buggy 5 Jours
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:translate-x-1 inline-block">
                  Guides et conseils
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Info */}
          <div className="space-y-6">
            <h4 className="font-semibold text-foreground text-lg">Nous Contacter</h4>
            <div className="space-y-4 text-sm">
              <div className="flex items-start space-x-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <MapPin className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Localisation</p>
                  <span className="text-muted-foreground">
                    Marrakech, Maroc<br />
                    Région des Montagnes de l'Atlas
                  </span>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Phone className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Appelez-Nous</p>
                  <Link href="tel:+212601921044" className="text-muted-foreground hover:text-primary transition-colors">
                    +212 601 921 044
                  </Link>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Mail className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Email</p>
                  <Link href="mailto:contactraidatlas@gmail.com" className="text-muted-foreground hover:text-primary transition-colors">
                    contactraidatlas@gmail.com
                  </Link>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Clock className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Contact</p>
                  <span className="text-muted-foreground">
                    Téléphone, WhatsApp et email
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Bar */}
      <div className="border-t border-border/50 bg-background/30">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col lg:flex-row justify-between items-center space-y-6 lg:space-y-0">
            {/* Copyright */}
            <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-4 text-sm text-muted-foreground">
              <p>© {new Date().getFullYear()} Raid Atlas. Tous droits réservés.</p>
              <div className="hidden sm:block w-px h-4 bg-border"></div>
              <p>Raids quad et buggy à Marrakech</p>
            </div>

            {/* Quick Contact */}
            <div className="flex items-center space-x-6">
              <Link 
                href="https://wa.me/+212601921044" 
                className="flex items-center space-x-2 text-sm text-muted-foreground hover:text-[#25D366] transition-colors group"
              >
                <MessageCircle className="h-4 w-4 group-hover:scale-110 transition-transform" />
                <span>WhatsApp</span>
              </Link>
              <Link 
                href="tel:+212601921044" 
                className="flex items-center space-x-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
              >
                <Phone className="h-4 w-4 group-hover:scale-110 transition-transform" />
                <span>Appeler Maintenant</span>
              </Link>
              <Link 
                href="mailto:contactraidatlas@gmail.com" 
                className="flex items-center space-x-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
              >
                <Mail className="h-4 w-4 group-hover:scale-110 transition-transform" />
                <span>Email</span>
              </Link>
            </div>
          </div>

          {/* Developer Credit */}
          <div className="text-center mt-6 pt-6 border-t border-border/30">
            <p className="text-xs text-muted-foreground">
              Conçu avec passion pour l'aventure par{" "}
              <Link 
                href="https://mehdicodes.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:text-accent font-medium transition-colors hover:underline"
              >
                Mehdi Codes
              </Link>
              {" "}• Autonomiser les expériences numériques pour les aventures en plein air
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
