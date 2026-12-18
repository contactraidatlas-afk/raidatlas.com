import type { Metadata } from "next"
import { Navigation } from "@/components/navigation"
import { StickyButtons } from "@/components/sticky-buttons"
import { ActivityCard } from "@/components/activity-card"
import { HeroMedia } from "@/components/hero-media"
import { HomeGallery } from "@/components/home-gallery"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Star, Shield, Clock, Gift, Users, Calendar, ArrowRight } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import allActivities from "@/data/activities.json"
import { blogPosts } from "@/data/blog"

// Title, description and social tags come from app/layout.tsx; only the canonical is page-specific.
export const metadata: Metadata = {
	alternates: { canonical: "/" },
}

type Activity = {
	id: string
	slug: string
	title: string
	shortDescription: string
	price: string
	duration: string
	rating: string
	reviewCount: string
	srcImage: string
	heroImage: string
	featured?: boolean
}

const fallbackActivityImages = [
	"/Slides/1.png",
	"/Buggy/3days/1.jpg",
	"/Buggy/4days/1.jpg",
	"/Quad/2days/3.jpg",
	"/Quad/4days/3.jpg",
	"/Quad/4days/3.jpg",
]

const whyChoose = [
	{
		icon: Shield,
		title: "Encadrement sur piste",
		description:
			"Briefing, guides et assistance mécanique selon le programme de chaque raid, en quad ou en buggy.",
	},
	{
		icon: Clock,
		title: "1 à 5 jours",
		description:
			"Du raid d’une journée à Agafay jusqu’aux circuits de plusieurs jours vers l’Atlas ou le sud marocain.",
	},
	{
		icon: Gift,
		title: "Devis sur demande",
		description:
			"Les tarifs dépendent des dates, du véhicule et de la composition du groupe. Contactez-nous pour une proposition.",
	},
	{
		icon: Star,
		title: "Quad ou buggy",
		description:
			"Même famille de circuits, deux véhicules : le quad pour une conduite plus engagée, le buggy pour plus de confort.",
	},
]

