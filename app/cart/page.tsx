"use client"

import Link from "next/link"
import { Trash2, Plus, Minus, ArrowRight, MessageCircle, Truck } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatCurrency } from "@/lib/format"
import { calculateShippingCost, SITE_CONFIG } from "@/lib/site-config"
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp"

export default function CartPage() {
  const { items, removeItem, updateQuantity, getTotal, clearCart } = useCart()

  const subtotal = getTotal()
  const freeThreshold = SITE_CONFIG.freeShippingThreshold
  const remainingForFree = Math.max(0, freeThreshold - subtotal)
  const progressPct = Math.min(100, Math.round((subtotal / freeThreshold) * 100))
  const estimatedShipping = calculateShippingCost("standard", subtotal)
  const total = subtotal + estimatedShipping

  const directWhatsAppOrderUrl = buildWhatsAppOrderUrl(
    items.map((item) => ({
      productName: item.productName,
      variantName: item.variantName,
      price: item.price,
      quantity: item.quantity,
      sku: item.sku,
    })),
  )

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md text-center space-y-4 py-16">
          <h1 className="text-3xl font-bold text-foreground">Your Cart is Empty</h1>
          <p className="text-muted-foreground">
            Explore our pure Bilona Desi Ghee, raw honey, and organic pantry essentials — order directly on WhatsApp in one tap.
          </p>
          <Button asChild size="lg" className="gap-2">
            <Link href="/products">
              Shop Pure Products
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-10 md:py-14">
        <h1 className="text-3xl md:text-4xl font-bold mb-6">Your Order Cart</h1>

        {/* Free Shipping Progress Banner */}
        <Card className="p-4 mb-8 border-primary/20 bg-primary/5">
          <div className="flex items-center justify-between gap-4 mb-2 text-sm">
            <div className="flex items-center gap-2 font-medium text-foreground">
              <Truck className="w-4 h-4 text-primary" />
              {remainingForFree === 0 ? (
                <span className="text-primary font-semibold">
                  Congratulations! You unlocked FREE Standard Delivery across Pakistan.
                </span>
              ) : (
                <span>
                  Add <strong className="text-primary">{formatCurrency(remainingForFree)}</strong> more for FREE Standard Delivery across Pakistan
                </span>
              )}
            </div>
            <span className="text-xs font-semibold text-primary">{progressPct}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
            <div className="h-full bg-primary transition-all duration-300" style={{ width: `${progressPct}%` }} />
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <Card key={`${item.productId}-${item.variantId}`} className="p-6 flex flex-col sm:flex-row gap-6">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-1">{item.productName}</h3>
                  <p className="text-sm text-muted-foreground mb-1">Pack: {item.variantName}</p>
                  {item.sku && <p className="text-xs text-muted-foreground mb-3">SKU: {item.sku}</p>}
                  <p className="text-lg font-bold text-primary">{formatCurrency(item.price)}</p>
                </div>

                <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between gap-3">
                  <div className="flex items-center border rounded-lg">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.variantId, item.quantity - 1)}
                      className="p-2 hover:bg-muted"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-4 py-2 font-medium text-sm">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.variantId, item.quantity + 1)}
                      className="p-2 hover:bg-muted"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="font-semibold text-base">{formatCurrency(item.price * item.quantity)}</p>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeItem(item.productId, item.variantId)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    Remove
                  </Button>
                </div>
              </Card>
            ))}

            <Button type="button" variant="outline" onClick={clearCart} className="text-destructive">
              Clear Cart
            </Button>
          </div>

          <div>
            <Card className="p-6 sticky top-20 space-y-4 border-primary/20">
              <h2 className="text-xl font-bold">WhatsApp Order Summary</h2>

              <div className="space-y-3 border-b pb-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Standard Delivery:</span>
                  <span className="font-medium text-primary">
                    {estimatedShipping === 0 ? "FREE" : formatCurrency(estimatedShipping)}
                  </span>
                </div>
              </div>

              <div className="flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span>{formatCurrency(total)}</span>
              </div>

              <a
                href={directWhatsAppOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white px-5 py-3 text-base font-semibold shadow-sm transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                Order Now on WhatsApp
              </a>

              <Button asChild variant="outline" size="lg" className="w-full">
                <Link href="/checkout">Add Delivery Details &amp; Order</Link>
              </Button>

              <Button asChild variant="ghost" className="w-full">
                <Link href="/products">Continue Shopping</Link>
              </Button>

              <p className="text-xs text-muted-foreground text-center pt-1">
                Complete order summary is sent directly to WhatsApp{" "}
                <span className="font-semibold text-foreground">{SITE_CONFIG.whatsappDisplay}</span>.
              </p>
            </Card>
          </div>
        </div>
      </div>
    </main>
  )
}
