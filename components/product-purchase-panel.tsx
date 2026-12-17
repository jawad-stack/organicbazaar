"use client"

import { useState } from "react"
import Link from "next/link"
import { MessageCircle } from "lucide-react"
import { Card } from "@/components/ui/card"
import { VariantSelector } from "@/components/variant-selector"
import { AddToCartButton } from "@/components/add-to-cart-button"
import { formatCurrency } from "@/lib/format"
import { getWhatsAppUrl, SITE_CONFIG } from "@/lib/site-config"

interface Variant {
  _id: string
  name: string
  price: number
  compareAtPrice?: number
  stock: number
  sku: string
  attributes: Record<string, string>
}

interface ProductPurchasePanelProps {
  productId: string
  productName: string
  variants: Variant[]
}

export function ProductPurchasePanel({ productId, productName, variants }: ProductPurchasePanelProps) {
  const normalizedVariants = variants.map((v) => ({
    ...v,
    attributes: v.attributes || {},
  }))
  const defaultVariant = normalizedVariants.find((v) => v.stock > 0) || normalizedVariants[0]
  const [selectedVariant, setSelectedVariant] = useState<Variant | undefined>(defaultVariant)

  if (!normalizedVariants || normalizedVariants.length === 0 || !selectedVariant) {
    return (
      <Card className="p-5 border-primary/10">
        <p className="text-sm text-muted-foreground">No variants currently available for this product.</p>
      </Card>
    )
  }

  const savings =
    selectedVariant.compareAtPrice && selectedVariant.compareAtPrice > selectedVariant.price
      ? selectedVariant.compareAtPrice - selectedVariant.price
      : 0

  const qualifiesFreeShipping = selectedVariant.price >= SITE_CONFIG.freeShippingThreshold
  const whatsappOrderHref = getWhatsAppUrl(
    `Assalam-o-Alaikum Organic Bazaar! I want to order "${productName}" (${selectedVariant.name || "Standard"} - ${formatCurrency(selectedVariant.price)}).`,
  )

  return (
    <Card className="p-5 border-primary/15 space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-border/50">
        <div className="flex items-baseline gap-2.5">
          <span className="text-3xl font-bold text-primary">{formatCurrency(selectedVariant.price)}</span>
          {selectedVariant.compareAtPrice && selectedVariant.compareAtPrice > selectedVariant.price && (
            <span className="text-base text-muted-foreground line-through">
              {formatCurrency(selectedVariant.compareAtPrice)}
            </span>
          )}
          {savings > 0 && (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-accent/15 text-accent">
              Save {formatCurrency(savings)}
            </span>
          )}
        </div>
        <span className="text-xs font-medium text-muted-foreground">
          {selectedVariant.stock > 0 ? `${selectedVariant.stock} in stock` : "Out of stock"}
        </span>
      </div>

      <VariantSelector variants={normalizedVariants} onVariantSelect={(variant) => setSelectedVariant(variant)} />

      <div className="pt-4 border-t border-border/50 space-y-3">
        <AddToCartButton productId={productId} productName={productName} variant={selectedVariant} />

        {whatsappOrderHref && (
          <Link
            href={whatsappOrderHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-primary/30 bg-primary/5 px-4 py-2.5 text-sm font-semibold text-primary hover:bg-primary/10 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Quick Order on WhatsApp
          </Link>
        )}

        <p className="text-xs text-muted-foreground text-center">
          {qualifiesFreeShipping
            ? "Qualifies for FREE Standard Cash on Delivery across Pakistan"
            : `Add ${formatCurrency(SITE_CONFIG.freeShippingThreshold - selectedVariant.price)} more for FREE delivery across Pakistan`}
        </p>
      </div>
    </Card>
  )
}
