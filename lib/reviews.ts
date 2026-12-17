import mongoose from "mongoose"
import { connectDB } from "@/lib/db/connection"
import { Review } from "@/lib/db/models/review"

export interface RatingSummary {
  averageRating: number
  reviewCount: number
}

/**
 * Fetches aggregated ratings and review counts for one or more products in a single DB query.
 */
export async function getProductRatingSummaries(
  productIds: string[],
): Promise<Record<string, RatingSummary>> {
  const validIds = productIds
    .filter((id) => mongoose.Types.ObjectId.isValid(id))
    .map((id) => new mongoose.Types.ObjectId(id))

  if (validIds.length === 0) return {}

  await connectDB()

  const rows = await Review.aggregate([
    { $match: { productId: { $in: validIds } } },
    {
      $group: {
        _id: "$productId",
        averageRating: { $avg: "$rating" },
        reviewCount: { $sum: 1 },
      },
    },
  ])

  const summaryMap: Record<string, RatingSummary> = {}
  for (const row of rows) {
    summaryMap[String(row._id)] = {
      averageRating: Math.round((row.averageRating || 0) * 10) / 10,
      reviewCount: row.reviewCount || 0,
    }
  }
  return summaryMap
}
