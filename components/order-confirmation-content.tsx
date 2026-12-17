"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatCurrency } from "@/lib/format"
import {
  getWhatsAppUrl,
  PAYMENT_METHODS,
  SHIPPING_METHODS,
  SITE_CONFIG,
  type PaymentMethodId,
  type ShippingMethodId,
} from "@/lib/site-config"

declare global {
  interface Window {
    gtag?: (...args: any[]) => void
  }
}

interface Order {
  _id: string
  orderNumber: string
  customerFirstName: string
  customerLastName: string
  customerEmail: string
  customerPhone: string
  shippingAddress: {
    street: string
    city: string
    state: string
    postalCode: string
    country: string
  }
  shippingMethod: string
  shippingCost: number
  paymentMethod?: string
  total: number
  status: string
  lineItems: Array<{
    productName: string
    variantName: string
    quantity: number
    price: number
  }>
  createdAt: string
}

export function OrderConfirmationContent() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get("orderId")

  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!orderId) {
      setError("Order ID not provided")
      setLoading(false)
      return
    }

    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", "conversion", {
        send_to: "AW-17816832290/TkLeCLPIytYbEKKS3a9C",
        transaction_id: orderId,
      })
    }

    const fetchOrder = async () => {
      try {
        const response = await fetch(`/api/orders?orderId=${encodeURIComponent(orderId)}`)
        if (!response.ok) {
          throw new Error("Failed to fetch order details")
        }
        const data = await response.json()
        setOrder(data)
      } catch (err: any) {
        console.error("Error fetching order:", err)
        setError(err.message || "Failed to load order details")
      } finally {
        setLoading(false)
      }
    }

    fetchOrder()
  }, [orderId])

  if (loading) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-muted border-t-primary rounded-full mx-auto mb-4" />
          <p className="text-muted-foreground">Loading order details...</p>
        </div>
      </main>
    )
  }

  if (error || !order) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <h1 className="text-2xl font-bold text-destructive mb-4">Error</h1>
          <p className="text-muted-foreground mb-6">{error || "Order not found"}</p>
          <Button asChild>
            <Link href="/products">Continue Shopping</Link>
          </Button>
        </Card>
      </main>
    )
  }

  const shippingKey = (order.shippingMethod in SHIPPING_METHODS ? order.shippingMethod : "standard") as ShippingMethodId
  const paymentKey = (order.paymentMethod && order.paymentMethod in PAYMENT_METHODS
    ? order.paymentMethod
    : "cod") as PaymentMethodId
  const shippingInfo = SHIPPING_METHODS[shippingKey]
  const paymentInfo = PAYMENT_METHODS[paymentKey]
  const whatsappTrackHref = getWhatsAppUrl(
    `Assalam-o-Alaikum Organic Bazaar! I just placed order ${order.orderNumber} (${formatCurrency(order.total)}). Please share updates when ready.`,
  )

  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
            <svg className="w-8 h-8 text-primary" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">Order Confirmed!</h1>
          <p className="text-base md:text-lg text-muted-foreground mb-2">
            Shukriya for choosing Organic Bazaar, {order.customerFirstName}!
          </p>
          <p className="text-sm text-muted-foreground">
            Order Number: <span className="font-semibold text-foreground">{order.orderNumber}</span>
          </p>
        </div>

        <div className="space-y-6">
          <Card className="p-6 bg-primary/5 border-primary/20">
            <p className="text-sm text-foreground">
              Order confirmation details recorded for <span className="font-semibold">{order.customerEmail}</span>. Keep
              your order number <span className="font-semibold">{order.orderNumber}</span> handy for delivery updates.
            </p>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Order Items</h2>
            <div className="space-y-3 border-b pb-4 mb-4">
              {order.lineItems.map((item, index) => (
                <div key={index} className="flex justify-between">
                  <div>
                    <p className="font-medium">{item.productName}</p>
                    <p className="text-sm text-muted-foreground">{item.variantName}</p>
                    <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-medium">{formatCurrency((item.price || 0) * (item.quantity || 0))}</p>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping:</span>
                <span>{order.shippingCost === 0 ? "FREE" : formatCurrency(order.shippingCost || 0)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t">
                <span>Total:</span>
                <span>{formatCurrency(order.total || 0)}</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Delivery Details</h2>
            <div className="text-sm text-muted-foreground space-y-1">
              <p className="font-medium text-foreground">
                {order.customerFirstName} {order.customerLastName}
              </p>
              <p>{order?.shippingAddress?.street}</p>
              <p>
                {order?.shippingAddress?.city}, {order?.shippingAddress?.state} {order?.shippingAddress?.postalCode}
              </p>
              <p>{order?.shippingAddress?.country || SITE_CONFIG.country}</p>
              <p className="pt-2">{order.customerPhone}</p>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-6">
              <h2 className="text-base font-semibold mb-2">Shipping Method</h2>
              <p className="text-sm font-medium text-foreground">{shippingInfo.label}</p>
              <p className="text-xs text-muted-foreground mt-1">{shippingInfo.eta}</p>
            </Card>

            <Card className="p-6">
              <h2 className="text-base font-semibold mb-2">Payment Method</h2>
              <p className="text-sm font-medium text-foreground">{paymentInfo.label}</p>
              <p className="text-xs text-muted-foreground mt-1">{paymentInfo.instructions}</p>
            </Card>
          </div>

          <Card className="p-6 bg-amber-50 border-amber-200">
            <h2 className="text-lg font-semibold mb-1 text-amber-900">Order Status</h2>
            <p className="text-sm text-amber-800 mb-2">
              <span className="capitalize font-medium">{order.status}</span>
            </p>
            <p className="text-sm text-amber-700">
              We are carefully packing and sealing your batch for dispatch across Pakistan.
            </p>
          </Card>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button asChild className="flex-1">
              <Link href="/products">Continue Shopping</Link>
            </Button>
            {whatsappTrackHref && (
              <Button asChild variant="outline" className="flex-1 bg-transparent">
                <Link href={whatsappTrackHref} target="_blank" rel="noopener noreferrer">
                  Confirm on WhatsApp
                </Link>
              </Button>
            )}
            <Button asChild variant="outline" className="flex-1 bg-transparent">
              <Link href="/">Return Home</Link>
            </Button>
          </div>

          <div className="text-center p-6 bg-muted/50 rounded-lg">
            <p className="text-sm text-muted-foreground mb-2">Questions about your order?</p>
            <p className="text-sm">
              Email us at{" "}
              <a href={`mailto:${SITE_CONFIG.email}`} className="text-primary hover:underline font-medium">
                {SITE_CONFIG.email}
              </a>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
