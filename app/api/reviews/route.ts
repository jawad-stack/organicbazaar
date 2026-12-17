import { NextResponse } from "next/server"
import mongoose from "mongoose"
import { connectDB } from "@/lib/db/connection"
import { Review } from "@/lib/db/models/review"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { productId, customerName, customerEmail, rating, title, content } = body

    if (!productId || !customerName || !customerEmail || !rating || !title || !content) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return NextResponse.json({ error: "Invalid product ID" }, { status: 400 })
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 })
    }

    if (title.trim().length < 5 || title.trim().length > 200) {
      return NextResponse.json({ error: "Title must be between 5 and 200 characters" }, { status: 400 })
    }

    if (content.trim().length < 10 || content.trim().length > 2000) {
      return NextResponse.json({ error: "Review must be between 10 and 2000 characters" }, { status: 400 })
    }

    await connectDB()

    const review = new Review({
      productId: new mongoose.Types.ObjectId(productId),
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      rating: Number(rating),
      title: title.trim(),
      content: content.trim(),
      verified: false,
    })

    await review.save()

    return NextResponse.json(
      {
        _id: String(review._id),
        productId: String(review.productId),
        customerName: review.customerName,
        rating: review.rating,
        title: review.title,
        content: review.content,
        helpful: review.helpful,
        notHelpful: review.notHelpful,
        verified: review.verified,
        createdAt: review.createdAt,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error creating review:", error)
    return NextResponse.json({ error: "Failed to create review" }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get("productId")
    const sortBy = searchParams.get("sortBy") || "newest"
    const limit = Math.min(50, Math.max(1, Number.parseInt(searchParams.get("limit") || "10", 10) || 10))
    const skip = Math.max(0, Number.parseInt(searchParams.get("skip") || "0", 10) || 0)

    if (!productId) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 })
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return NextResponse.json({ reviews: [], total: 0, averageRating: 0 })
    }

    await connectDB()

    let sortOptions: Record<string, 1 | -1> = {}
    switch (sortBy) {
      case "helpful":
        sortOptions = { helpful: -1, createdAt: -1 }
        break
      case "rating-high":
        sortOptions = { rating: -1, createdAt: -1 }
        break
      case "rating-low":
        sortOptions = { rating: 1, createdAt: -1 }
        break
      case "oldest":
        sortOptions = { createdAt: 1 }
        break
      case "newest":
      default:
        sortOptions = { createdAt: -1 }
    }

    const objectId = new mongoose.Types.ObjectId(productId)

    const [reviews, summaryRows] = await Promise.all([
      Review.find({ productId: objectId }).sort(sortOptions).limit(limit).skip(skip).lean(),
      Review.aggregate([
        { $match: { productId: objectId } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            averageRating: { $avg: "$rating" },
          },
        },
      ]),
    ])

    const total = summaryRows[0]?.total || 0
    const averageRating = summaryRows[0]?.averageRating ? Math.round(summaryRows[0].averageRating * 10) / 10 : 0

    const serializedReviews = reviews.map((review: any) => ({
      _id: String(review._id),
      productId: String(review.productId),
      customerName: review.customerName,
      rating: review.rating,
      title: review.title,
      content: review.content,
      helpful: review.helpful,
      notHelpful: review.notHelpful,
      verified: review.verified,
      createdAt: review.createdAt,
    }))

    return NextResponse.json({
      reviews: serializedReviews,
      total,
      averageRating,
    })
  } catch (error) {
    console.error("Error fetching reviews:", error)
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 })
  }
}
