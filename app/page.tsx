import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { connectDB } from "@/lib/db/connection"
import { Collection } from "@/lib/db/models/collection"
import { Product } from "@/lib/db/models/product"
import { BlogPost } from "@/lib/db/models/blog"
import { ProductCard } from "@/components/product-card"
import { HeroCarousel, type HeroSlide } from "@/components/hero-carousel"
import { NewsletterSignup } from "@/components/newsletter-signup"
import { Button } from "@/components/ui/button"
import { cleanDisplayTitle } from "@/lib/format"
import { getProductRatingSummaries } from "@/lib/reviews"
import { generateFAQSchema } from "@/lib/seo/structured-data"
import { getWhatsAppUrl, SITE_CONFIG } from "@/lib/site-config"
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Leaf,
  MapPin,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  Truck,
} from "lucide-react"

export const revalidate = 120

export const metadata: Metadata = {
  title: "Organic Bazaar - Pure Pakistani Bilona Desi Ghee & Organic Pantry",
  description:
    "Order 100% pure small-batch Bilona Cow & Buffalo Desi Ghee, raw organic honey, desi eggs, and homemade pantry staples across Pakistan directly via WhatsApp.",
  keywords: [
    "pure desi ghee pakistan",
    "bilona desi ghee lahore",
    "organic bazaar",
    "cow desi ghee online pakistan",
    "buffalo desi ghee online",
    "raw honey pakistan",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Organic Bazaar - Pure Pakistani Bilona Desi Ghee & Organic Pantry",
    description:
      "Small-batch Bilona Desi Ghee, raw honey, and natural kitchen staples delivered nationwide across Pakistan via WhatsApp.",
    type: "website",
    siteName: "Organic Bazaar",
    url: SITE_CONFIG.url,
  },
  robots: {
    index: true,
    follow: true,
  },
}

const BILONA_STEPS = [
  {
    step: "01",
    title: "Grass-Fed Village Dairy",
    description:
      "Fresh, hormone-free milk collected directly from ethically raised local Pakistani cows and buffaloes.",
    icon: Leaf,
  },
  {
    step: "02",
    title: "Whole-Curd Fermentation",
    description:
      "Milk is slowly simmered and set overnight with natural culture to create rich whole dahi — never commercial cream.",
    icon: CheckCircle2,
  },
  {
    step: "03",
    title: "Traditional Bilona Churning",
    description:
      "Hand-churned in earthen vessels so smooth makkhan separates gently while preserving healthy vitamins and aroma.",
    icon: Flame,
  },
  {
    step: "04",
    title: "Sealed & Leak-Proof Delivery",
    description:
      "Slow-clarified in small batches and double-sealed in tamper-evident packaging for safe courier delivery anywhere in Pakistan.",
    icon: PackageCheck,
  },
]

const HOME_FAQS = [
  {
    q: "What makes Bilona Desi Ghee better than commercial cream ghee or banaspati?",
    a: "Bilona Desi Ghee is made by culturing whole grass-fed milk into dahi and churning makkhan before slow-clarifying, preserving fat-soluble vitamins A, D, E, K, natural danedar texture, and zero trans-fats compared to hydrogenated banaspati.",
  },
  {
    q: "How do I order pure Desi Ghee or Honey from Organic Bazaar?",
    a: "Click Order on WhatsApp on any product or cart summary to send a complete itemized message directly to +92 337 5867343 — no complex forms required.",
  },
  {
    q: "Which cities in Pakistan do you deliver to and what are the charges?",
    a: "We deliver nationwide across Lahore, Islamabad, Rawalpindi, Karachi, Faisalabad, Multan, Peshawar, Sialkot, and surrounding cities. Standard delivery is Rs.150 and FREE over Rs.1,500.",
  },
]

const DELIVERY_CITIES = [
  { city: "Lahore & Central Punjab", eta: "Same / Next-Day & 1-2 Days" },
  { city: "Islamabad & Rawalpindi", eta: "1-2 Business Days (Express)" },
  { city: "Karachi & Hyderabad", eta: "1-3 Business Days Nationwide" },
  { city: "Faisalabad, Multan, Peshawar & All Pakistan", eta: "3-5 Business Days Standard" },
]

