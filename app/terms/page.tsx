import type { Metadata } from "next"
import { SITE_CONFIG } from "@/lib/site-config"

export const metadata: Metadata = {
  title: "Terms of Service | Organic Bazaar Pakistan",
  description:
    "Terms of service governing WhatsApp orders, shipping, and returns at Organic Bazaar Pakistan.",
  alternates: {
    canonical: "/terms",
  },
}

export default function TermsPage() {
  return (
    <main className="bg-background py-16 md:py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Terms of Service</h1>
          <p className="text-muted-foreground">Last updated: 2026</p>
        </div>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground">1. Acceptance of Terms</h2>
          <p className="text-muted-foreground leading-relaxed">
            By browsing or placing an order on Organic Bazaar ({SITE_CONFIG.url}), you agree to the terms described on this page along with our Shipping &amp; Returns and Privacy policies.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground">2. Pricing, Payments &amp; Orders</h2>
          <p className="text-muted-foreground leading-relaxed">
            All product prices are displayed in Pakistani Rupees (PKR / Rs.). Orders are placed and confirmed directly via our official WhatsApp ({SITE_CONFIG.whatsappDisplay}), subject to fresh batch availability.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground">3. Delivery &amp; Parcel Inspection</h2>
          <p className="text-muted-foreground leading-relaxed">
            Standard nationwide delivery typically takes 3-5 business days and is free on orders over Rs.1,500. Please inspect the tamper-evident seal upon delivery and report transit damage within 7 days so we can arrange a free replacement.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground">4. Governing Law</h2>
          <p className="text-muted-foreground leading-relaxed">
            These terms are governed by the applicable laws of the Islamic Republic of Pakistan.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground">5. Contact</h2>
          <p className="text-muted-foreground leading-relaxed">
            Questions regarding these Terms may be sent to{" "}
            <a href={`mailto:${SITE_CONFIG.email}`} className="text-primary hover:underline font-medium">
              {SITE_CONFIG.email}
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  )
}
