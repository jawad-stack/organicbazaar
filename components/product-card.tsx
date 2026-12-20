"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { Star, ArrowRight, ShoppingCart, Check, MessageCircle } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { cleanDisplayTitle, formatCurrency, formatImageUrl } from "@/lib/format"
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp"
import { Button } from "@/components/ui/button"

interface Variant {
  _id?: string
  name?: string
  price: number
  compareAtPrice?: number
  stock?: number
  sku?: string
}

interface ProductCardProps {
  id: string
  name: string
  slug: string
  images: Array<string | { url?: string }>
  variants: Variant[]
  averageRating?: number
  reviewCount?: number
}

export function ProductCard({
  id,
  name,
  slug,
  images,
  variants,
  averageRating: propRating,
  reviewCount: propReviewCount,
}: ProductCardProps) {
  const { addItem } = useCart()
  const [avgRating, setAvgRating] = useState<number>(propRating ?? 0)
  const [reviewCount, setReviewCount] = useState<number>(propReviewCount ?? 0)
  const [added, setAdded] = useState(false)

  const displayName = cleanDisplayTitle(name)
  const hasServerRatings = typeof propRating === "number" && typeof propReviewCount === "number"

  useEffect(() => {
    if (hasServerRatings) {
      setAvgRating(propRating ?? 0)
      setReviewCount(propReviewCount ?? 0)
      return
    }

    let cancelled = false
    async function fetchRating() {
      try {
        const res = await fetch(`/api/reviews?productId=${id}&limit=1`)
        if (!res.ok) return
        const data = await res.json()
        if (!cancelled) {
          setAvgRating(data.averageRating || 0)
          setReviewCount(data.total || 0)
        }
      } catch {
        // Silently ignore optional rating fetch errors
      }
    }

    if (id) fetchRating()
    return () => {
      cancelled = true
    }
  }, [id, hasServerRatings, propRating, propReviewCount])

  const validVariants = Array.isArray(variants) && variants.length > 0 ? variants : []
  const prices = validVariants.map((v) => v.price).filter((p) => typeof p === "number")
  const minPrice = prices.length > 0 ? Math.min(...prices) : 0
  const maxPrice = prices.length > 0 ? Math.max(...prices) : 0
  const defaultVariant = validVariants.find((v) => (v.stock ?? 0) > 0) || validVariants[0]
  const totalStock = validVariants.reduce((sum, v) => sum + (v.stock ?? 0), 0)
  const inStock = validVariants.length > 0 && totalStock > 0

  const imageUrl = formatImageUrl(images?.[0])

  const whatsappOrderUrl = defaultVariant
    ? buildWhatsAppOrderUrl([
        {
          productName: displayName,
          variantName: defaultVariant.name || "Standard",
          price: defaultVariant.price,
          quantity: 1,
          sku: defaultVariant.sku,
          slug,
        },
      ])
    : buildWhatsAppOrderUrl([{ productName: displayName, price: minPrice, quantity: 1, slug }])

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!defaultVariant || !defaultVariant._id || (defaultVariant.stock ?? 0) <= 0) return

    addItem({
      productId: id,
      productName: displayName,
      variantId: String(defaultVariant._id),
      variantName: defaultVariant.name || "Standard",
      price: defaultVariant.price,
      quantity: 1,
      sku: defaultVariant.sku || String(defaultVariant._id),
    })

    setAdded(true)
    setTimeout(() => setAdded(false), 1600)
  }

  return (
    <div className="group flex flex-col h-full rounded-2xl bg-card border border-border/60 overflow-hidden hover:border-primary/40 hover:shadow-lg transition-all duration-300">
      <Link href={`/products/${encodeURIComponent(slug)}`} className="block">
        <div className="relative aspect-square bg-muted overflow-hidden">
          <Image
            src={imageUrl}
            alt={displayName}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {!inStock ? (
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-destructive/90 text-destructive-foreground text-[11px] font-semibold">
              Out of Stock
            </span>
          ) : (
            defaultVariant?.name && (
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-background/95 backdrop-blur text-foreground text-[11px] font-medium border border-border/60 shadow-xs">
                {validVariants.length > 1 ? `${validVariants.length} sizes available` : defaultVariant.name}
              </span>
            )
          )}
        </div>
      </Link>

      <div className="flex flex-col flex-grow p-5">
        <Link href={`/products/${encodeURIComponent(slug)}`}>
          <h3 className="text-base font-bold text-foreground mb-1.5 line-clamp-2 group-hover:text-primary transition-colors">
            {displayName}
          </h3>
        </Link>

        {reviewCount > 0 && (
          <div className="flex items-center gap-1.5 mb-2">
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i < Math.round(avgRating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              {avgRating} ({reviewCount})
            </span>
          </div>
        )}

        <div className="mt-auto pt-3 border-t border-border/40 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              {minPrice === maxPrice ? (
                <span className="text-xl font-bold text-primary">{formatCurrency(minPrice)}</span>
              ) : (
                <span className="text-lg font-bold text-primary">
                  {formatCurrency(minPrice)} - {formatCurrency(maxPrice)}
                </span>
              )}
            </div>
            <Link
              href={`/products/${encodeURIComponent(slug)}`}
              className="text-xs font-medium text-muted-foreground hover:text-primary inline-flex items-center gap-1 transition-colors"
            >
              Options <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="flex gap-2">
            {inStock ? (
              <a
                href={whatsappOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#15803d] hover:bg-[#166534] text-white px-3 py-2 text-xs font-semibold shadow-xs transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 flex-shrink-0" />
                Order on WhatsApp
              </a>
            ) : (
              <Button type="button" size="sm" disabled className="flex-1 text-xs">
                Out of Stock
              </Button>
            )}

            <Button
              type="button"
              size="sm"
              variant={added ? "secondary" : "outline"}
              disabled={!inStock || !defaultVariant?._id}
              onClick={handleQuickAdd}
              title={added ? "Added to cart" : "Add to cart"}
              aria-label={added ? "Added to cart" : "Add to cart"}
              className="px-2.5 flex-shrink-0"
            >
              {added ? <Check className="w-4 h-4 text-primary" /> : <ShoppingCart className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
