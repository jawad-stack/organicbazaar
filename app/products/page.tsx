import type { Metadata } from "next"
import Link from "next/link"
import { connectDB } from "@/lib/db/connection"
import { Product } from "@/lib/db/models/product"
import { Collection } from "@/lib/db/models/collection"
import { ProductsCatalog } from "@/components/products-catalog"
import { cleanDisplayTitle } from "@/lib/format"
import { getProductRatingSummaries } from "@/lib/reviews"
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data"
import { SITE_CONFIG } from "@/lib/site-config"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Shop All Pure Desi & Organic Products | Organic Bazaar Pakistan",
  description:
    "Browse Bilona Cow & Buffalo Desi Ghee, raw honey, desi eggs, homemade achaar, and stone-ground staples ordered directly via WhatsApp across Pakistan.",
  keywords: [
    "buy desi ghee pakistan",
    "bilona cow ghee",
    "buffalo desi ghee",
    "pure organic honey pakistan",
    "organic pantry pakistan",
  ],
  alternates: {
    canonical: "/products",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Shop All Pure Desi & Organic Products | Organic Bazaar",
    description:
      "Small-batch Bilona Desi Ghee, raw wild honey, and wholesome Pakistani organic staples delivered nationwide.",
    type: "website",
    url: `${SITE_CONFIG.url}/products`,
  },
}

interface ProductsPageProps {
  searchParams: Promise<{ q?: string; collection?: string }>
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const { q = "", collection = "" } = await searchParams
  const baseUrl = SITE_CONFIG.url.replace(/\/$/, "")

  try {
    await connectDB()
    const [products, collections] = await Promise.all([
      Product.find({ status: "active" }).lean(),
      Collection.find({}, "name slug").lean(),
    ])

    const productIds = products.map((p: any) => String(p._id))
    const ratingMap = await getProductRatingSummaries(productIds)

    const serializedProducts = products.map((p: any) => {
      const id = String(p._id)
      const rating = ratingMap[id] || { averageRating: 0, reviewCount: 0 }
      return {
        _id: id,
        name: p.name || "Untitled Product",
        slug: p.slug,
        description: p.description || "",
        images: (p.images || []).map((img: any) => {
          if (typeof img === "string") return img
          return { url: img.url }
        }),
        variants: (p.variants || []).map((v: any) => ({
          ...v,
          _id: String(v._id),
        })),
        collectionIds: (p.collections || []).map((cid: any) => String(cid)),
        averageRating: rating.averageRating,
        reviewCount: rating.reviewCount,
      }
    })

    const serializedCollections = collections.map((c: any) => ({
      _id: String(c._id),
      name: c.name,
      slug: c.slug,
    }))

    const matchedCollection = collection
      ? serializedCollections.find((c) => c.slug === collection || c._id === collection)?._id || "all"
      : "all"

    const breadcrumbSchema = generateBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Products", path: "/products" },
    ])

    const collectionPageSchema = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "All Products - Organic Bazaar",
      description: "Browse pure Bilona Desi Ghee, raw honey, and organic pantry products in Pakistan",
      url: `${baseUrl}/products`,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: serializedProducts.length,
        itemListElement: serializedProducts.map((product, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: cleanDisplayTitle(product.name),
          url: `${baseUrl}/products/${encodeURIComponent(product.slug)}`,
        })),
      },
    }

    return (
      <main className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 pt-8 pb-4">
          <nav className="text-sm mb-6" aria-label="Breadcrumb">
            <Link href="/" className="text-primary hover:underline">
              Home
            </Link>
            <span className="mx-2 text-muted-foreground">/</span>
            <span className="text-foreground" aria-current="page">
              Products
            </span>
          </nav>

          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-3 text-balance">
              Pure Desi &amp; Organic Pantry
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Discover small-batch Bilona Desi Ghee, raw honey, farm eggs, and chemical-free everyday essentials with free standard delivery over Rs.1,500 across Pakistan.
            </p>
          </div>
        </div>

        <section className="max-w-7xl mx-auto px-4 pb-16 pt-2">
          <ProductsCatalog
            products={serializedProducts}
            collections={serializedCollections}
            initialSearch={q}
            initialCollection={matchedCollection}
          />
        </section>

        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionPageSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      </main>
    )
  } catch (error) {
    console.error("Error fetching products:", error)
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center p-8">
          <h1 className="text-2xl font-bold mb-2">Unable to load products</h1>
          <p className="text-muted-foreground mb-4">Please check your connection and try again.</p>
          <Link href="/" className="text-primary hover:underline font-medium">
            Return Home
          </Link>
        </div>
      </main>
    )
  }
}
