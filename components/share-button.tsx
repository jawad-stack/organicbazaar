"use client"

import { useState } from "react"
import { Share2, Check } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ShareButtonProps {
  title: string
  text?: string
}

export function ShareButton({ title, text }: ShareButtonProps) {
  const [copied, setCopied] = useState(false)

  const handleShare = async () => {
    if (typeof window === "undefined") return
    const url = window.location.href

    try {
      if (navigator.share) {
        await navigator.share({ title, text: text || title, url })
        return
      }
    } catch {
      // User cancelled native share or fallback to clipboard
    }

    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <Button size="sm" variant="outline" className="gap-2 bg-transparent" onClick={handleShare} type="button">
      {copied ? <Check className="w-4 h-4 text-primary" /> : <Share2 className="w-4 h-4" />}
      {copied ? "Link Copied" : "Share"}
    </Button>
  )
}
