"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { X, ChevronLeft, ChevronRight } from "lucide-react"
import { Dialog, DialogContent } from "@/components/ui/dialog"

const homeGalleryImages = [
  {
    title: "Raid Quad 1 Jour - Aventure Désertique",
    srcImage: "https://res.cloudinary.com/dyhu6lnqr/image/upload/v1772552536/1_pawkve.jpg",
  },
  {
    title: "Raid Quad 2 Jours - Plateau du Kik",
    srcImage: "https://res.cloudinary.com/dyhu6lnqr/image/upload/v1772552552/2_lcnnvt.jpg",
  },
  {
    title: "Raid Quad 3 Jours - Vallée de N'fis",
    srcImage: "https://res.cloudinary.com/dyhu6lnqr/image/upload/v1772552571/2_crcylr.jpg",
  },
  {
    title: "Raid Buggy 1 Jour - Agafay Désert",
    srcImage: "https://res.cloudinary.com/dyhu6lnqr/image/upload/v1772552607/1_v8o6jo.jpg",
  },
  {
    title: "Raid Buggy 2 Jours - Montagnes Atlas",
    srcImage: "https://res.cloudinary.com/dyhu6lnqr/image/upload/v1772552644/1_qrs1gt.jpg",
  },
  {
    title: "Raid Buggy 3 Jours - Expérience Complète",
    srcImage: "https://res.cloudinary.com/dyhu6lnqr/image/upload/v1772552659/1_iw9pxv.jpg",
  },
  {
    title: "Raid Quad 4 Jours - Immersion Totale",
    srcImage: "https://res.cloudinary.com/dyhu6lnqr/image/upload/v1772552588/2_ak23iq.jpg",
  },
  {
    title: "Raid Buggy 5 Jours - Grand Adventure",
    srcImage: "https://res.cloudinary.com/dyhu6lnqr/image/upload/v1792686797/72bc3fcf-f30e-46cb-ae38-8a3739f84c2b_x3zdmo.jpg",
  },
]

export function HomeGallery() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  useEffect(() => {
    if (lightboxIndex === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null)
      if (e.key === "ArrowLeft") {
        setLightboxIndex((i) =>
          i === null ? i : (i + homeGalleryImages.length - 1) % homeGalleryImages.length,
        )
      }
      if (e.key === "ArrowRight") {
        setLightboxIndex((i) => (i === null ? i : (i + 1) % homeGalleryImages.length))
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [lightboxIndex])

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {homeGalleryImages.map((img, index) => (
          <button
            key={img.srcImage}
            type="button"
            aria-label={`Open ${img.title || `image ${index + 1}`} in gallery`}
            onClick={() => setLightboxIndex(index)}
            className="group relative overflow-hidden rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-all duration-300 hover:-translate-y-1"
          >
            <div className="relative aspect-video">
              <Image
                src={img.srcImage}
                alt={img.title || `Raid Atlas Adventure ${index + 1}`}
                fill
                className="object-cover transition-all duration-500 group-hover:scale-110"
                loading="lazy"
                sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                quality={75}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              {img.title ? (
                <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <p className="text-white text-sm font-medium truncate">{img.title}</p>
                </div>
              ) : null}
            </div>
          </button>
        ))}
      </div>

      <Dialog
        open={lightboxIndex !== null}
        onOpenChange={(open) => {
          if (!open) setLightboxIndex(null)
        }}
      >
        <DialogContent
          fullScreen
          showCloseButton={false}
          className="bg-gradient-to-br from-black/90 via-black/95 to-black/90 border-none shadow-none rounded-none p-0 backdrop-blur-sm"
        >
          <div className="relative w-full h-full grid place-items-center">
            <button
              type="button"
              aria-label="Close gallery"
              onClick={() => setLightboxIndex(null)}
              className="absolute z-50 top-4 right-4 md:top-6 md:right-6 inline-flex items-center justify-center rounded-full border border-white/20 bg-black/40 backdrop-blur-md text-white hover:bg-black/60 hover:border-white/40 transition-all duration-300 p-3 md:p-4 group"
            >
              <X className="h-5 w-5 md:h-6 md:w-6 group-hover:rotate-90 transition-transform duration-300" />
            </button>
            {lightboxIndex !== null ? (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() =>
                    setLightboxIndex(
                      (i) =>
                        i === null ? i : (i + homeGalleryImages.length - 1) % homeGalleryImages.length,
                    )
                  }
                  className="absolute z-50 left-4 md:left-6 top-1/2 -translate-y-1/2 inline-flex items-center justify-center rounded-full border border-white/20 bg-black/40 backdrop-blur-md text-white hover:bg-black/60 hover:border-white/40 transition-all duration-300 p-3 md:p-4"
                >
                  <ChevronLeft className="h-6 w-6 md:h-7 md:w-7" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() =>
                    setLightboxIndex((i) => (i === null ? i : (i + 1) % homeGalleryImages.length))
                  }
                  className="absolute z-50 right-4 md:right-6 top-1/2 -translate-y-1/2 inline-flex items-center justify-center rounded-full border border-white/20 bg-black/40 backdrop-blur-md text-white hover:bg-black/60 hover:border-white/40 transition-all duration-300 p-3 md:p-4"
                >
                  <ChevronRight className="h-6 w-6 md:h-7 md:w-7" />
                </button>
                <div className="absolute z-50 bottom-4 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-full text-sm font-medium border border-white/20">
                  {lightboxIndex + 1} / {homeGalleryImages.length}
                </div>
              </>
            ) : null}
            <div className="relative w-[90vw] h-[85vh] max-w-6xl" onClick={(e) => e.stopPropagation()}>
              {lightboxIndex !== null ? (
                <Image
                  src={homeGalleryImages[lightboxIndex]?.srcImage}
                  alt={homeGalleryImages[lightboxIndex]?.title || "Raid Atlas Adventure Gallery"}
                  fill
                  className="object-contain rounded-lg shadow-2xl"
                  sizes="90vw"
                />
              ) : null}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
