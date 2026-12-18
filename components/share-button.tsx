"use client"

import { useState } from "react"
import { Check, Share2 } from "lucide-react"

interface ShareButtonProps {
  title: string
  url: string
}

// Opens the phone's share sheet where available, otherwise copies the link.
export function ShareButton({ title, url }: ShareButtonProps) {
  const [copied, setCopied] = useState(false)

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title, url })
      } catch {
        // The visitor closed the share sheet.
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt("Copiez le lien de l’article :", url)
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      aria-label={copied ? "Lien copié" : "Partager cet article"}
      className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
    >
      {copied ? <Check className="w-5 h-5" aria-hidden="true" /> : <Share2 className="w-5 h-5" aria-hidden="true" />}
    </button>
  )
}