export default async function HomePage() {
  const whatsappOrderUrl = getWhatsAppUrl(
    `Assalam-o-Alaikum ${SITE_CONFIG.name}! I would like to inquire and place an order.`,
  )

  try {
    await connectDB()

    const [collections, allActiveProducts, latestPosts] = await Promise.all([
      Collection.find({}, "name slug description image").lean(),
      Product.find({ status: "active" }, "name slug images variants").lean(),
      BlogPost.find({ status: "published" }, "title slug excerpt category image publishedAt")
        .sort({ publishedAt: -1 })
        .limit(3)
        .lean(),
    ])

    const featuredProducts = allActiveProducts.slice(0, 6)
    const productIds = featuredProducts.map((p: any) => String(p._id))
    const ratingMap = await getProductRatingSummaries(productIds)

    const serialCollections = collections.map((c: any) => ({ ...c, _id: String(c._id) }))
    const serialFeatured = featuredProducts.map((p: any) => {
      const id = String(p._id)
      const rating = ratingMap[id] || { averageRating: 0, reviewCount: 0 }
      return {
        ...p,
        _id: id,
        variants: p.variants?.map((v: any) => ({ ...v, _id: String(v._id) })) || [],
        averageRating: rating.averageRating,
        reviewCount: rating.reviewCount,
      }
    })
    const serialPosts = latestPosts.map((post: any) => ({
      ...post,
      _id: String(post._id),
    }))

    const findCatalogMatch = (slugPrefix: string, fallback: { name: string; pack: string; price: number; slug: string }) => {
      const match = (allActiveProducts as any[]).find(
        (p) => typeof p.slug === "string" && (p.slug === slugPrefix || p.slug.startsWith(slugPrefix)),
      )
      if (!match) return { ...fallback, sku: undefined }
      const defaultVariant =
        match.variants?.find((v: any) => (v.stock ?? 0) > 0) || match.variants?.[0]
      return {
        name: cleanDisplayTitle(match.name) || fallback.name,
        pack: defaultVariant?.name || fallback.pack,
        price: Number(defaultVariant?.price || fallback.price),
        slug: match.slug,
        sku: defaultVariant?.sku,
      }
    }

    const gheeProduct = findCatalogMatch("organic-desi-ghee", {
      name: "Pure Desi Buffalo Cow Ghee",
      pack: "500g",
      price: 1500,
      slug: "organic-desi-ghee",
    })
    const honeyProduct = findCatalogMatch("organic-honey", {
      name: "Pure Raw Organic Honey",
      pack: "500g",
      price: 1600,
      slug: "organic-honey",
    })
    const eggsProduct = findCatalogMatch("desi-eggs", {
      name: "Farm-Fresh Organic Desi Eggs",
      pack: "12 Eggs",
      price: 750,
      slug: "desi-eggs-desi-andy-organic",
    })
    const pinniProduct = findCatalogMatch("organic-desi-pinni", {
      name: "Desi Ghee Dry-Fruit Pinni",
      pack: "500g",
      price: 1850,
      slug: "organic-desi-pinni-with-pure-desi-ghee--handmade-energy-laddoos-with-dry-fruits--makhana",
    })

    const heroSlides: HeroSlide[] = [
      {
        id: "bilona-ghee",
        badge: "100% Pure Bilona Craft • Grass-Fed Dairy",
        title: "Pure Danedar",
        highlight: "Bilona Desi Ghee",
        subtitle:
          "Whole grass-fed milk cultured into dahi, hand-churned into butter, and slow-simmered in small batches — zero palm oil or artificial essence.",
        image: "/hero/bilona-ghee.jpg",
        imageAlt: "Golden danedar Bilona Cow Desi Ghee in a glass jar with wooden bilona churner",
        ctaHref: `/products/${encodeURIComponent(gheeProduct.slug)}`,
        ctaLabel: "Explore Desi Ghee",
        featuredProduct: {
          ...gheeProduct,
          note: "Rich danedar texture & traditional aroma, double-sealed for leak-proof Pakistan delivery.",
        },
      },
      {
        id: "raw-honey",
        badge: "Unheated & Unfiltered • Wild Harvest",
        title: "Pure Golden",
        highlight: "Raw Organic Honey",
        subtitle:
          "Sourced directly from seasonal flower valleys with intact natural enzymes, pollen, and rich taste — never boiled or sugar-stretched.",
        image: "/hero/raw-honey.jpg",
        imageAlt: "Pure raw golden honey dripping from a wooden dipper beside honeycomb and wildflowers",
        ctaHref: `/products/${encodeURIComponent(honeyProduct.slug)}`,
        ctaLabel: "Explore Raw Honey",
        featuredProduct: {
          ...honeyProduct,
          note: "100% raw harvest packed fresh in food-grade jars for daily immunity & wellness.",
        },
      },
      {
        id: "desi-pantry",
        badge: "Farm-Fresh Eggs, Chakki Atta & Achaar",
        title: "Wholesome",
        highlight: "Village Pantry Staples",
        subtitle:
          "Free-range Desi Eggs, stone-ground wheat & corn atta, high-curcumin turmeric, and homemade olive achaar for cleaner everyday Pakistani cooking.",
        image: "/hero/desi-pantry.jpg",
        imageAlt: "Free-range desi eggs, stone-ground chakki flour, golden turmeric, and homemade olive achaar",
        ctaHref: "/products",
        ctaLabel: "Browse Full Pantry",
        featuredProduct: {
          ...eggsProduct,
          note: "Collected fresh from pasture-raised hens and chemical-free small village mills.",
        },
      },
      {
        id: "desi-pinni",
        badge: "Handmade Small Batches • Desi Ghee Roasted",
        title: "Artisan Dry-Fruit",
        highlight: "Desi Ghee Pinni",
        subtitle:
          "Prepared with our own Bilona Desi Ghee, roasted almonds, pistachios, and crisp makhana — nourishing winter & family strength in every bite.",
        image: "/hero/desi-pinni.jpg",
        imageAlt: "Handmade Pakistani Desi Ghee Pinni laddoos with pistachios and makhana beside desi ghee jars",
        ctaHref: `/products/${encodeURIComponent(pinniProduct.slug)}`,
        ctaLabel: "Shop Desi Pinni",
        featuredProduct: {
          ...pinniProduct,
          note: "Freshly hand-rolled in pure Desi Ghee with premium dry fruits & zero refined oil.",
        },
      },
    ]

    return (
      <main className="bg-background">
        {/* Announcement Bar */}
        <section className="bg-primary text-primary-foreground py-2.5 sticky top-16 z-40 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center gap-3 text-center flex-wrap text-xs sm:text-sm font-medium">
            <MessageCircle className="w-4 h-4 flex-shrink-0" />
            <span>
              Order Directly on WhatsApp:{" "}
              <a href={whatsappOrderUrl} target="_blank" rel="noopener noreferrer" className="underline font-bold">
                {SITE_CONFIG.whatsappDisplay}
              </a>{" "}
              &bull; FREE Standard Delivery across Pakistan over Rs.1,500
            </span>
          </div>
        </section>

        {/* Advanced Multi-Screen Hero Showcase Carousel */}
        <HeroCarousel slides={heroSlides} />

        {/* Value Proposition Strip */}
        <section className="py-10 md:py-12 bg-muted/25 border-y border-border/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-base text-foreground mb-1">100% Unadulterated Purity</h3>
                  <p className="text-sm text-muted-foreground">
                    Pure danedar aroma crafted without vanaspati, artificial colors, or synthetic flavors.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-[#16a34a]/10 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-[#16a34a]" />
                </div>
                <div>
                  <h3 className="font-semibold text-base text-foreground mb-1">Instant WhatsApp Ordering</h3>
                  <p className="text-sm text-muted-foreground">
                    No complex checkout forms — click Order to message {SITE_CONFIG.whatsappDisplay} with full details.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Truck className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-base text-foreground mb-1">Free Delivery Over Rs.1,500</h3>
                  <p className="text-sm text-muted-foreground">
                    Tamper-sealed, cushioned courier delivery across Lahore, Islamabad, Karachi &amp; all Pakistan.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Collections Section */}
        <section id="collections" className="py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
                <span className="text-xs font-semibold text-primary">Categories</span>
              </div>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground text-balance">
                Explore Our Collections
              </h2>
              <p className="text-base text-muted-foreground max-w-2xl mx-auto">
                Traditional Pakistani dairy, raw honey, and natural kitchen staples sourced directly from village farms
              </p>
            </div>

            {collections.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {serialCollections.map((collection: any, i: number) => (
                  <Link key={collection._id} href={`/collections/${collection.slug}`}>
                    <div className="group cursor-pointer overflow-hidden rounded-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-lg border border-border/40">
                      <div className="relative aspect-video bg-muted overflow-hidden">
                        <Image
                          src={
                            collection.image ||
                            (i === 0 ? "/organic-essentials.png" : i === 1 ? "/seasonal-picks.png" : "/best-sellers.png")
                          }
                          alt={collection.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/25 to-transparent group-hover:from-black/70 transition-colors duration-300 flex items-end justify-start p-5">
                          <div>
                            <h3 className="text-lg font-bold text-white text-balance">{collection.name}</h3>
                            <p className="text-white/80 text-xs mt-1 line-clamp-2">{collection.description}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No collections available yet.</p>
            )}
          </div>
        </section>

        {/* Featured Products Section */}
        <section className="py-16 md:py-20 bg-muted/15">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/15 border border-accent/30">
                <span className="text-xs font-semibold text-[#9a3412]">Fresh Batches</span>
              </div>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground text-balance">
                Kitchen Favorites
              </h2>
              <p className="text-base text-muted-foreground max-w-2xl mx-auto">
                Click Order on WhatsApp to send complete product details directly to {SITE_CONFIG.whatsappDisplay}
              </p>
            </div>

            {serialFeatured.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {serialFeatured.map((product: any) => (
                    <ProductCard
                      key={product._id}
                      id={product._id}
                      name={product.name}
                      slug={product.slug}
                      images={product.images}
                      variants={product.variants}
                      averageRating={product.averageRating}
                      reviewCount={product.reviewCount}
                    />
                  ))}
                </div>

                <div className="text-center mt-12">
                  <Button
                    asChild
                    size="lg"
                    className="bg-gradient-to-r from-primary to-primary/90 hover:shadow-lg transition-all duration-300"
                  >
                    <Link href="/products" className="group">
                      View All Products
                      <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                </div>
              </>
            ) : (
              <p className="text-center text-muted-foreground py-8">No products available yet.</p>
            )}
          </div>
        </section>

        {/* Traditional Bilona Craft Section */}
        <section id="bilona-craft" className="py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
                <span className="text-xs font-semibold text-primary">Our Process</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground text-balance">
                Why Families Trust Our Bilona Craft
              </h2>
              <p className="text-base text-muted-foreground max-w-2xl mx-auto">
                Real Desi Ghee starts with whole milk cultured into dahi — never industrial malai or shortcuts
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {BILONA_STEPS.map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.step}
                    className="rounded-xl border border-border/60 bg-card p-6 space-y-3 hover:border-primary/40 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                      <span className="text-xs font-bold tracking-wider text-muted-foreground">STEP {item.step}</span>
                    </div>
                    <h3 className="font-bold text-lg text-foreground">{item.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* GEO Comparison Table & Nationwide Delivery Coverage */}
        <section className="py-16 md:py-20 bg-muted/20 border-y border-border/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-8 space-y-2">
                <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                  Organic Bazaar Bilona Ghee vs. Commercial &amp; Banaspati Ghee
                </h2>
                <p className="text-sm text-muted-foreground">
                  How traditional whole-curd Bilona ghee compares with factory cream ghee and hydrogenated vegetable oil
                </p>
              </div>
              <div className="overflow-x-auto rounded-xl border border-border/60 bg-card shadow-xs">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted/60 text-foreground border-b border-border/60">
                    <tr>
                      <th className="p-4 font-semibold">Quality Factor</th>
                      <th className="p-4 font-semibold text-primary">Organic Bazaar Bilona</th>
                      <th className="p-4 font-semibold text-muted-foreground">Commercial / Banaspati</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    <tr>
                      <td className="p-4 font-medium">Raw Material</td>
                      <td className="p-4 text-foreground">Whole grass-fed cow &amp; buffalo milk cultured into dahi</td>
                      <td className="p-4 text-muted-foreground">Industrial separated cream or palm/vegetable oils</td>
                    </tr>
                    <tr>
                      <td className="p-4 font-medium">Texture &amp; Aroma</td>
                      <td className="p-4 text-foreground">Natural golden/ivory danedar grains &amp; mild nutty aroma</td>
                      <td className="p-4 text-muted-foreground">Smooth paste with artificial ghee essence</td>
                    </tr>
                    <tr>
                      <td className="p-4 font-medium">Additives &amp; Trans Fats</td>
                      <td className="p-4 text-foreground">0% palm oil, 0% preservatives, 0% artificial color</td>
                      <td className="p-4 text-muted-foreground">Often blended or hydrogenated with trans fats</td>
                    </tr>
                    <tr>
                      <td className="p-4 font-medium">Smoke Point &amp; Digestion</td>
                      <td className="p-4 text-foreground">High smoke point (~250&deg;C), rich in natural butyric acid</td>
                      <td className="p-4 text-muted-foreground">Heavy digestion &amp; processed lipid profile</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              <div className="rounded-xl border border-border/60 bg-card p-6 space-y-4">
                <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                  <MapPin className="w-4 h-4" />
                  Nationwide Delivery Across Pakistan
                </div>
                <h2 className="text-2xl font-bold text-foreground">Direct Dispatch from Lahore to Your City</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Every jar is packed in cushioned, leak-proof sealed packaging and dispatched across Pakistan. Orders above Rs.1,500 qualify for FREE Standard Nationwide Delivery.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {DELIVERY_CITIES.map((item) => (
                    <div key={item.city} className="rounded-lg bg-muted/40 border border-border/50 p-3">
                      <p className="font-semibold text-xs text-foreground">{item.city}</p>
                      <p className="text-xs text-primary mt-0.5">{item.eta}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-border/60 bg-card p-6 space-y-4">
                <h2 className="text-2xl font-bold text-foreground">Common Buyer Questions</h2>
                <div className="space-y-4">
                  {HOME_FAQS.map((item) => (
                    <div key={item.q} className="border-b border-border/40 pb-3 last:border-b-0 last:pb-0">
                      <h3 className="font-semibold text-sm text-foreground mb-1">{item.q}</h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">{item.a}</p>
                    </div>
                  ))}
                </div>
                <Link href="/faq" className="inline-flex items-center text-xs font-semibold text-primary hover:underline">
                  View all FAQs <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Live Blog Preview Section */}
        <section className="py-16 md:py-20 bg-muted/15">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
                <span className="text-xs font-semibold text-primary">Journal</span>
              </div>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground text-balance">
                Desi Nutrition &amp; Purity Guides
              </h2>
              <p className="text-base text-muted-foreground max-w-2xl mx-auto">
                Learn how to spot real Desi Ghee, store raw honey, and cook healthier traditional meals
              </p>
            </div>

            {serialPosts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {serialPosts.map((post: any) => (
                  <Link key={post._id} href={`/blog/${encodeURIComponent(post.slug)}`}>
                    <article className="group flex flex-col h-full rounded-xl border border-border/50 bg-card overflow-hidden hover:border-primary/40 hover:shadow-md transition-all duration-300">
                      <div className="relative h-44 bg-muted overflow-hidden">
                        <Image
                          src={post.image || "/placeholder.svg?height=300&width=500"}
                          alt={post.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                      </div>
                      <div className="p-5 flex flex-col flex-grow">
                        <span className="text-xs font-semibold text-primary uppercase tracking-wider mb-1.5">
                          {post.category}
                        </span>
                        <h3 className="text-lg font-bold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                          {post.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4 flex-grow line-clamp-2">{post.excerpt}</p>
                        <span className="text-xs font-semibold text-primary inline-flex items-center">
                          Read Article
                          <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-1 transition-transform" />
                        </span>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center">
                <Button asChild variant="outline">
                  <Link href="/blog">Visit Organic Journal</Link>
                </Button>
              </div>
            )}

            {serialPosts.length > 0 && (
              <div className="text-center mt-10">
                <Button asChild variant="outline" size="lg">
                  <Link href="/blog" className="gap-2">
                    Read All Articles
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* Newsletter Section */}
        <section className="py-16 md:py-20 bg-gradient-to-br from-primary/5 via-background to-accent/5">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3 text-balance">
              Get Fresh Batch Alerts &amp; Pantry Tips
            </h2>
            <p className="text-base text-muted-foreground mb-8">
              Subscribe to hear when fresh small-batch Bilona Desi Ghee, seasonal raw honey, and winter panjiri staples restock.
            </p>
            <div className="max-w-md mx-auto">
              <NewsletterSignup source="homepage" />
            </div>
          </div>
        </section>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(generateFAQSchema(HOME_FAQS)) }}
        />
      </main>
    )
  } catch (error) {
    console.error("Error rendering homepage:", error)
    return (
      <main className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-foreground mb-2">Organic Bazaar</h1>
          <p className="text-muted-foreground mb-6">Unable to load products right now. Please try again shortly.</p>
          <Button asChild>
            <Link href="/products">Browse Products</Link>
          </Button>
        </div>
      </main>
    )
  }
}
