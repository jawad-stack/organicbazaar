import { cleanDisplayTitle, formatCurrency } from "@/lib/format"
import {
  calculateShippingCost,
  getWhatsAppUrl,
  SHIPPING_METHODS,
  SITE_CONFIG,
  type ShippingMethodId,
} from "@/lib/site-config"

export interface WhatsAppOrderItem {
  productName: string
  variantName?: string
  price: number
  quantity: number
  sku?: string
  slug?: string
}

export interface WhatsAppCustomerDetails {
  fullName?: string
  phone?: string
  city?: string
  province?: string
  streetAddress?: string
  notes?: string
  shippingMethod?: ShippingMethodId
}

/**
 * Formats a complete, readable WhatsApp order message including item breakdown,
 * pricing, shipping, and optional delivery details, then returns the wa.me URL.
 */
export function buildWhatsAppOrderUrl(
  items: WhatsAppOrderItem[],
  customer?: WhatsAppCustomerDetails,
): string {
  const shippingMethod: ShippingMethodId = customer?.shippingMethod || "standard"
  const subtotal = items.reduce((sum, item) => sum + Number(item.price || 0) * Math.max(1, Number(item.quantity || 1)), 0)
  const shippingCost = calculateShippingCost(shippingMethod, subtotal)
  const total = subtotal + shippingCost
  const shippingInfo = SHIPPING_METHODS[shippingMethod]

  const lines: string[] = [
    `*New Order - ${SITE_CONFIG.name}*`,
    "",
    "*Order Items:*",
  ]

  items.forEach((item, index) => {
    const qty = Math.max(1, Number(item.quantity || 1))
    const unitPrice = Number(item.price || 0)
    const lineTotal = unitPrice * qty
    const name = cleanDisplayTitle(item.productName)
    const pack = item.variantName ? ` (${item.variantName})` : ""
    const skuPart = item.sku ? ` [SKU: ${item.sku}]` : ""
    lines.push(
      `${index + 1}. *${name}*${pack}${skuPart}`,
      `   Qty: ${qty} x ${formatCurrency(unitPrice)} = *${formatCurrency(lineTotal)}*`,
    )
    if (item.slug) {
      lines.push(`   Link: ${SITE_CONFIG.url}/products/${encodeURIComponent(item.slug)}`)
    }
  })

  lines.push(
    "",
    "*Order Summary:*",
    `• Subtotal: ${formatCurrency(subtotal)}`,
    `• Delivery (${shippingInfo.label}): ${shippingCost === 0 ? "FREE" : formatCurrency(shippingCost)}`,
    `• *Total Payable: ${formatCurrency(total)}*`,
  )

  const hasCustomerFields = Boolean(
    customer?.fullName?.trim() ||
      customer?.phone?.trim() ||
      customer?.city?.trim() ||
      customer?.streetAddress?.trim() ||
      customer?.notes?.trim(),
  )

  if (hasCustomerFields) {
    lines.push("", "*Delivery Details:*")
    if (customer?.fullName?.trim()) lines.push(`• Name: ${customer.fullName.trim()}`)
    if (customer?.phone?.trim()) lines.push(`• Phone: ${customer.phone.trim()}`)
    if (customer?.streetAddress?.trim()) lines.push(`• Address: ${customer.streetAddress.trim()}`)
    const locationParts = [customer?.city?.trim(), customer?.province?.trim()].filter(Boolean)
    if (locationParts.length > 0) lines.push(`• City / Region: ${locationParts.join(", ")}, Pakistan`)
    if (customer?.notes?.trim()) lines.push(`• Notes: ${customer.notes.trim()}`)
  } else {
    lines.push("", "Please confirm delivery availability and share total confirmation.")
  }

  return getWhatsAppUrl(lines.join("\n"))
}
