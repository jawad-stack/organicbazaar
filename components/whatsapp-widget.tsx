"use client"

import { MessageCircle } from "lucide-react"
import { getWhatsAppUrl, SITE_CONFIG } from "@/lib/site-config"

export function WhatsAppWidget() {
  const whatsappHref = getWhatsAppUrl(
    `Assalam-o-Alaikum ${SITE_CONFIG.name}! I would like to place an order or inquire about your products.`,
  )

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Order on WhatsApp (${SITE_CONFIG.whatsappDisplay})`}
        className="flex items-center gap-2 rounded-full bg-[#15803d] hover:bg-[#166534] px-4 py-3 text-sm font-semibold text-white shadow-lg hover:scale-105 transition-all border border-white/20"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">Order on WhatsApp</span>
      </a>
    </div>
  )
}
