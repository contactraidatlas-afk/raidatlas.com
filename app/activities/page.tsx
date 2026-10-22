"use client"
import { Navigation } from "@/components/navigation"
import { StickyButtons } from "@/components/sticky-buttons"
import { ActivityCard } from "@/components/activity-card"
import { Users, Clock, MapPin } from "lucide-react"
import { motion } from "framer-motion"
import allActivities from "@/data/activities.json"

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
  highlights: string[]
  featured?: boolean
  type?: string
}

const fallbackActivityImages = [
  "/Agafay/DSC_5016.jpg",
  "/Agafay/DSC_5070.jpg",
  "/Agafay/DSC_5115.jpg",
  "/Agafay/DSC_4782.jpg",
  "/Agafay/DSC_4720.jpg",
  "/Agafay/DSC_4804.jpg",
]

export default function ActivitiesPage() {
    const activitiesData: Activity[] = (allActivities as Array<Record<string, unknown> & { id: string; title: string; shortDescription: string; price: string; duration: string }>).map(
      (a, idx) => ({
        id: a.id,
        slug: (a.slug as string | undefined) ?? a.id,
        title: a.title,
        shortDescription: a.shortDescription,
        price: a.price,
        duration: a.duration,
        rating: (a.rating as string | undefined) ?? "",
        reviewCount: (a.reviewCount as string | undefined) ?? "",
        srcImage: (a.srcImage as string | undefined) ?? fallbackActivityImages[idx % fallbackActivityImages.length],
        heroImage: a.title,
        highlights: (a.highlights as string[] | undefined) ?? [],
        featured: (a.featured as boolean | undefined) ?? false,
        type: a.type as string | undefined,
      }),
    )

    const quadActivities = activitiesData.filter((activity) => activity.type === "Quad")
    const buggyActivities = activitiesData.filter((activity) => activity.type === "Buggy")

    return (
		<div className="min-h-screen">
			<Navigation />

			{/* Enhanced Hero Section */}
			<motion.section 
				className="relative py-32 bg-gradient-to-br from-primary/20 via-secondary/10 to-accent/15 overflow-hidden"
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				transition={{ duration: 1 }}
			>
				{/* Background Pattern */}
				<div className="absolute inset-0 opacity-10">
					<div className="absolute top-20 left-20 w-40 h-40 border border-primary/30 rounded-full animate-pulse"></div>
					<div className="absolute bottom-32 right-32 w-32 h-32 border border-secondary/30 rounded-full animate-pulse delay-1000"></div>
					<div className="absolute top-1/2 left-10 w-24 h-24 border border-accent/30 rounded-full animate-pulse delay-500"></div>
				</div>

				<div className="container mx-auto px-4 text-center relative z-10">
					<motion.div
						initial={{ opacity: 0, y: 30 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.3, duration: 0.8 }}
					>
						<div className="inline-flex items-center space-x-2 bg-primary/10 text-primary rounded-full px-6 py-2 mb-8">
							<div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
							<span className="text-sm font-medium uppercase tracking-wider">Tous les raids</span>
						</div>
					</motion.div>
					
					<motion.h1 
						className="text-4xl sm:text-5xl lg:text-7xl font-bold mb-6 bg-gradient-to-r from-foreground via-primary to-secondary bg-clip-text text-transparent"
						initial={{ opacity: 0, y: 30 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.5, duration: 0.8 }}
					>
						Raids quad et buggy au Maroc
					</motion.h1>
					
					<motion.p 
						className="text-lg sm:text-xl lg:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed"
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.7, duration: 0.8 }}
					>
						Raids quad et buggy au Maroc, de 1 à 5 jours, au départ de Marrakech : journée à Agafay,
						itinéraires dans l’Atlas, ou sud (Zagora, Chegaga) selon la formule. Comparez le véhicule et
						l’itinéraire, puis demandez un devis.
					</motion.p>

					<nav aria-label="Aller aux raids par véhicule" className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
						<a
							href="#raids-quad"
							className="inline-flex items-center justify-center rounded-full border border-primary/30 bg-background/80 px-6 py-3 text-sm font-medium text-foreground hover:border-primary hover:bg-primary/5 transition-colors"
						>
							Raids quad
						</a>
						<a
							href="#raids-buggy"
							className="inline-flex items-center justify-center rounded-full border border-primary/30 bg-background/80 px-6 py-3 text-sm font-medium text-foreground hover:border-primary hover:bg-primary/5 transition-colors"
						>
							Raids buggy
						</a>
					</nav>

					{/* Stats */}
					<motion.div 
						className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-8 mt-12 text-muted-foreground"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ delay: 1, duration: 0.8 }}
					>
						<div className="flex items-center space-x-2">
							<MapPin className="h-5 w-5 text-primary" />
							<span className="font-medium">Départ Marrakech</span>
						</div>
						<div className="hidden sm:block w-px h-4 bg-border"></div>
						<div className="flex items-center space-x-2">
							<Clock className="h-5 w-5 text-primary" />
							<span className="font-medium">1 à 5 jours</span>
						</div>
						<div className="hidden sm:block w-px h-4 bg-border"></div>
						<div className="flex items-center space-x-2">
							<Users className="h-5 w-5 text-primary" />
							<span className="font-medium">Quad ou buggy</span>
						</div>
					</motion.div>
				</div>
			</motion.section>

			<section className="py-20 bg-gradient-to-br from-background to-muted/10">
				<div className="container mx-auto px-4 space-y-20">
					<div id="raids-quad" className="scroll-mt-28">
						<motion.div 
							className="text-center mb-12"
							initial={{ opacity: 0, y: 20 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true }}
							transition={{ duration: 0.8 }}
						>
							<h2 className="text-3xl sm:text-4xl font-bold mb-4 text-foreground">
								Raids quad
							</h2>
							<p className="text-lg text-muted-foreground max-w-2xl mx-auto">
								Du raid quad d’une journée à Agafay aux circuits de plusieurs jours dans l’Atlas, jusqu’au sud (Zagora, Chegaga).
							</p>
						</motion.div>
						<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
							{quadActivities.map((activity, index) => (
								<motion.div
									key={activity.id}
									initial={{ opacity: 0, y: 30 }}
									whileInView={{ opacity: 1, y: 0 }}
									viewport={{ once: true }}
									transition={{ delay: index * 0.1, duration: 0.6 }}
								>
									<ActivityCard activity={activity} index={index} />
								</motion.div>
							))}
						</div>
					</div>

					<div id="raids-buggy" className="scroll-mt-28">
						<motion.div 
							className="text-center mb-12"
							initial={{ opacity: 0, y: 20 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true }}
							transition={{ duration: 0.8 }}
						>
							<h2 className="text-3xl sm:text-4xl font-bold mb-4 text-foreground">
								Raids buggy
							</h2>
							<p className="text-lg text-muted-foreground max-w-2xl mx-auto">
								Mêmes familles de circuits, en buggy : journée à Agafay, raid dans l’Atlas, extension vers Ounagha, ou 5 jours vers Zagora et Chegaga.
							</p>
						</motion.div>
						<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
							{buggyActivities.map((activity, index) => (
								<motion.div
									key={activity.id}
									initial={{ opacity: 0, y: 30 }}
									whileInView={{ opacity: 1, y: 0 }}
									viewport={{ once: true }}
									transition={{ delay: index * 0.1, duration: 0.6 }}
								>
									<ActivityCard activity={activity} index={index} />
								</motion.div>
							))}
						</div>
					</div>
				</div>
			</section>

				<StickyButtons />
			</div>
		)
	}
