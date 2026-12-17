export const SITE_CONFIG = {
  name: "Organic Bazaar",
  tagline: "Pure Pakistani Desi Ghee, Raw Honey & Organic Pantry",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://organicbazaar.online",
  email: "organicbazaarofficial@gmail.com",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/[^0-9]/g, "") || "",
  country: "Pakistan",
  currency: "PKR",
  currencySymbol: "Rs.",
  freeShippingThreshold: 1500,
  supportHours: "Monday - Saturday, 9:00 AM - 7:00 PM PKT",
  originLocation: "Lahore, Punjab, Pakistan",
  legalName: "Organic Bazaar",
} as const

export const PAKISTAN_PROVINCES = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Islamabad Capital Territory",
  "Balochistan",
  "Azad Jammu & Kashmir",
  "Gilgit-Baltistan",
] as const

export type ShippingMethodId = "standard" | "express" | "overnight"

export const SHIPPING_METHODS: Record<
  ShippingMethodId,
  {
    id: ShippingMethodId
    label: string
    eta: string
    cost: number
    freeOverThreshold?: boolean
  }
> = {
  standard: {
    id: "standard",
    label: "Standard Nationwide Delivery",
    eta: "3-5 business days across Pakistan",
    cost: 150,
    freeOverThreshold: true,
  },
  express: {
    id: "express",
    label: "Express Courier Delivery",
    eta: "1-2 business days (Major Cities)",
    cost: 250,
  },
  overnight: {
    id: "overnight",
    label: "Same-Day / Next-Day Priority",
    eta: "Next business day (Lahore, Islamabad, Karachi)",
    cost: 500,
  },
}

export type PaymentMethodId = "cod" | "easypaisa_jazzcash" | "bank_transfer"

export const PAYMENT_METHODS: Record<
  PaymentMethodId,
  {
    id: PaymentMethodId
    label: string
    shortLabel: string
    description: string
    instructions: string
  }
> = {
  cod: {
    id: "cod",
    label: "Cash on Delivery (COD)",
    shortLabel: "Cash on Delivery",
    description: "Pay in cash to the rider when your sealed parcel arrives at your doorstep.",
    instructions:
      "Please keep the exact cash amount ready at delivery. Our rider will hand over your sealed order at your doorstep.",
  },
  easypaisa_jazzcash: {
    id: "easypaisa_jazzcash",
    label: "Easypaisa / JazzCash",
    shortLabel: "Easypaisa / JazzCash",
    description: "Pay seamlessly via mobile wallet; we share wallet details right after confirmation.",
    instructions:
      "Our team will share our official Easypaisa / JazzCash account details on email or WhatsApp along with your order number before dispatch.",
  },
  bank_transfer: {
    id: "bank_transfer",
    label: "Bank Transfer (IBFT / Raast)",
    shortLabel: "Bank Transfer",
    description: "Direct online bank transfer before dispatch with zero extra fee.",
    instructions:
      "Our team will send our IBAN / Raast payment details via email or WhatsApp referencing your order number for quick verification.",
  },
}

export function calculateShippingCost(method: string, subtotal: number): number {
  const key = (method in SHIPPING_METHODS ? method : "standard") as ShippingMethodId
  const config = SHIPPING_METHODS[key]
  if (config.freeOverThreshold && subtotal >= SITE_CONFIG.freeShippingThreshold) {
    return 0
  }
  return config.cost
}

export function getWhatsAppUrl(message?: string): string | null {
  if (!SITE_CONFIG.whatsappNumber) return null
  const text = message ? `?text=${encodeURIComponent(message)}` : ""
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}${text}`
}
