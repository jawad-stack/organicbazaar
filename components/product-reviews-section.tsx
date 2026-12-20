"use client"

import { useState } from "react"
import { ReviewsList } from "@/components/reviews-list"
import { ReviewForm } from "@/components/review-form"

interface ProductReviewsSectionProps {
  productId: string
}

export function ProductReviewsSection({ productId }: ProductReviewsSectionProps) {
  const [refreshKey, setRefreshKey] = useState(0)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <ReviewsList key={refreshKey} productId={productId} />
      </div>
      <div>
        <ReviewForm productId={productId} onReviewSubmitted={() => setRefreshKey((prev) => prev + 1)} />
      </div>
    </div>
  )
}
