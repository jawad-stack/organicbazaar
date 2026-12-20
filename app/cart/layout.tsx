import type React from "react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Your Order Cart | Organic Bazaar Pakistan",
  description: "Review your selected Organic Bazaar items and send your order directly via WhatsApp.",
  robots: {
    index: false,
    follow: false,
  },
}

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children
}
