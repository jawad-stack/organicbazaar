import type { Metadata } from "next"
import { SITE_CONFIG } from "@/lib/site-config"

export const metadata: Metadata = {
  title: "Cookie Policy | Organic Bazaar Pakistan",
  description: "How Organic Bazaar uses essential browser storage, session cookies, and performance analytics.",
  alternates: {
    canonical: "/cookies",
  },
}

export default function CookiesPage() {
  return (
    <main className="bg-background py-16 md:py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Cookie &amp; Storage Policy</h1>
          <p className="text-muted-foreground">Last updated: 2026</p>
        </div>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground">1. Essential Cart &amp; Session Storage</h2>
          <p className="text-muted-foreground leading-relaxed">
            Organic Bazaar uses local browser storage solely to preserve your shopping cart items across page reloads and essential cookies to maintain secure admin authentication where applicable.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground">2. Analytics &amp; Performance</h2>
          <p className="text-muted-foreground leading-relaxed">
            We use privacy-conscious web analytics (Vercel Analytics, Speed Insights, and Google Ads conversion measurement) to monitor page performance and confirm checkout completions without storing payment card credentials.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground">3. Contact</h2>
          <p className="text-muted-foreground leading-relaxed">
            For questions about cookies or data storage, write to{" "}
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
