import type { Metadata } from "next"
import Link from "next/link"
import { notFound, unstable_rethrow } from "next/navigation"
import { connectDB } from "@/lib/db/connection"
import { Product } from "@/lib/db/models/product"
import { Review } from "@/lib/db/models/review"
import { ProductGallery } from "@/components/product-gallery"
import { ProductPurchasePanel } from "@/components/product-purchase-panel"
import { ProductReviewsSection } from "@/components/product-reviews-section"
import { cleanDisplayTitle, formatImageUrl, resolveProductSeoMeta } from "@/lib/format"
import { getProductRatingSummaries } from "@/lib/reviews"
import { generateBreadcrumbSchema, generateFAQSchema, generateProductSchema } from "@/lib/seo/structured-data"
import { SITE_CONFIG } from "@/lib/site-config"
import { Check, Leaf, Package, ShieldCheck, Truck } from "lucide-react"

export const revalidate = 120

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
      seoKeywords: product.seoKeywords,
    })

    const imageList =
      Array.isArray(product.images) && product.images.length > 0
        ? product.images.map((item: any) => formatImageUrl(item)).filter(Boolean)
        : []

    const canonicalPath = `/products/${encodeURIComponent(product.slug)}`

    return {
      title: seoMeta.title,
      description: seoMeta.description,
      keywords: seoMeta.keywords,
      alternates: {
        canonical: canonicalPath,
      },
      openGraph: {
        title: seoMeta.title,
        description: seoMeta.description,
        type: "website",
        url: `${SITE_CONFIG.url}${canonicalPath}`,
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

    const productId = String(dbResult._id)
    const [ratingMap, recentReviews] = await Promise.all([
      getProductRatingSummaries([productId]),
      Review.find({ productId: dbResult._id })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("customerName rating title content createdAt")
        .lean(),
    ])

    const ratingSummary = ratingMap[productId] || { averageRating: 0, reviewCount: 0 }

    const product = {
      ...dbResult,
      _id: productId,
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

    const productFaqs = [
      {
        q: `How do I order ${product.displayName} in Pakistan?`,
        a: `Select your preferred pack size and quantity above, then tap "Order on WhatsApp". Your complete order details are sent straight to ${SITE_CONFIG.whatsappDisplay} for fast dispatch anywhere in Pakistan.`,
      },
      {
        q: `What are the delivery charges and delivery times?`,
        a: `Standard Nationwide Delivery across Pakistan is Rs.150 (3-5 business days) and FREE on orders over Rs.${SITE_CONFIG.freeShippingThreshold}. Express Courier (1-2 business days) is Rs.250.`,
      },
      {
        q: `Is ${product.displayName} 100% pure and preservative-free?`,
        a: `Yes. Every Organic Bazaar batch is freshly sourced from trusted Pakistani farms without palm oil, vanaspati, artificial aromas, or synthetic preservatives.`,
      },
    ]

    const productSchema = generateProductSchema(
      { ...product, name: product.displayName },
      {
        averageRating: ratingSummary.averageRating,
        reviewCount: ratingSummary.reviewCount,
        reviews: recentReviews as any[],
      },
    )

    const breadcrumbSchema = generateBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Products", path: "/products" },
      { name: product.displayName, path: `/products/${encodeURIComponent(product.slug)}` },
    ])

    const faqSchema = generateFAQSchema(productFaqs)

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
                {ratingSummary.reviewCount > 0 && (
                  <a
                    href="#reviews"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary mb-3"
                  >
                    <span className="text-amber-500 font-semibold">&#9733; {ratingSummary.averageRating}</span>
                    <span>({ratingSummary.reviewCount} customer reviews)</span>
                  </a>
                )}
                <p className="text-base text-muted-foreground leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>

              {product.collections?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {product.collections.map((collection: any) => (
                    <Link
                      key={collection._id}
                      href={`/collections/${encodeURIComponent(collection.slug)}`}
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
                    Small-batch sourced directly from trusted Pakistani farms &amp; village dairies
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
              <h2 className="font-semibold text-foreground mb-2">Purity &amp; Sourcing</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Every batch is freshly prepared and inspected before sealing so natural aroma, color, and nutrients arrive intact at your kitchen.
              </p>
            </div>
            <div className="rounded-lg border border-border/60 bg-muted/20 p-5">
              <h2 className="font-semibold text-foreground mb-2">Storage &amp; Shelf Life</h2>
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

          {/* Product Quick Answers (GEO & Rich Snippet Support) */}
          <section className="mt-10 border-t border-border/50 pt-10">
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-5">Quick Questions &amp; Ordering Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {productFaqs.map((item, idx) => (
                <div key={idx} className="rounded-lg border border-border/50 bg-card p-5 space-y-2">
                  <h3 className="font-semibold text-sm text-foreground">{item.q}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div id="reviews" className="max-w-7xl mx-auto px-4 py-12 md:py-16 border-t border-border/50">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-6">Customer Reviews</h2>
          <ProductReviewsSection productId={product._id} />
        </div>

        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      </main>
    )
  } catch (error) {
    unstable_rethrow(error)
    console.error("Error loading product:", error)
    notFound()
  }
}
