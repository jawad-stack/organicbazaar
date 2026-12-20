"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card } from "@/components/ui/card"
import { useCart } from "@/lib/cart-context"
import { formatCurrency } from "@/lib/format"
import {
  calculateShippingCost,
  PAKISTAN_PROVINCES,
  SHIPPING_METHODS,
  SITE_CONFIG,
  type ShippingMethodId,
} from "@/lib/site-config"
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp"

interface WhatsAppCheckoutState {
  fullName: string
  phone: string
  city: string
  province: string
  streetAddress: string
  shippingMethod: ShippingMethodId
  notes: string
}

export function CheckoutForm() {
  const { items, getTotal } = useCart()
  const [formData, setFormData] = useState<WhatsAppCheckoutState>({
    fullName: "",
    phone: "",
    city: "",
    province: "Punjab",
    streetAddress: "",
    shippingMethod: "standard",
    notes: "",
  })

  const subtotal = getTotal()
  const shippingCost = calculateShippingCost(formData.shippingMethod, subtotal)
  const total = subtotal + shippingCost

  const whatsappUrl = buildWhatsAppOrderUrl(
    items.map((item) => ({
      productName: item.productName,
      variantName: item.variantName,
      price: item.price,
      quantity: item.quantity,
      sku: item.sku,
    })),
    {
      fullName: formData.fullName,
      phone: formData.phone,
      city: formData.city,
      province: formData.province,
      streetAddress: formData.streetAddress,
      shippingMethod: formData.shippingMethod,
      notes: formData.notes,
    },
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) return
    window.open(whatsappUrl, "_blank", "noopener,noreferrer")
  }

  if (items.length === 0) {
    return (
      <Card className="p-8 text-center space-y-4">
        <h2 className="text-2xl font-bold text-foreground">Your Cart is Empty</h2>
        <p className="text-muted-foreground">
          Add products to your cart or tap &ldquo;Order on WhatsApp&rdquo; on any product to send your order directly.
        </p>
        <Button asChild size="lg">
          <Link href="/products">Browse Products</Link>
        </Button>
      </Card>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="p-6 space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Delivery Details (Optional)</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Fill in your address to pre-fill the WhatsApp message, or click Order immediately to send your cart.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="fullName">Your Name</Label>
            <Input
              id="fullName"
              placeholder="e.g., Ahmad Raza"
              value={formData.fullName}
              onChange={(e) => setFormData((prev) => ({ ...prev, fullName: e.target.value }))}
            />
          </div>
          <div>
            <Label htmlFor="phone">Mobile / WhatsApp Number</Label>
            <Input
              id="phone"
              placeholder="+92 3XX XXXXXXX"
              value={formData.phone}
              onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="city">City</Label>
            <Input
              id="city"
              placeholder="e.g., Lahore, Islamabad, Karachi"
              value={formData.city}
              onChange={(e) => setFormData((prev) => ({ ...prev, city: e.target.value }))}
            />
          </div>
          <div>
            <Label htmlFor="province">Province / Region</Label>
            <Select
              value={formData.province}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, province: value }))}
            >
              <SelectTrigger id="province">
                <SelectValue placeholder="Select province" />
              </SelectTrigger>
              <SelectContent>
                {PAKISTAN_PROVINCES.map((prov) => (
                  <SelectItem key={prov} value={prov}>
                    {prov}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label htmlFor="streetAddress">Delivery Address</Label>
          <Input
            id="streetAddress"
            placeholder="House / Street / Block / Area"
            value={formData.streetAddress}
            onChange={(e) => setFormData((prev) => ({ ...prev, streetAddress: e.target.value }))}
          />
        </div>

        <div>
          <Label className="mb-2 block">Delivery Speed</Label>
          <div className="space-y-2.5">
            {Object.values(SHIPPING_METHODS).map((method) => {
              const cost = method.freeOverThreshold && subtotal >= SITE_CONFIG.freeShippingThreshold ? 0 : method.cost
              return (
                <label
                  key={method.id}
                  className={`flex items-center cursor-pointer p-3 border rounded-lg transition-colors ${
                    formData.shippingMethod === method.id ? "border-primary bg-primary/5" : "hover:bg-muted/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="shippingMethod"
                    value={method.id}
                    checked={formData.shippingMethod === method.id}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, shippingMethod: e.target.value as ShippingMethodId }))
                    }
                    className="w-4 h-4 accent-primary"
                  />
                  <div className="ml-3 flex-1">
                    <div className="font-medium text-sm text-foreground">{method.label}</div>
                    <div className="text-xs text-muted-foreground">{method.eta}</div>
                  </div>
                  <span className="font-semibold text-primary text-sm">
                    {cost === 0 ? "FREE" : formatCurrency(cost)}
                  </span>
                </label>
              )
            })}
          </div>
        </div>

        <div>
          <Label htmlFor="notes">Order Notes (Optional)</Label>
          <Textarea
            id="notes"
            rows={2}
            placeholder="Preferred delivery timing or special instructions..."
            value={formData.notes}
            onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
          />
        </div>
      </Card>

      <Card className="p-6 bg-muted/40">
        <h3 className="text-lg font-semibold mb-4">Complete Order Breakdown</h3>
        <div className="space-y-2 mb-4">
          {items.map((item) => (
            <div key={`${item.productId}-${item.variantId}`} className="flex justify-between text-sm">
              <span>
                {item.productName} ({item.variantName}) &times; {item.quantity}
              </span>
              <span className="font-medium">{formatCurrency(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="border-t pt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery ({SHIPPING_METHODS[formData.shippingMethod].label}):</span>
            <span className="font-medium text-primary">
              {shippingCost === 0 ? "FREE" : formatCurrency(shippingCost)}
            </span>
          </div>
          <div className="flex justify-between text-lg font-bold border-t pt-2">
            <span>Total Payable:</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
      </Card>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white px-6 py-4 text-base font-semibold shadow-md transition-colors"
      >
        <MessageCircle className="w-5 h-5" />
        Order on WhatsApp ({formatCurrency(total)}) &rarr; {SITE_CONFIG.whatsappDisplay}
      </a>
    </form>
  )
}
