import type { Metadata } from "next"
import Link from "next/link"
import { CheckoutForm } from "@/components/checkout-form"
import { SITE_CONFIG } from "@/lib/site-config"

export const metadata: Metadata = {
  title: "WhatsApp Order Checkout | Organic Bazaar Pakistan",
  description: "Send your complete Organic Bazaar order directly via WhatsApp.",
  robots: {
    index: false,
    follow: false,
  },
}

export default function CheckoutPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        <nav className="mb-8 text-sm">
          <Link href="/" className="text-primary hover:underline">
            Home
          </Link>
          <span className="mx-2 text-muted-foreground">/</span>
          <Link href="/cart" className="text-primary hover:underline">
            Cart
          </Link>
          <span className="mx-2 text-muted-foreground">/</span>
          <span className="text-foreground">Order on WhatsApp</span>
        </nav>

        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-8">Complete Order on WhatsApp</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <CheckoutForm />
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-20 bg-muted/50 p-6 rounded-xl border border-border/60 space-y-3">
              <h3 className="font-semibold text-lg">Fast WhatsApp Ordering</h3>
              <p className="text-sm text-muted-foreground">
                No complicated checkout or card required. Clicking Order opens WhatsApp directly to{" "}
                <strong className="text-foreground">{SITE_CONFIG.whatsappDisplay}</strong> with your complete product details pre-filled.
              </p>
              <p className="text-sm text-muted-foreground">
                &#10003; Instant human confirmation on WhatsApp
              </p>
              <p className="text-sm text-muted-foreground">
                &#10003; Free Standard Delivery over Rs.1,500
              </p>
              <p className="text-sm text-muted-foreground">
                &#10003; Tamper-sealed leak-proof jars nationwide
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
