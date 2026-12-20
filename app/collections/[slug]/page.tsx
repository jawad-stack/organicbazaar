import type { Metadata } from "next"
import Link from "next/link"
import { notFound, unstable_rethrow } from "next/navigation"
import { connectDB } from "@/lib/db/connection"
import { Collection } from "@/lib/db/models/collection"
import { Product } from "@/lib/db/models/product"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { getProductRatingSummaries } from "@/lib/reviews"
import { SITE_CONFIG } from "@/lib/site-config"

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const decodedSlug = decodeURIComponent(slug)

  try {
    await connectDB()
    const collection = (await Collection.findOne({ slug: { $in: [slug, decodedSlug] } }).lean()) as any

    if (!collection) {
      return {
        title: "Collection Not Found | Organic Bazaar",
        description: "The collection you are looking for does not exist.",
      }
    }

    return {
      title: `${collection.name} | Organic Bazaar Pakistan`,
      description: collection.description || `Shop our ${collection.name} collection of pure Pakistani organic products.`,
      keywords: [collection.name, "organic", "desi ghee", ...(collection.seoKeywords || [])],
      openGraph: {
        title: collection.name,
        description: collection.description,
        type: "website",
        url: `${SITE_CONFIG.url}/collections/${encodeURIComponent(collection.slug)}`,
        images: collection.image ? [{ url: collection.image, width: 1200, height: 630 }] : [],
      },
      twitter: {
        card: "summary_large_image",
        title: collection.name,
        description: collection.description,
        images: collection.image ? [collection.image] : [],
      },
    }
  } catch (error) {
    console.error("Collection metadata error:", error)
    return {
      title: "Collection | Organic Bazaar",
      description: "Browse Organic Bazaar collections",
    }
  }
}

export default async function CollectionPage({ params }: PageProps) {
  const { slug } = await params
  const decodedSlug = decodeURIComponent(slug)

  try {
    await connectDB()

    const collection = (await Collection.findOne({ slug: { $in: [slug, decodedSlug] } }).lean()) as any

    if (!collection) {
      notFound()
    }

    const products = await Product.find({
      collections: collection._id,
      status: "active",
    }).lean()

    const ratingMap = await getProductRatingSummaries(products.map((p: any) => String(p._id)))

    const serializedProducts = products.map((p: any) => {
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

    const safeCollection = { ...collection, _id: String(collection._id) }

    return (
      <main className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 py-4 text-sm" aria-label="Breadcrumb">
          <Link href="/" className="text-primary hover:underline">
            Home
          </Link>
          <span className="mx-2 text-muted-foreground">/</span>
          <Link href="/products" className="text-primary hover:underline">
            Products
          </Link>
          <span className="mx-2 text-muted-foreground">/</span>
          <span className="text-foreground" aria-current="page">
            {safeCollection.name}
          </span>
        </div>

        <section className="bg-gradient-to-br from-primary/5 via-background to-accent/5 py-12 md:py-16">
          <div className="max-w-7xl mx-auto px-4">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">{safeCollection.name}</h1>
            <p className="text-lg text-muted-foreground max-w-2xl">{safeCollection.description}</p>
          </div>
        </section>

        <section className="py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4">
            {serializedProducts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {serializedProducts.map((product: any) => (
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
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">No products in this collection yet.</p>
                <Button asChild>
                  <Link href="/products">Browse All Products</Link>
                </Button>
              </div>
            )}
          </div>
        </section>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "CollectionPage",
              name: safeCollection.name,
              description: safeCollection.description,
              image: safeCollection.image,
              url: `${SITE_CONFIG.url}/collections/${encodeURIComponent(safeCollection.slug)}`,
              numberOfItems: serializedProducts.length,
              itemListElement: serializedProducts.map((product: any, index: number) => ({
                "@type": "ListItem",
                position: index + 1,
                name: product.name,
                url: `${SITE_CONFIG.url}/products/${encodeURIComponent(product.slug)}`,
              })),
            }),
          }}
        />
      </main>
    )
  } catch (error) {
    unstable_rethrow(error)
    console.error("Error loading collection:", error)
    notFound()
  }
}
