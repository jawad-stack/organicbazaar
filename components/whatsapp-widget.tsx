"use client"

import Link from "next/link"
import { MessageCircle } from "lucide-react"
import { getWhatsAppUrl } from "@/lib/site-config"

export function WhatsAppWidget() {
  const whatsappHref = getWhatsAppUrl("Assalam-o-Alaikum Organic Bazaar! I would like to inquire about your pure organic products.")

  const href = whatsappHref || "/contact?topic=order-help"
  const isExternal = Boolean(whatsappHref)

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <Link
        href={href}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        aria-label={isExternal ? "Chat with Organic Bazaar on WhatsApp" : "Need Help? Contact Organic Bazaar"}
        className="flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-lg hover:bg-primary/90 hover:scale-105 transition-all border border-primary-foreground/15"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">{isExternal ? "Order on WhatsApp" : "Order Help"}</span>
      </Link>
    </div>
  )
}
