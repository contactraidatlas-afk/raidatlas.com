import Image from "next/image"

/** First paint LCP: one verified Cloudinary photo already used on the homepage gallery. */
export const HERO_IMAGE = {
  src: "https://res.cloudinary.com/dyhu6lnqr/image/upload/v1772552536/1_pawkve.jpg",
  alt: "Groupe en raid quad sur une piste du désert d’Agafay, près de Marrakech",
} as const

export function HeroMedia() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="hero-kenburns absolute inset-0">
        <Image
          src={HERO_IMAGE.src}
          alt={HERO_IMAGE.alt}
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover"
        />
      </div>
    </div>
  )
}
