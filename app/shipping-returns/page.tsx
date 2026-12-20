import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Truck, RotateCcw, Shield, Clock } from "lucide-react"
import { SITE_CONFIG } from "@/lib/site-config"

export const metadata: Metadata = {
  title: "Shipping & Returns | Organic Bazaar Pakistan",
  description:
    "Shipping rates across Pakistan, WhatsApp order timelines, leak-proof packaging, and our 100% purity & replacement policy.",
  alternates: {
    canonical: "/shipping-returns",
  },
}

export default function ShippingReturnsPage() {
  return (
    <main className="bg-background">
      <section className="py-16 md:py-24 bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">Shipping &amp; Returns</h1>
          <p className="text-lg text-muted-foreground">
            Reliable nationwide delivery across Pakistan backed by our Purity &amp; Replacement Promise
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-6 flex items-center gap-3">
              <Truck className="w-8 h-8 text-primary" />
              Nationwide Delivery (Pakistan)
            </h2>
            <div className="space-y-4 text-muted-foreground">
              <p>We deliver across all major cities and towns in Pakistan using trusted courier partners.</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-6">
                <div className="p-4 border border-border/50 rounded-lg">
                  <p className="font-semibold text-foreground mb-1">Standard Nationwide</p>
                  <p className="text-sm">3-5 business days</p>
                  <p className="text-xs text-primary font-medium mt-1">Rs.150 (FREE over Rs.1,500)</p>
                </div>
                <div className="p-4 border border-border/50 rounded-lg">
                  <p className="font-semibold text-foreground mb-1">Express Courier</p>
                  <p className="text-sm">1-2 business days (Major Cities)</p>
                  <p className="text-xs font-medium mt-1">Rs.250</p>
                </div>
                <div className="p-4 border border-border/50 rounded-lg">
                  <p className="font-semibold text-foreground mb-1">Next-Day Priority</p>
                  <p className="text-sm">Lahore, Islamabad, Karachi</p>
                  <p className="text-xs font-medium mt-1">Rs.500</p>
                </div>
              </div>

              <p>
                Orders confirmed before 2:00 PM PKT (Monday through Saturday) are typically dispatched the same working day.
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-3xl font-bold text-foreground mb-6 flex items-center gap-3">
              <Shield className="w-8 h-8 text-primary" />
              Leak-Proof Packaging &amp; Purity Guarantee
            </h2>
            <p className="text-muted-foreground">
              Every jar of Desi Ghee and raw honey is tamper-sealed and bubble-protected so glass or food-grade containers arrive safely at your doorstep.
            </p>
          </div>

          <div>
            <h2 className="text-3xl font-bold text-foreground mb-6 flex items-center gap-3">
              <RotateCcw className="w-8 h-8 text-primary" />
              7-Day Return &amp; Replacement Policy
            </h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                Customer trust is everything to us. If a parcel arrives damaged, leaking, with a broken seal, or does not meet purity expectations, notify us within 7 days of delivery for a free replacement or refund.
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  Share your order details and a clear photo on WhatsApp ({SITE_CONFIG.whatsappDisplay}) or via{" "}
                  <a href={`mailto:${SITE_CONFIG.email}`} className="text-primary hover:underline">
                    {SITE_CONFIG.email}
                  </a>
                </li>
                <li>Damaged-in-transit items are replaced immediately at zero additional shipping charge</li>
                <li>Refunds for prepaid orders (Easypaisa / JazzCash / IBFT) are processed within 3-5 business days</li>
              </ul>
            </div>
          </div>

          <div className="p-8 bg-muted/30 rounded-xl border border-border/50">
            <h3 className="text-xl font-bold text-foreground mb-2 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Need Immediate Order Assistance?
            </h3>
              <p className="text-muted-foreground mb-4">
              WhatsApp: <strong className="text-foreground">{SITE_CONFIG.whatsappDisplay}</strong> &bull; {SITE_CONFIG.supportHours} &bull; Email: {SITE_CONFIG.email}
            </p>
            <Button asChild>
              <Link href="/contact">Contact Support</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  )
}
