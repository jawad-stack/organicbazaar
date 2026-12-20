import { cleanDisplayTitle, formatImageUrl } from "@/lib/format"
import { SITE_CONFIG } from "@/lib/site-config"

const BASE_URL = SITE_CONFIG.url.replace(/\/$/, "")
const LOGO_URL = `${BASE_URL}/apple-icon.png`

export interface BreadcrumbItem {
  name: string
  path: string
}

export function generateBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith("http") ? item.path : `${BASE_URL}${item.path}`,
    })),
  }
}

export function generateOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "OnlineStore"],
    "@id": `${BASE_URL}/#organization`,
    name: SITE_CONFIG.name,
    url: BASE_URL,
    logo: {
      "@type": "ImageObject",
      url: LOGO_URL,
    },
    image: LOGO_URL,
    description:
      "Pakistani direct-to-consumer organic food store specializing in traditional Bilona Cow & Buffalo Desi Ghee, raw wild honey, desi eggs, and chemical-free pantry staples.",
    telephone: "+92-337-5867343",
    email: SITE_CONFIG.email,
    priceRange: "Rs.500 - Rs.10,000",
    areaServed: [
      { "@type": "Country", name: "Pakistan" },
      { "@type": "City", name: "Lahore" },
      { "@type": "City", name: "Karachi" },
      { "@type": "City", name: "Islamabad" },
      { "@type": "City", name: "Rawalpindi" },
      { "@type": "City", name: "Faisalabad" },
      { "@type": "City", name: "Multan" },
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Lahore",
      addressRegion: "Punjab",
      addressCountry: "PK",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: "+92-337-5867343",
      email: SITE_CONFIG.email,
      areaServed: "PK",
      availableLanguage: ["English", "Urdu"],
    },
    sameAs: [
      "https://facebook.com/organicbazaar",
      "https://instagram.com/organicbazaarofficial",
    ],
  }
}

export function generateWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${BASE_URL}/#website`,
    name: SITE_CONFIG.name,
    url: BASE_URL,
    inLanguage: "en-PK",
    publisher: { "@id": `${BASE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${BASE_URL}/products?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  }
}

export function generateFAQSchema(faqs: Array<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  }
}

export function generateProductSchema(
  product: any,
  options?: {
    averageRating?: number
    reviewCount?: number
    reviews?: Array<{
      customerName: string
      rating: number
      title: string
      content: string
      createdAt?: string | Date
    }>
  },
) {
  const displayName = cleanDisplayTitle(product.name || "")
  const imageUrl = formatImageUrl(product.images?.[0] || product.image)
  const variants = Array.isArray(product.variants) ? product.variants : []
  const prices = variants.map((v: any) => Number(v.price)).filter((n: number) => Number.isFinite(n) && n >= 0)
  const lowPrice = prices.length > 0 ? Math.min(...prices) : 0
  const highPrice = prices.length > 0 ? Math.max(...prices) : 0
  const totalStock = variants.reduce((sum: number, v: any) => sum + (Number(v.stock) || 0), 0)
  const productUrl = `${BASE_URL}/products/${encodeURIComponent(product.slug)}`

  const schema: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: displayName,
    description: product.description || product.seoDescription,
    image: imageUrl,
    url: productUrl,
    sku: variants[0]?.sku || String(product._id),
    brand: {
      "@type": "Brand",
      name: SITE_CONFIG.name,
    },
    offers: {
      "@type": "AggregateOffer",
      url: productUrl,
      priceCurrency: SITE_CONFIG.currency,
      lowPrice,
      highPrice,
      offerCount: variants.length || 1,
      availability: totalStock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: SITE_CONFIG.name,
      },
    },
  }

  if (options?.averageRating && options?.reviewCount && options.reviewCount > 0) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: options.averageRating,
      reviewCount: options.reviewCount,
      bestRating: 5,
      worstRating: 1,
    }
  }

  if (options?.reviews && options.reviews.length > 0) {
    schema.review = options.reviews.slice(0, 5).map((r) => ({
      "@type": "Review",
      author: {
        "@type": "Person",
        name: r.customerName,
      },
      reviewRating: {
        "@type": "Rating",
        ratingValue: r.rating,
        bestRating: 5,
        worstRating: 1,
      },
      name: r.title,
      reviewBody: r.content,
      datePublished: r.createdAt ? new Date(r.createdAt).toISOString().split("T")[0] : undefined,
    }))
  }

  return schema
}

export function generateBlogPostSchema(post: any) {
  const postUrl = `${BASE_URL}/blog/${encodeURIComponent(post.slug)}`
  const wordCount = typeof post.content === "string" ? post.content.trim().split(/\s+/).filter(Boolean).length : 0

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": postUrl,
    },
    headline: post.title,
    description: post.seoDescription || post.excerpt,
    image: post.image || LOGO_URL,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    wordCount: wordCount || undefined,
    articleSection: post.category,
    inLanguage: "en-PK",
    author: {
      "@type": "Person",
      name: post.author || SITE_CONFIG.name,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      logo: {
        "@type": "ImageObject",
        url: LOGO_URL,
      },
    },
    url: postUrl,
  }
}

export function generateCollectionSchema(collection: any, products: any[]) {
  const collectionUrl = `${BASE_URL}/collections/${encodeURIComponent(collection.slug)}`
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: collection.name,
    description: collection.description,
    image: collection.image || LOGO_URL,
    url: collectionUrl,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.map((product: any, index: number) => ({
        "@type": "ListItem",
        position: index + 1,
        name: cleanDisplayTitle(product.name),
        url: `${BASE_URL}/products/${encodeURIComponent(product.slug)}`,
      })),
    },
  }
}
