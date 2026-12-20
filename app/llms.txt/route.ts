import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db/connection"
import { Product } from "@/lib/db/models/product"
import { Collection } from "@/lib/db/models/collection"
import { BlogPost } from "@/lib/db/models/blog"
import { cleanDisplayTitle, formatCurrency } from "@/lib/format"
import { SITE_CONFIG } from "@/lib/site-config"

export const dynamic = "force-dynamic"

export async function GET() {
  const baseUrl = SITE_CONFIG.url.replace(/\/$/, "")

  const headerLines = [
    `# ${SITE_CONFIG.name}`,
    "",
    `> Pure Pakistani Bilona Cow & Buffalo Desi Ghee, raw organic honey, desi eggs, and homemade pantry staples delivered nationwide across Pakistan. Direct WhatsApp ordering at ${SITE_CONFIG.whatsappDisplay}.`,
    "",
    `- Website: ${baseUrl}`,
    `- WhatsApp Orders: ${SITE_CONFIG.whatsappDisplay} (https://wa.me/${SITE_CONFIG.whatsappNumber})`,
    `- Email: ${SITE_CONFIG.email}`,
    `- Location: ${SITE_CONFIG.originLocation}`,
    `- Free Delivery: Orders over Rs.${SITE_CONFIG.freeShippingThreshold} (Standard nationwide 3-5 business days; Express 1-2 business days)`,
    "",
  ]

  try {
    await connectDB()
    const [collections, products, posts] = await Promise.all([
      Collection.find({}, "name slug description").lean(),
      Product.find({ status: "active" }, "name slug description variants").lean(),
      BlogPost.find({ status: "published" }, "title slug excerpt category").sort({ publishedAt: -1 }).limit(10).lean(),
    ])

    const lines = [...headerLines]

    if (collections.length > 0) {
      lines.push("## Collections")
      for (const c of collections as any[]) {
        lines.push(`- [${c.name}](${baseUrl}/collections/${encodeURIComponent(c.slug)}): ${c.description}`)
      }
      lines.push("")
    }

    if (products.length > 0) {
      lines.push("## Active Products (Prices in PKR)")
      for (const p of products as any[]) {
        const prices = (p.variants || []).map((v: any) => Number(v.price)).filter((n: number) => Number.isFinite(n))
        const priceRange =
          prices.length > 0
            ? Math.min(...prices) === Math.max(...prices)
              ? formatCurrency(Math.min(...prices))
              : `${formatCurrency(Math.min(...prices))} - ${formatCurrency(Math.max(...prices))}`
            : "Check WhatsApp"
        const packList = (p.variants || []).map((v: any) => v.name).filter(Boolean).join(", ")
        lines.push(
          `- [${cleanDisplayTitle(p.name)}](${baseUrl}/products/${encodeURIComponent(p.slug)}) (${priceRange}${packList ? ` | Packs: ${packList}` : ""})`,
        )
      }
      lines.push("")
    }

    if (posts.length > 0) {
      lines.push("## Guides & Articles")
      for (const post of posts as any[]) {
        lines.push(`- [${post.title}](${baseUrl}/blog/${encodeURIComponent(post.slug)}): ${post.excerpt}`)
      }
      lines.push("")
    }

    lines.push(
      "## Key Store Policies",
      `- [About Organic Bazaar](${baseUrl}/about)`,
      `- [Frequently Asked Questions](${baseUrl}/faq)`,
      `- [Shipping & 7-Day Replacement Policy](${baseUrl}/shipping-returns)`,
      `- [Purity & Ethical Sourcing](${baseUrl}/sustainability)`,
      `- [Contact Us](${baseUrl}/contact)`,
    )

    return new NextResponse(lines.join("\n"), {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    })
  } catch {
    return new NextResponse(headerLines.join("\n"), {
      headers: { "Content-Type": "text/markdown; charset=utf-8" },
    })
  }
}
