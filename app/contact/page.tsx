import type { Metadata } from "next"
import { Mail, MapPin, MessageCircle } from "lucide-react"
import { Card } from "@/components/ui/card"
import { ContactForm } from "@/components/contact-form"
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data"
import { getWhatsAppUrl, SITE_CONFIG } from "@/lib/site-config"

export const metadata: Metadata = {
  title: "Contact Us | Organic Bazaar Pakistan",
  description:
    "Order directly on WhatsApp (+92 337 5867343) or reach Organic Bazaar support in Pakistan for Desi Ghee, raw honey, and delivery questions.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact Organic Bazaar Pakistan",
    description: "Direct WhatsApp support (+92 337 5867343) and customer inquiries.",
    type: "website",
    url: `${SITE_CONFIG.url}/contact`,
  },
}

export default function ContactPage() {
  const whatsappUrl = getWhatsAppUrl(
    `Assalam-o-Alaikum ${SITE_CONFIG.name}! I need help with a product or order.`,
  )

  return (
    <main className="bg-background">
      <section className="py-16 md:py-24 bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground text-balance">Get in Touch</h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Order directly or message us on WhatsApp at{" "}
              <span className="font-semibold text-foreground">{SITE_CONFIG.whatsappDisplay}</span> for fast help across Pakistan.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <Card className="p-6 border-border/50 text-center space-y-3">
              <div className="w-12 h-12 rounded-lg bg-[#16a34a]/10 flex items-center justify-center mx-auto">
                <MessageCircle className="w-6 h-6 text-[#16a34a]" />
              </div>
              <h3 className="text-lg font-bold text-foreground">WhatsApp Ordering &amp; Support</h3>
              <p className="text-sm text-muted-foreground font-semibold text-foreground">
                {SITE_CONFIG.whatsappDisplay}
              </p>
              <p className="text-xs text-muted-foreground">{SITE_CONFIG.supportHours}</p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#16a34a] hover:bg-[#15803d] text-white px-4 py-2 text-xs font-semibold transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Chat on WhatsApp
              </a>
            </Card>

            <Card className="p-6 border-border/50 text-center space-y-3">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto">
                <Mail className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground">Email Support</h3>
              <p className="text-sm text-muted-foreground">For wholesale &amp; general inquiries</p>
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="text-primary hover:underline text-sm font-medium block break-all"
              >
                {SITE_CONFIG.email}
              </a>
            </Card>

            <Card className="p-6 border-border/50 text-center space-y-3">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto">
                <MapPin className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground">Origin &amp; Dispatch</h3>
              <p className="text-sm text-muted-foreground">Fresh small-batch dispatch nationwide</p>
              <p className="text-sm font-medium text-foreground">{SITE_CONFIG.originLocation}</p>
            </Card>
          </div>

          <div className="max-w-2xl mx-auto">
            <ContactForm />
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            generateBreadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Contact", path: "/contact" },
            ]),
          ),
        }}
      />
    </main>
  )
}
