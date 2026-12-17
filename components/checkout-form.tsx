"use client"

import type React from "react"
import { useState } from "react"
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
  PAYMENT_METHODS,
  SHIPPING_METHODS,
  SITE_CONFIG,
  type PaymentMethodId,
  type ShippingMethodId,
} from "@/lib/site-config"

interface CheckoutFormData {
  firstName: string
  lastName: string
  email: string
  phone: string
  shippingStreet: string
  shippingCity: string
  shippingState: string
  shippingPostalCode: string
  shippingCountry: string
  sameAsBilling: boolean
  billingStreet: string
  billingCity: string
  billingState: string
  billingPostalCode: string
  billingCountry: string
  shippingMethod: ShippingMethodId
  paymentMethod: PaymentMethodId
  deliveryNotes: string
}

export function CheckoutForm() {
  const { items, getTotal, clearCart } = useCart()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const [formData, setFormData] = useState<CheckoutFormData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    shippingStreet: "",
    shippingCity: "",
    shippingState: "Punjab",
    shippingPostalCode: "",
    shippingCountry: SITE_CONFIG.country,
    sameAsBilling: true,
    billingStreet: "",
    billingCity: "",
    billingState: "Punjab",
    billingPostalCode: "",
    billingCountry: SITE_CONFIG.country,
    shippingMethod: "standard",
    paymentMethod: "cod",
    deliveryNotes: "",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSelectChange = (name: keyof CheckoutFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, sameAsBilling: e.target.checked }))
  }

  const subtotal = getTotal()
  const effectiveShippingCost = calculateShippingCost(formData.shippingMethod, subtotal)
  const total = subtotal + effectiveShippingCost

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      if (
        !formData.firstName ||
        !formData.lastName ||
        !formData.email ||
        !formData.phone ||
        !formData.shippingStreet ||
        !formData.shippingCity ||
        !formData.shippingState ||
        !formData.shippingPostalCode
      ) {
        throw new Error("Please fill in all required fields")
      }

      if (items.length === 0) {
        throw new Error("Your cart is empty")
      }

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lineItems: items,
          subtotal,
          shippingCost: effectiveShippingCost,
          total,
          customerEmail: formData.email,
          customerPhone: formData.phone,
          customerFirstName: formData.firstName,
          customerLastName: formData.lastName,
          shippingAddress: {
            street: formData.shippingStreet,
            city: formData.shippingCity,
            state: formData.shippingState,
            postalCode: formData.shippingPostalCode,
            country: formData.shippingCountry,
          },
          billingAddress: formData.sameAsBilling
            ? null
            : {
                street: formData.billingStreet,
                city: formData.billingCity,
                state: formData.billingState,
                postalCode: formData.billingPostalCode,
                country: formData.billingCountry,
              },
          shippingMethod: formData.shippingMethod,
          paymentMethod: formData.paymentMethod,
          deliveryNotes: formData.deliveryNotes,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Failed to create order")
      }

      const { orderId } = await response.json()

      setSuccess(true)
      clearCart()

      setTimeout(() => {
        window.location.href = `/order-confirmation?orderId=${orderId}`
      }, 1200)
    } catch (err: any) {
      console.error("Checkout error:", err)
      setError(err.message || "An error occurred during checkout")
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <Card className="p-8 text-center">
        <h2 className="text-2xl font-bold text-primary mb-3">Order Submitted!</h2>
        <p className="text-muted-foreground">Redirecting to your order confirmation...</p>
      </Card>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/30 text-destructive rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Customer Information */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Customer Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="firstName">First Name *</Label>
            <Input
              id="firstName"
              name="firstName"
              placeholder="e.g., Ahmad"
              value={formData.firstName}
              onChange={handleInputChange}
              required
            />
          </div>
          <div>
            <Label htmlFor="lastName">Last Name *</Label>
            <Input
              id="lastName"
              name="lastName"
              placeholder="e.g., Raza"
              value={formData.lastName}
              onChange={handleInputChange}
              required
            />
          </div>
          <div>
            <Label htmlFor="email">Email Address *</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
          </div>
          <div>
            <Label htmlFor="phone">Mobile / WhatsApp Number *</Label>
            <Input
              id="phone"
              name="phone"
              placeholder="+92 300 1234567"
              value={formData.phone}
              onChange={handleInputChange}
              required
            />
          </div>
        </div>
      </Card>

      {/* Shipping Address */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Delivery Address (Pakistan)</h3>
        <div className="space-y-4">
          <div>
            <Label htmlFor="shippingStreet">House / Street / Sector / Mohalla *</Label>
            <Input
              id="shippingStreet"
              name="shippingStreet"
              placeholder="House 14, Block K, Gulberg II"
              value={formData.shippingStreet}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="shippingCity">City *</Label>
              <Input
                id="shippingCity"
                name="shippingCity"
                placeholder="Lahore"
                value={formData.shippingCity}
                onChange={handleInputChange}
                required
              />
            </div>
            <div>
              <Label htmlFor="shippingState">Province / Territory *</Label>
              <Select
                value={formData.shippingState}
                onValueChange={(val) => handleSelectChange("shippingState", val)}
              >
                <SelectTrigger id="shippingState">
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
            <div>
              <Label htmlFor="shippingPostalCode">Postal Code *</Label>
              <Input
                id="shippingPostalCode"
                name="shippingPostalCode"
                placeholder="54000"
                value={formData.shippingPostalCode}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>
          <div>
            <Label htmlFor="shippingCountry">Country</Label>
            <Input
              id="shippingCountry"
              name="shippingCountry"
              value={formData.shippingCountry}
              onChange={handleInputChange}
            />
          </div>
        </div>
      </Card>

      {/* Billing Address */}
      <Card className="p-6">
        <div className="flex items-center mb-4">
          <input
            id="sameAsBilling"
            name="sameAsBilling"
            type="checkbox"
            checked={formData.sameAsBilling}
            onChange={handleCheckboxChange}
            className="w-4 h-4 accent-primary"
          />
          <Label htmlFor="sameAsBilling" className="ml-2 cursor-pointer">
            Billing address same as delivery address
          </Label>
        </div>

        {!formData.sameAsBilling && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Billing Address</h3>
            <div>
              <Label htmlFor="billingStreet">Street Address *</Label>
              <Input
                id="billingStreet"
                name="billingStreet"
                value={formData.billingStreet}
                onChange={handleInputChange}
                required={!formData.sameAsBilling}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="billingCity">City *</Label>
                <Input
                  id="billingCity"
                  name="billingCity"
                  value={formData.billingCity}
                  onChange={handleInputChange}
                  required={!formData.sameAsBilling}
                />
              </div>
              <div>
                <Label htmlFor="billingState">Province *</Label>
                <Input
                  id="billingState"
                  name="billingState"
                  value={formData.billingState}
                  onChange={handleInputChange}
                  required={!formData.sameAsBilling}
                />
              </div>
              <div>
                <Label htmlFor="billingPostalCode">Postal Code *</Label>
                <Input
                  id="billingPostalCode"
                  name="billingPostalCode"
                  value={formData.billingPostalCode}
                  onChange={handleInputChange}
                  required={!formData.sameAsBilling}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="billingCountry">Country</Label>
              <Input
                id="billingCountry"
                name="billingCountry"
                value={formData.billingCountry}
                onChange={handleInputChange}
              />
            </div>
          </div>
        )}
      </Card>

      {/* Shipping Method */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Delivery Method</h3>
        <div className="space-y-3">
          {Object.values(SHIPPING_METHODS).map((method) => {
            const methodCost = method.freeOverThreshold && subtotal >= SITE_CONFIG.freeShippingThreshold ? 0 : method.cost
            return (
              <label
                key={method.id}
                className={`flex items-center cursor-pointer p-3.5 border rounded-lg transition-colors ${
                  formData.shippingMethod === method.id ? "border-primary bg-primary/5" : "hover:bg-muted/50"
                }`}
              >
                <input
                  type="radio"
                  name="shippingMethod"
                  value={method.id}
                  checked={formData.shippingMethod === method.id}
                  onChange={(e) => handleSelectChange("shippingMethod", e.target.value)}
                  className="w-4 h-4 accent-primary"
                />
                <div className="ml-3 flex-1">
                  <div className="font-medium text-sm text-foreground">{method.label}</div>
                  <div className="text-xs text-muted-foreground">{method.eta}</div>
                </div>
                <span className="font-semibold text-primary text-sm">
                  {methodCost === 0 ? "FREE" : formatCurrency(methodCost)}
                </span>
              </label>
            )
          })}
        </div>

        <div className="mt-4">
          <Label htmlFor="deliveryNotes">Delivery Instructions (Optional)</Label>
          <Textarea
            id="deliveryNotes"
            name="deliveryNotes"
            value={formData.deliveryNotes}
            onChange={handleInputChange}
            placeholder="e.g., Call before rider arrives, leave with guard, preferred delivery time..."
            rows={3}
          />
        </div>
      </Card>

      {/* Payment Method */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Payment Method</h3>
        <div className="space-y-3">
          {Object.values(PAYMENT_METHODS).map((pm) => (
            <label
              key={pm.id}
              className={`flex items-start cursor-pointer p-3.5 border rounded-lg transition-colors ${
                formData.paymentMethod === pm.id ? "border-primary bg-primary/5" : "hover:bg-muted/50"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={pm.id}
                checked={formData.paymentMethod === pm.id}
                onChange={(e) => handleSelectChange("paymentMethod", e.target.value)}
                className="w-4 h-4 mt-0.5 accent-primary"
              />
              <div className="ml-3">
                <div className="font-medium text-sm text-foreground">{pm.label}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{pm.description}</div>
              </div>
            </label>
          ))}
        </div>
      </Card>

      {/* Order Summary */}
      <Card className="p-6 bg-muted/40">
        <h3 className="text-lg font-semibold mb-4">Order Summary</h3>
        <div className="space-y-2 mb-4">
          {items.map((item) => (
            <div key={`${item.productId}-${item.variantId}`} className="flex justify-between text-sm">
              <span>
                {item.productName} ({item.variantName}) x {item.quantity}
              </span>
              <span>{formatCurrency(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="border-t pt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping ({SHIPPING_METHODS[formData.shippingMethod].label}):</span>
            <span className="font-medium text-primary">
              {effectiveShippingCost === 0 ? "FREE" : formatCurrency(effectiveShippingCost)}
            </span>
          </div>
          <div className="flex justify-between text-lg font-bold border-t pt-2">
            <span>Total:</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
      </Card>

      <Button type="submit" size="lg" className="w-full" disabled={loading || items.length === 0}>
        {loading ? "Placing Order..." : `Place Order (${formatCurrency(total)})`}
      </Button>
    </form>
  )
}
