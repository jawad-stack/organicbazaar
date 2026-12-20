import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Droplets, Leaf, PackageCheck } from "lucide-react"

export const metadata: Metadata = {
  title: "Purity & Ethical Sourcing | Organic Bazaar Pakistan",
  description:
    "Learn how Organic Bazaar sources grass-fed milk for Bilona Desi Ghee, raw honey, and chemical-free pantry staples sustainably in Pakistan.",
  alternates: {
    canonical: "/sustainability",
  },
}

export default function SustainabilityPage() {
  return (
    <main className="bg-background">
      <section className="py-16 md:py-24 bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">Purity &amp; Ethical Sourcing</h1>
          <p className="text-lg text-muted-foreground">
            Supporting small Pakistani village farms while keeping harmful additives out of your family&apos;s food
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-6 rounded-xl border border-border/50 bg-card space-y-3">
            <Leaf className="w-7 h-7 text-primary" />
            <h2 className="text-xl font-bold text-foreground">Direct Village Partnerships</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              By working directly with rural cattle keepers and seasonal beekeepers, farmers receive fair compensation and full batch traceability is maintained without middleman dilution.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-border/50 bg-card space-y-3">
            <Droplets className="w-7 h-7 text-primary" />
            <h2 className="text-xl font-bold text-foreground">Whole-Curd Bilona Churning</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We ferment whole grass-fed milk into dahi before slow-churning makkhan, preserving natural butyric acid, fat-soluble vitamins, and authentic aroma.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-border/50 bg-card space-y-3">
            <PackageCheck className="w-7 h-7 text-primary" />
            <h2 className="text-xl font-bold text-foreground">Recyclable &amp; Sealed Jars</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Products are packed in reusable food-grade jars with tamper-evident seals so batches stay fresh without chemical preservatives.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-border/50 bg-card space-y-3">
            <CheckCircle2 className="w-7 h-7 text-primary" />
            <h2 className="text-xl font-bold text-foreground">Zero Shortcuts Policy</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              No vegetable oils, no palm oil blends, no sugar-syrup honey stretching, and no artificial ghee essence — ever.
            </p>
          </div>
        </div>

        <div className="text-center mt-12">
          <Button asChild size="lg">
            <Link href="/products">Explore Pure Products</Link>
          </Button>
        </div>
      </section>
    </main>
  )
}
