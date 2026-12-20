import type { Metadata } from "next"
import Link from "next/link"
import { notFound, unstable_rethrow } from "next/navigation"
import { connectDB } from "@/lib/db/connection"
import { Product } from "@/lib/db/models/product"
import { ProductGallery } from "@/components/product-gallery"
import { ProductPurchasePanel } from "@/components/product-purchase-panel"
import { ProductReviewsSection } from "@/components/product-reviews-section"
import { cleanDisplayTitle, formatImageUrl, resolveProductSeoMeta } from "@/lib/format"
import { SITE_CONFIG } from "@/lib/site-config"
import { Check, Leaf, Package, ShieldCheck, Truck } from "lucide-react"

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const decodedSlug = decodeURIComponent(slug)

  try {
    await connectDB()
    const product = (await Product.findOne({ slug: { $in: [slug, decodedSlug] }, status: "active" }).lean()) as any

    if (!product) {
      return {
        title: "Product Not Found | Organic Bazaar",
        description: "The product you are looking for does not exist.",
      }
    }

    const seoMeta = resolveProductSeoMeta({
      name: product.name,
      description: product.description,
      seoTitle: product.seoTitle,
      seoDescription: product.seoDescription,
    })

    const imageList =
      Array.isArray(product.images) && product.images.length > 0
        ? product.images.map((item: any) => formatImageUrl(item)).filter(Boolean)
        : []

    return {
      title: seoMeta.title,
      description: seoMeta.description,
      keywords: product.seoKeywords,
      openGraph: {
        title: seoMeta.title,
        description: seoMeta.description,
        type: "website",
        url: `${SITE_CONFIG.url}/products/${product.slug}`,
        images: imageList.length > 0 ? [{ url: imageList[0] }] : [],
      },
      twitter: {
        card: "summary_large_image",
        title: seoMeta.title,
        description: seoMeta.description,
        images: imageList,
      },
    }
  } catch (error) {
    console.error("Error generating product metadata:", error)
    return {
      title: "Product | Organic Bazaar",
      description: "Pure organic Pakistani kitchen essentials from Organic Bazaar.",
    }
  }
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params
  const decodedSlug = decodeURIComponent(slug)

  try {
    await connectDB()

    const dbResult = (await Product.findOne({ slug: { $in: [slug, decodedSlug] }, status: "active" })
      .populate("collections", "name slug")
      .lean()) as any

    if (!dbResult) {
      notFound()
    }

    const product = {
      ...dbResult,
      _id: String(dbResult._id),
      displayName: cleanDisplayTitle(dbResult.name),
      variants: (dbResult.variants || []).map((v: any) => ({
        ...v,
        _id: String(v._id),
        attributes: v.attributes || {},
      })),
      collections: (dbResult.collections || []).map((c: any) => ({
        ...c,
        _id: String(c._id),
      })),
    }

    const imageUrl = formatImageUrl(product.images?.[0])
    const prices = product.variants.map((v: any) => Number(v.price)).filter((n: number) => Number.isFinite(n))
    const lowPrice = prices.length > 0 ? Math.min(...prices) : 0
    const highPrice = prices.length > 0 ? Math.max(...prices) : 0
    const totalStock = product.variants.reduce((sum: number, v: any) => sum + (Number(v.stock) || 0), 0)
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.displayName,
      description: product.description,
      image: imageUrl,
      brand: { "@type": "Brand", name: SITE_CONFIG.name },
      offers: {
        "@type": "AggregateOffer",
        url: `${SITE_CONFIG.url}/products/${encodeURIComponent(product.slug)}`,
        priceCurrency: SITE_CONFIG.currency,
        lowPrice,
        highPrice,
        offerCount: product.variants.length,
        availability: totalStock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      },
    }

    return (
      <main className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 py-6 md:py-10">
          <nav className="mb-6 text-xs flex items-center flex-wrap" aria-label="Breadcrumb">
            <Link href="/" className="text-primary hover:underline">
              Home
            </Link>
            <span className="mx-1.5 text-muted-foreground">/</span>
            <Link href="/products" className="text-primary hover:underline">
              Products
            </Link>
            <span className="mx-1.5 text-muted-foreground">/</span>
            <span className="text-foreground line-clamp-1">{product.displayName}</span>
          </nav>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10">
            <ProductGallery images={product.images} productName={product.displayName} />

            <div className="flex flex-col gap-5">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3 leading-tight">
                  {product.displayName}
                </h1>
                <p className="text-base text-muted-foreground leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>

              {product.collections?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {product.collections.map((collection: any) => (
                    <Link
                      key={collection._id}
                      href={`/collections/${collection.slug}`}
                      className="text-xs px-2.5 py-1 bg-primary/10 text-primary rounded-full hover:bg-primary/20 transition-colors font-medium"
                    >
                      {collection.name}
                    </Link>
                  ))}
                </div>
              )}

              <ProductPurchasePanel
                productId={product._id}
                productName={product.displayName}
                productSlug={product.slug}
                variants={product.variants}
              />

              <div className="space-y-2.5 pt-3 border-t border-border/50">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-muted-foreground">
                    100% Pure &amp; Unadulterated - Zero palm oil, vanaspati, or synthetic preservatives
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-muted-foreground">
                    Instant WhatsApp ordering ({SITE_CONFIG.whatsappDisplay}) — complete order sent in one tap
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <Leaf className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-muted-foreground">
                    Small-batch sourced directly from trusted Pakistani farms & village dairies
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <Package className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-muted-foreground">
                    Tamper-evident sealed packaging engineered for leak-proof nationwide courier transit
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <Truck className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-muted-foreground">
                    FREE standard shipping across Pakistan on orders over Rs.1,500
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Craft & Handling Guide */}
          <section className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-border/60 pt-10">
            <div className="rounded-lg border border-border/60 bg-muted/20 p-5">
              <h2 className="font-semibold text-foreground mb-2">Purity & Sourcing</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Every batch is freshly prepared and inspected before sealing so natural aroma, color, and nutrients arrive intact at your kitchen.
              </p>
            </div>
            <div className="rounded-lg border border-border/60 bg-muted/20 p-5">
              <h2 className="font-semibold text-foreground mb-2">Storage & Shelf Life</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Keep tightly sealed in a cool, dry cupboard away from direct sunlight and always use a dry spoon for maximum freshness.
              </p>
            </div>
            <div className="rounded-lg border border-border/60 bg-muted/20 p-5">
              <h2 className="font-semibold text-foreground mb-2">Nationwide Dispatch</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Same/next-day dispatch for Lahore, Islamabad, and Karachi (1-2 days express) and 3-5 business days across all other Pakistani cities.
              </p>
            </div>
          </section>
        </div>

        <div id="reviews" className="max-w-7xl mx-auto px-4 py-12 md:py-16 border-t border-border/50">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-6">Customer Reviews</h2>
          <ProductReviewsSection productId={String(product._id)} />
        </div>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData),
          }}
        />
      </main>
    )
  } catch (error) {
    unstable_rethrow(error)
    console.error("Error loading product:", error)
    notFound()
  }
}
