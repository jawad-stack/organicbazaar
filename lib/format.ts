/**
 * Shared formatting helpers for display text, prices, and SEO metadata sanitation.
 */

export function formatCurrency(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0
  return `Rs.${safe.toLocaleString("en-PK", {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`
}

/**
 * Strips raw SEO keyword tails or stray encoding typos stored in legacy titles/names.
 */
export function cleanDisplayTitle(raw: string): string {
  if (!raw) return ""
  return raw
    .replace(/Bufallo/gi, "Buffalo")
    .replace(/\s+\|\s+.*$/, "")
    .trim()
}

export function formatImageUrl(image: unknown, fallback = "/placeholder.svg?height=600&width=600"): string {
  if (typeof image === "string" && image.trim()) return image
  if (image && typeof image === "object" && "url" in image && typeof (image as { url?: unknown }).url === "string") {
    return (image as { url: string }).url || fallback
  }
  return fallback
}

const STALE_TEMPLATE_PATTERNS = [/almond butter/i, /organic store/i, /lorem ipsum/i]

/**
 * Guards against legacy template SEO strings (e.g. "Organic Almond Butter") overriding
 * the actual product title or description in metadata.
 */
export function resolveProductSeoMeta(product: {
  name: string
  description: string
  seoTitle?: string
  seoDescription?: string
  seoKeywords?: string[]
}) {
  const displayName = cleanDisplayTitle(product.name)
  const rawSeoTitle = (product.seoTitle || "").trim()
  const rawSeoDesc = (product.seoDescription || "").trim()

  const isStaleTitle = !rawSeoTitle || STALE_TEMPLATE_PATTERNS.some((re) => re.test(rawSeoTitle))
  const isStaleDesc = !rawSeoDesc || STALE_TEMPLATE_PATTERNS.some((re) => re.test(rawSeoDesc))

  const cleanKeywords = Array.isArray(product.seoKeywords)
    ? product.seoKeywords.filter((kw) => typeof kw === "string" && kw.trim() && !STALE_TEMPLATE_PATTERNS.some((re) => re.test(kw)))
    : []

  const cleanDesc = product.description.replace(/almond butter/gi, displayName)

  return {
    title: isStaleTitle ? `${displayName} | ${SITE_NAME}` : rawSeoTitle,
    description: (isStaleDesc ? cleanDesc : rawSeoDesc).slice(0, 160),
    keywords: cleanKeywords.length > 0 ? cleanKeywords : [displayName, "Pure Desi Ghee Pakistan", "Organic Bazaar"],
  }
}

const SITE_NAME = "Organic Bazaar"

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}
