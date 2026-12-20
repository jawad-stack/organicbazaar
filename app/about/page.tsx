import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Leaf, Heart, Award, Truck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data"
import { SITE_CONFIG } from "@/lib/site-config"

export const metadata: Metadata = {
  title: "About Us | Organic Bazaar Pakistan",
  description:
    "Discover Organic Bazaar's commitment to pure Bilona Desi Ghee, raw honey, and chemical-free village kitchen staples delivered across Pakistan.",
  keywords: ["about organic bazaar", "bilona desi ghee pakistan", "pure organic food pakistan"],
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Organic Bazaar Pakistan",
    description: "Traditional Pakistani Bilona Desi Ghee, raw honey, and chemical-free kitchen essentials.",
    type: "website",
    url: `${SITE_CONFIG.url}/about`,
  },
}

export default function AboutPage() {
  return (
    <main className="bg-background">
      <section className="py-16 md:py-24 bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground text-balance">
              Bringing Khalis Village Goodness Home
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Organic Bazaar connects Pakistani households directly with traditional Bilona Desi Ghee makers, wild honey harvesters, and honest village farms.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground">Our Story</h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Finding genuinely pure Desi Ghee, raw honey, and everyday staples in city markets has become harder every year. Blended oils, synthetic aromas, and mass-processed dairy leave families guessing what is truly inside the jar.
          </p>
          <p className="text-lg text-muted-foreground leading-relaxed">
            We founded Organic Bazaar with a straightforward promise: craft small batches the traditional way — fermenting whole grass-fed milk into dahi, churning butter with the Bilona method, and slow-simmering until natural danedar richness develops — then seal every jar securely for doorstep delivery across Pakistan.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground text-center mb-12">Our Core Values</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="p-6 rounded-lg bg-background border border-border/50 space-y-3">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Leaf className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground">100% Pure Ingredients</h3>
              <p className="text-muted-foreground text-sm">
                Zero palm oil, zero vanaspati, zero artificial fragrances, and zero chemical preservatives.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-background border border-border/50 space-y-3">
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                <Heart className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-xl font-bold text-foreground">Ethical Farm Partnerships</h3>
              <p className="text-muted-foreground text-sm">
                Direct sourcing from trusted dairy farmers and small producers across Punjab and northern valleys.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-background border border-border/50 space-y-3">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Award className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground">Fresh Small Batches</h3>
              <p className="text-muted-foreground text-sm">
                Never kept on dusty retail shelves for months; prepared in controlled small batches for rich taste.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-background border border-border/50 space-y-3">
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                <Truck className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-xl font-bold text-foreground">Nationwide Delivery</h3>
              <p className="text-muted-foreground text-sm">
                Leak-proof sealed shipping across Lahore, Islamabad, Karachi, and towns across Pakistan.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Bring Purity Back to Your Kitchen</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Order your first jar of Bilona Desi Ghee or raw organic pantry essentials with Cash on Delivery.
          </p>
          <Button asChild size="lg" className="bg-gradient-to-r from-primary to-primary/90">
            <Link href="/products" className="gap-2">
              Shop Products
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            generateBreadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "About Us", path: "/about" },
            ]),
          ),
        }}
      />
    </main>
  )
}
