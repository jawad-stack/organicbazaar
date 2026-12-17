import type { Metadata } from "next"
import { Mail, MapPin, MessageCircle, Clock } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ContactForm } from "@/components/contact-form"
import { getWhatsAppUrl, SITE_CONFIG } from "@/lib/site-config"

export const metadata: Metadata = {
  title: "Contact Us | Organic Bazaar Pakistan",
  description:
    "Reach Organic Bazaar customer support in Pakistan for Desi Ghee orders, delivery tracking, bulk requests, or purity questions.",
}

export default function ContactPage() {
  const whatsappUrl = getWhatsAppUrl("Assalam-o-Alaikum Organic Bazaar! I need help with an order.")

  return (
    <main className="bg-background">
      <section className="py-16 md:py-24 bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground text-balance">Get in Touch</h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Have questions about our Bilona Desi Ghee, raw honey, or Cash on Delivery orders across Pakistan? We are happy to help.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <Card className="p-6 border-border/50 text-center space-y-3">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto">
                <Mail className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground">Email Support</h3>
              <p className="text-sm text-muted-foreground">For orders, wholesale, &amp; product questions</p>
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="text-primary hover:underline text-sm font-medium block break-all"
              >
                {SITE_CONFIG.email}
              </a>
            </Card>

            <Card className="p-6 border-border/50 text-center space-y-3">
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mx-auto">
                {whatsappUrl ? (
                  <MessageCircle className="w-6 h-6 text-accent" />
                ) : (
                  <Clock className="w-6 h-6 text-accent" />
                )}
              </div>
              <h3 className="text-lg font-bold text-foreground">
                {whatsappUrl ? "WhatsApp Ordering & Support" : "Support Hours"}
              </h3>
              <p className="text-sm text-muted-foreground">{SITE_CONFIG.supportHours}</p>
              {whatsappUrl ? (
                <Button asChild size="sm" variant="outline">
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                    Chat on WhatsApp
                  </a>
                </Button>
              ) : (
                <p className="text-sm font-medium text-foreground">Replies within 24 business hours</p>
              )}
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
    </main>
  )
}
