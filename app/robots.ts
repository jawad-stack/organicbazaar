import type { MetadataRoute } from "next"
import { SITE_CONFIG } from "@/lib/site-config"

export default function robots(): MetadataRoute.Robots {
  const baseUrl = SITE_CONFIG.url.replace(/\/$/, "")
  const disallowPrivate = ["/api/", "/admin/", "/cart", "/checkout", "/order-confirmation"]

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: disallowPrivate,
      },
      {
        userAgent: ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "Google-Extended"],
        allow: ["/", "/products", "/collections", "/blog", "/about", "/faq", "/llms.txt"],
        disallow: disallowPrivate,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  }
}