export default function HomePage() {
	const activitiesData: Activity[] = (allActivities as Array<Partial<Activity> & { id: string; title: string; shortDescription: string; price: string; duration: string }>).map(
		(a, idx) => ({
			id: a.id,
			slug: a.slug ?? a.id,
			title: a.title,
			shortDescription: a.shortDescription,
			price: a.price,
			duration: a.duration,
			rating: a.rating ?? "",
			reviewCount: a.reviewCount ?? "",
			srcImage: a.srcImage ?? fallbackActivityImages[idx % fallbackActivityImages.length],
			heroImage: a.title,
			featured: a.featured ?? idx < 3,
		}),
	)
	const majorActivities = activitiesData.filter((a) => a.id.startsWith("quad-"))
	const otherActivities = activitiesData.filter((a) => a.id.startsWith("buggy-"))

	return (
		<div className="min-h-screen">
			<Navigation />
			<main>

			<section className="relative h-screen min-h-[640px] flex items-center justify-center overflow-hidden bg-[#1a1a1a]">
				<HeroMedia />
				<div className="absolute inset-0 z-10 bg-gradient-to-b from-black/55 via-black/35 to-black/70" />

				<div className="relative z-20 text-center text-white max-w-6xl mx-auto px-4">
					<div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-6 py-2 mb-8">
						<div className="w-2 h-2 bg-primary rounded-full"></div>
						<span className="text-sm font-medium tracking-wider uppercase">
							Raid Atlas · Quad et buggy depuis Marrakech
						</span>
					</div>

					<h1 className="text-4xl sm:text-6xl lg:text-8xl font-bold mb-6 text-balance leading-tight">
						<span className="bg-gradient-to-r from-white via-white to-white/80 bg-clip-text text-transparent">
							Raids Quad et Buggy au Maroc
						</span>
						<br />
						<span className="text-3xl sm:text-4xl lg:text-5xl font-medium text-white/90">
							Agafay, Atlas et sud marocain
						</span>
					</h1>

					<p className="text-lg sm:text-xl lg:text-2xl mb-12 text-white/90 max-w-3xl mx-auto leading-relaxed">
						Raid Atlas organise des circuits d’une journée et des raids de plusieurs jours en quad et en buggy, au départ de Marrakech.
						Désert d’Agafay, montagnes de l’Atlas, vallée du Drâa et dunes du sud — choisissez la durée et le
						véhicule.
					</p>

					<div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
						<Button
							size="lg"
							className="text-lg px-10 py-6 bg-primary hover:bg-primary/90 text-white shadow-2xl hover:shadow-primary/25 transition-all duration-300 hover:scale-105 border-0"
							asChild
						>
							<Link href="/activities">
								Explorer les Aventures
								<svg className="ml-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
								</svg>
							</Link>
						</Button>

						<Button
							size="lg"
							variant="outline"
							className="text-lg px-10 py-6 bg-[#15803d] hover:bg-[#166534] text-white border-[#15803d] hover:border-[#166534] shadow-2xl hover:shadow-[#25D366]/25 transition-all duration-300 hover:scale-105"
							asChild
						>
							<Link href="https://wa.me/+212601921044">
								<svg className="mr-3 h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
									<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.669.15-.198.297-.767.966-.94 1.164-.173.198-.347.223-.644.074-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.099-.198.05-.372-.025-.521-.075-.149-.669-1.611-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.003a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884a9.86 9.86 0 016.993 2.897 9.825 9.825 0 012.894 6.994c-.003 5.45-4.437 9.884-9.889 9.884M20.52 3.45A11.815 11.815 0 0012.046 0C5.495 0 .16 5.335.157 11.887c0 2.096.547 4.142 1.588 5.945L0 24l6.305-1.654a11.865 11.865 0 005.683 1.448h.005c6.551 0 11.887-5.335 11.90-11.887A11.821 11.821 0 0020.52 3.45z" />
								</svg>
								Discuter sur WhatsApp
							</Link>
						</Button>
					</div>

					<div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-8 mt-12 text-white/80">
						<div className="flex items-center space-x-2">
							<Shield className="h-5 w-5 text-primary" />
							<span className="text-sm font-medium">Quad et buggy encadrés</span>
						</div>
						<div className="hidden sm:block w-px h-4 bg-white/30"></div>
						<div className="flex items-center space-x-2">
							<Clock className="h-5 w-5 text-primary" />
							<span className="text-sm font-medium">Circuits 1 à 5 jours</span>
						</div>
						<div className="hidden sm:block w-px h-4 bg-white/30"></div>
						<div className="flex items-center space-x-2">
							<Users className="h-5 w-5 text-primary" />
							<span className="text-sm font-medium">Départ depuis Marrakech</span>
						</div>
					</div>
				</div>
			</section>

			<section className="py-20 bg-gradient-to-br from-card/50 to-muted/30 relative overflow-hidden">
				<div className="container mx-auto px-4 relative z-10">
					<div className="text-center mb-16">
						<div className="inline-flex items-center space-x-2 bg-primary/10 text-primary rounded-full px-4 py-2 mb-6">
							<Star className="h-4 w-4 fill-current" />
							<span className="text-sm font-medium uppercase tracking-wider">Expérience d'Aventure Premium</span>
						</div>
						<h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
							Pourquoi Choisir Raid Atlas
						</h2>
						<p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
							Des raids encadrés en quad ou en buggy, du désert d’Agafay aux pistes de l’Atlas et du sud marocain.
							Comparez les durées, les itinéraires et le type de véhicule, puis demandez un devis.
						</p>
					</div>

					<div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
						{whyChoose.map((feature) => (
							<Card
								key={feature.title}
								className="group overflow-hidden hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 flex flex-col h-full border-border/50 hover:border-primary/20 bg-background/80 backdrop-blur-sm"
							>
								<CardContent className="p-8 flex flex-col items-center text-center relative">
									<div className="relative mb-6">
										<div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 text-primary grid place-items-center group-hover:scale-110 transition-transform duration-500 shadow-lg">
											<feature.icon className="h-8 w-8" />
										</div>
									</div>
									<h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors duration-300">
										{feature.title}
									</h3>
									<p className="text-muted-foreground leading-relaxed text-sm group-hover:text-foreground/80 transition-colors duration-300">
										{feature.description}
									</p>
								</CardContent>
							</Card>
						))}
					</div>

					<div className="text-center mt-16">
						<p className="text-muted-foreground mb-6 text-lg">
							Prêt à vivre les aventures les plus palpitantes du Maroc ?
						</p>
						<Button
							size="lg"
							className="px-8 py-6 text-lg bg-primary hover:bg-primary/90 shadow-xl hover:shadow-primary/25 transition-all duration-300 hover:scale-105"
							asChild
						>
							<Link href="/activities">
								Commencer Votre Aventure
								<svg className="ml-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
								</svg>
							</Link>
						</Button>
					</div>
				</div>
			</section>

			<section className="py-20 bg-gradient-to-br from-background via-card/30 to-muted/20 relative overflow-hidden">
				<div className="container mx-auto px-4 relative z-10">
					<div className="text-center mb-16">
						<div className="inline-flex items-center space-x-2 bg-primary/10 text-primary rounded-full px-6 py-2 mb-6">
							<div className="w-2 h-2 bg-primary rounded-full"></div>
							<span className="text-sm font-medium uppercase tracking-wider">Aventures Vedettes</span>
						</div>
						<h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
							Expéditions Montagnes de l'Atlas quad
						</h2>
						<p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
							Conquérez les paysages les plus spectaculaires du Maroc avec nos expériences d'aventure signature.
							Chaque expédition est conçue pour un maximum de sensations et des souvenirs inoubliables.
						</p>
					</div>
					<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
						{majorActivities.map((activity, index) => (
							<ActivityCard key={activity.id} activity={activity} index={index} />
						))}
					</div>
				</div>
			</section>

			<section className="py-20 bg-gradient-to-br from-muted/20 via-card/50 to-background relative">
				<div className="container mx-auto px-4">
					<div className="text-center mb-16">
						<div className="inline-flex items-center space-x-2 bg-secondary/10 text-gold-ink rounded-full px-6 py-2 mb-6">
							<div className="w-2 h-2 bg-secondary rounded-full"></div>
							<span className="text-sm font-medium uppercase tracking-wider">Découvrir Plus</span>
						</div>
						<h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
							Expériences Incontournables Buggy
						</h2>
						<p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
							Élargissez vos horizons d'aventure avec notre collection diversifiée d'activités palpitantes.
							Des raids dans le désert aux conquêtes de montagne, chaque expérience est inoubliable.
						</p>
					</div>
					<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
						{otherActivities.map((activity, index) => (
							<ActivityCard key={activity.id} activity={activity} index={index} />
						))}
					</div>
				</div>
			</section>

			<section className="py-20 bg-gradient-to-br from-card/30 to-background relative overflow-hidden">
				<div className="container mx-auto px-4 relative z-10">
					<div className="text-center mb-16">
						<div className="inline-flex items-center space-x-2 bg-gold-ink/10 text-gold-ink rounded-full px-6 py-2 mb-6">
							<div className="w-2 h-2 bg-gold-ink rounded-full"></div>
							<span className="text-sm font-medium uppercase tracking-wider">Derniers Articles</span>
						</div>
						<h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
							Conseils & Guides d'Aventure
						</h2>
						<p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
							Découvrez nos derniers articles pour préparer au mieux votre raid au Maroc. Conseils pratiques,
							guides complets et astuces d'experts.
						</p>
					</div>
					<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
						{blogPosts.slice(0, 3).map((post) => (
							<Link key={post.id} href={`/blog/${post.slug}`}>
								<Card className="group overflow-hidden hover:shadow-2xl hover:shadow-gold-ink/10 transition-all duration-500 h-full border-border/50 hover:border-gold-ink/20 bg-background/80 backdrop-blur-sm">
									<div className="relative aspect-video overflow-hidden">
										<Image
											src={post.image}
											alt={post.title}
											fill
											className="object-cover transition-all duration-500 group-hover:scale-110"
											loading="lazy"
											sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
										/>
										<div className="absolute top-4 left-4">
											<Badge className="bg-gold-ink text-white border-none">{post.category}</Badge>
										</div>
									</div>
									<CardContent className="p-6">
										<div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
											<div className="flex items-center space-x-1">
												<Calendar className="h-4 w-4" />
												<span>{post.date}</span>
											</div>
											<div className="flex items-center space-x-1">
												<Clock className="h-4 w-4" />
												<span>{post.readTime}</span>
											</div>
										</div>
										<h3 className="text-xl font-bold mb-3 group-hover:text-gold-ink transition-colors duration-300 line-clamp-2">
											{post.title}
										</h3>
										<p className="text-muted-foreground text-sm leading-relaxed mb-4 line-clamp-3">
											{post.excerpt}
										</p>
										<div className="flex items-center text-gold-ink font-medium text-sm group-hover:translate-x-2 transition-transform duration-300">
											<span>Lire l'article</span>
											<ArrowRight className="ml-2 h-4 w-4" />
										</div>
									</CardContent>
								</Card>
							</Link>
						))}
					</div>
					<div className="text-center mt-12">
						<Button
							size="lg"
							className="px-8 py-6 text-lg bg-gold-ink hover:bg-[#614806] shadow-xl hover:shadow-gold-ink/25 transition-all duration-300 hover:scale-105"
							asChild
						>
							<Link href="/blog">
								Voir Tous les Articles
								<ArrowRight className="ml-2 h-5 w-5" />
							</Link>
						</Button>
					</div>
				</div>
			</section>

			<section className="py-20 bg-gradient-to-br from-background to-muted/10 relative overflow-hidden">
				<div className="container mx-auto px-4 relative z-10">
					<div className="text-center mb-16">
						<div className="inline-flex items-center space-x-2 bg-accent/10 text-accent rounded-full px-6 py-2 mb-6">
							<div className="w-2 h-2 bg-accent rounded-full"></div>
							<span className="text-sm font-medium uppercase tracking-wider">Galerie d'Aventures</span>
						</div>
						<h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
							Moments Capturés
						</h2>
						<p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
							Témoin des sensations et de la beauté des paysages marocains à travers les yeux de nos aventuriers.
							Chaque image raconte une histoire de conquête et de découverte.
						</p>
					</div>
					<HomeGallery />
					<div className="text-center mt-12">
						<p className="text-muted-foreground mb-6">Prêt à créer votre propre histoire d'aventure ?</p>
						<Button
							size="lg"
							variant="outline"
							className="px-8 py-6 text-lg border-primary/20 hover:border-primary hover:bg-primary/5 transition-all duration-300"
							asChild
						>
							<Link href="/activities">
								Voir Toutes les Aventures
								<svg className="ml-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
								</svg>
							</Link>
						</Button>
					</div>
				</div>
			</section>
			</main>

			<StickyButtons />
		</div>
	)
}
