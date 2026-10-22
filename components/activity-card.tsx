import Link from "next/link"
import Image from "next/image"
import { Card } from "@/components/ui/card"
import { Clock } from "lucide-react"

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

interface ActivityCardProps {
  activity: Activity
  index?: number
}

export function ActivityCard({ activity }: ActivityCardProps) {
  return (
    <Link
      href={`/activities/${activity.slug}`}
      aria-label={`${activity.title} — voir les détails`}
      className="group block h-full"
    >
      <Card className="relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-background aspect-[4/5] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 hover:border-primary/30">
        <div className="absolute inset-0">
          <Image
            src={activity.srcImage}
            alt={`${activity.title} — Raid Atlas`}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            quality={75}
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/20" />
        </div>

        <div className="relative z-10 flex h-full flex-col p-4">
          <div className="mb-auto flex items-start justify-between gap-2">
            <span className="rounded-md bg-white px-3 py-1 text-sm font-bold text-primary shadow-sm">
              {activity.price}
            </span>
            {activity.duration ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-1 text-xs font-medium text-white backdrop-blur-sm">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {activity.duration}
              </span>
            ) : null}
          </div>

          <div className="mb-3 rounded-lg bg-white/95 p-3 backdrop-blur-sm">
            <h3 className="text-center text-sm font-semibold leading-snug transition-colors duration-300 group-hover:text-primary">
              {activity.title}
            </h3>
          </div>

          <div className="w-full rounded-md border-2 border-primary bg-white/95 py-2 px-4 text-center font-medium text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-white">
            Voir les détails
          </div>
        </div>
      </Card>
    </Link>
  )
}
