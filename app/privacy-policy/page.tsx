import type { Metadata } from "next"
import { SITE_CONFIG } from "@/lib/site-config"

export const metadata: Metadata = {
  title: "Privacy Policy | Organic Bazaar Pakistan",
  description:
    "How Organic Bazaar collects, uses, and protects your order and contact information across Pakistan.",
  alternates: {
    canonical: "/privacy-policy",
  },
}

export default function PrivacyPolicyPage() {
  return (
    <main className="bg-background py-16 md:py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Privacy Policy</h1>
          <p className="text-muted-foreground">Last updated: 2026</p>
        </div>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground">1. Information We Collect</h2>
          <p className="text-muted-foreground leading-relaxed">
            When you place an order, subscribe to batch alerts, or contact {SITE_CONFIG.legalName}, we collect only the details needed to fulfill your order and assist you — such as your name, email address, phone/WhatsApp number, and delivery address in Pakistan.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground">2. How We Use Your Information</h2>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>Process, pack, and dispatch your orders via our courier partners across Pakistan</li>
            <li>Coordinate Cash on Delivery (COD), Easypaisa/JazzCash, or Bank Transfer verification</li>
            <li>Send order confirmation details, delivery updates, and requested customer support replies</li>
            <li>Improve website reliability and prevent fraudulent orders</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground">3. Data Sharing &amp; Protection</h2>
          <p className="text-muted-foreground leading-relaxed">
            We never sell or rent your personal contact details to third parties. Delivery details are shared solely with trusted courier partners to complete doorstep delivery.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground">4. Your Rights &amp; Contact</h2>
          <p className="text-muted-foreground leading-relaxed">
            To request updates or deletion of your customer or subscriber records, email us at{" "}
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
