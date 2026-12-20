import type { Metadata } from "next"
import { Suspense } from "react"
import { OrderConfirmationContent } from "@/components/order-confirmation-content"
import OrderConfirmationLoading from "./loading"

export const metadata: Metadata = {
  title: "Order Confirmation | Organic Bazaar Pakistan",
  robots: {
    index: false,
    follow: false,
  },
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<OrderConfirmationLoading />}>
      <OrderConfirmationContent />
    </Suspense>
  )
}
