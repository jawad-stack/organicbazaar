import { connectDB } from "@/lib/db/connection"
import { Product } from "@/lib/db/models/product"
import { Collection } from "@/lib/db/models/collection"
import { BlogPost } from "@/lib/db/models/blog"
import { SITE_CONFIG } from "@/lib/site-config"

export async function generateSitemap() {
  const baseUrl = SITE_CONFIG.url.replace(/\/$/, "")

  const staticRoutes = [
    { path: "", changefreq: "daily", priority: 1.0 },
    { path: "/products", changefreq: "daily", priority: 0.9 },
    { path: "/blog", changefreq: "daily", priority: 0.8 },
    { path: "/about", changefreq: "monthly", priority: 0.6 },
    { path: "/contact", changefreq: "monthly", priority: 0.6 },
    { path: "/faq", changefreq: "monthly", priority: 0.6 },
    { path: "/shipping-returns", changefreq: "monthly", priority: 0.5 },
    { path: "/sustainability", changefreq: "monthly", priority: 0.5 },
    { path: "/privacy-policy", changefreq: "yearly", priority: 0.4 },
    { path: "/terms", changefreq: "yearly", priority: 0.4 },
    { path: "/cookies", changefreq: "yearly", priority: 0.3 },
  ]

  const staticUrls = staticRoutes.map((route) => ({
    url: `${baseUrl}${route.path || "/"}`,
    lastmod: new Date(),
    changefreq: route.changefreq,
    priority: route.priority,
  }))

  try {
    await connectDB()

    const [products, collections, blogPosts] = await Promise.all([
      Product.find({ status: "active" }, "slug updatedAt").lean(),
      Collection.find({}, "slug updatedAt").lean(),
      BlogPost.find({ status: "published" }, "slug publishedAt updatedAt").lean(),
    ])

    const productUrls = products.map((product: any) => ({
      url: `${baseUrl}/products/${encodeURIComponent(product.slug)}`,
      lastmod: product.updatedAt || new Date(),
      changefreq: "weekly",
      priority: 0.8,
    }))

    const collectionUrls = collections.map((collection: any) => ({
      url: `${baseUrl}/collections/${encodeURIComponent(collection.slug)}`,
      lastmod: collection.updatedAt || new Date(),
      changefreq: "weekly",
      priority: 0.7,
    }))

    const blogUrls = blogPosts.map((post: any) => ({
      url: `${baseUrl}/blog/${encodeURIComponent(post.slug)}`,
      lastmod: post.updatedAt || post.publishedAt || new Date(),
      changefreq: "weekly",
      priority: 0.6,
    }))

    return [...staticUrls, ...collectionUrls, ...productUrls, ...blogUrls]
  } catch (error) {
    console.error("Error generating sitemap:", error)
    return staticUrls
  }
}
