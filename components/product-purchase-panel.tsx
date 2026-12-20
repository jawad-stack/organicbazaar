"use client"

import { useState } from "react"
import { Check, MessageCircle, Minus, Plus, ShoppingCart } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { VariantSelector, type ProductVariant } from "@/components/variant-selector"
import { useCart } from "@/lib/cart-context"
import { formatCurrency } from "@/lib/format"
import { calculateShippingCost, SITE_CONFIG } from "@/lib/site-config"
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp"

interface ProductPurchasePanelProps {
  productId: string
  productName: string
  productSlug: string
  variants: ProductVariant[]
}

export function ProductPurchasePanel({
  productId,
  productName,
  productSlug,
  variants,
}: ProductPurchasePanelProps) {
  const normalizedVariants = variants.map((v) => ({
    ...v,
    attributes: v.attributes || {},
  }))

  const defaultVariant = normalizedVariants.find((v) => v.stock > 0) || normalizedVariants[0]
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(defaultVariant)
  const [quantity, setQuantity] = useState(1)
  const [addedToCart, setAddedToCart] = useState(false)
  const addItem = useCart((state) => state.addItem)

  if (!normalizedVariants || normalizedVariants.length === 0 || !selectedVariant) {
    return (
      <Card className="p-5 border-primary/15">
        <p className="text-sm text-muted-foreground">No variants currently available for this product.</p>
      </Card>
    )
  }

  const maxStock = Math.max(1, selectedVariant.stock || 1)
  const safeQuantity = Math.min(Math.max(1, quantity), maxStock)
  const inStock = selectedVariant.stock > 0
  const itemSubtotal = selectedVariant.price * safeQuantity
  const estimatedShipping = calculateShippingCost("standard", itemSubtotal)

  const savings =
    selectedVariant.compareAtPrice && selectedVariant.compareAtPrice > selectedVariant.price
      ? selectedVariant.compareAtPrice - selectedVariant.price
      : 0

  const qualifiesFreeShipping = itemSubtotal >= SITE_CONFIG.freeShippingThreshold

  const whatsappOrderHref = buildWhatsAppOrderUrl([
    {
      productName,
      variantName: selectedVariant.name || "Standard",
      price: selectedVariant.price,
      quantity: safeQuantity,
      sku: selectedVariant.sku,
      slug: productSlug,
    },
  ])

  const handleVariantChange = (variant: ProductVariant) => {
    setSelectedVariant(variant)
    setQuantity((prev) => Math.min(prev, Math.max(1, variant.stock || 1)))
  }

  const handleAddToCart = () => {
    if (!inStock) return
    addItem({
      productId,
      productName,
      variantId: selectedVariant._id,
      variantName: selectedVariant.name || "Standard",
      price: selectedVariant.price,
      quantity: safeQuantity,
      sku: selectedVariant.sku,
    })
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 1800)
  }

  return (
    <Card className="p-5 md:p-6 border-primary/20 bg-card shadow-sm space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-border/50">
        <div className="flex items-baseline gap-2.5 flex-wrap">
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
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
            inStock ? "bg-emerald-50 text-emerald-700" : "bg-destructive/10 text-destructive"
          }`}
        >
          {inStock ? `${selectedVariant.stock} in stock` : "Out of stock"}
        </span>
      </div>

      <VariantSelector variants={normalizedVariants} onVariantSelect={handleVariantChange} />

      {/* Quantity Selector */}
      <div className="flex items-center justify-between gap-4 pt-1">
        <span className="text-sm font-medium text-foreground">Quantity</span>
        <div className="flex items-center border border-border rounded-lg overflow-hidden bg-background">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={!inStock || safeQuantity <= 1}
            className="p-2.5 hover:bg-muted disabled:opacity-40 transition-colors"
            aria-label="Decrease quantity"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="px-4 py-1.5 text-sm font-semibold min-w-[3rem] text-center">{safeQuantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
            disabled={!inStock || safeQuantity >= maxStock}
            className="p-2.5 hover:bg-muted disabled:opacity-40 transition-colors"
            aria-label="Increase quantity"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live Order Total Preview */}
      <div className="rounded-lg bg-muted/40 border border-border/50 px-4 py-3 text-xs space-y-1">
        <div className="flex justify-between text-muted-foreground">
          <span>
            Items ({safeQuantity} &times; {formatCurrency(selectedVariant.price)})
          </span>
          <span className="font-medium text-foreground">{formatCurrency(itemSubtotal)}</span>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <span>Standard Delivery</span>
          <span className="font-semibold text-primary">
            {estimatedShipping === 0 ? "FREE" : formatCurrency(estimatedShipping)}
          </span>
        </div>
      </div>

      {/* WhatsApp Direct Order CTA */}
      <div className="space-y-2.5 pt-1">
        {inStock ? (
          <a
            href={whatsappOrderHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#15803d] hover:bg-[#166534] text-white px-5 py-3.5 text-base font-semibold shadow-sm hover:shadow transition-all"
          >
            <MessageCircle className="w-5 h-5" />
            Order on WhatsApp ({formatCurrency(itemSubtotal + estimatedShipping)})
          </a>
        ) : (
          <Button type="button" disabled size="lg" className="w-full">
            Currently Out of Stock
          </Button>
        )}

        <Button
          type="button"
          variant={addedToCart ? "secondary" : "outline"}
          size="lg"
          disabled={!inStock}
          onClick={handleAddToCart}
          className="w-full gap-2"
        >
          {addedToCart ? (
            <>
              <Check className="w-4 h-4 text-primary" />
              Added to Cart ({safeQuantity})
            </>
          ) : (
            <>
              <ShoppingCart className="w-4 h-4" />
              Add to Cart (Order Multiple Items)
            </>
          )}
        </Button>

        <p className="text-xs text-muted-foreground text-center pt-1">
          {qualifiesFreeShipping
            ? `Includes FREE Standard Delivery • Direct WhatsApp: ${SITE_CONFIG.whatsappDisplay}`
            : `Add ${formatCurrency(SITE_CONFIG.freeShippingThreshold - itemSubtotal)} more for FREE delivery • WhatsApp: ${SITE_CONFIG.whatsappDisplay}`}
        </p>
      </div>
    </Card>
  )
}
