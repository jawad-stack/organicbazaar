import { NextResponse } from "next/server"
import { z } from "zod"
import { connectDB } from "@/lib/db/connection"
import { Subscriber } from "@/lib/db/models/subscriber"

const subscribeSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  source: z.string().trim().max(50).optional(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = subscribeSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email address" },
        { status: 400 },
      )
    }

    await connectDB()

    const { email, source } = parsed.data
    const existing = await Subscriber.findOne({ email: email.toLowerCase() }).lean()

    if (existing) {
      return NextResponse.json({
        success: true,
        alreadySubscribed: true,
        message: "You are already subscribed to Organic Bazaar updates!",
      })
    }

    await Subscriber.create({
      email: email.toLowerCase(),
      source: source || "storefront",
    })

    return NextResponse.json(
      {
        success: true,
        alreadySubscribed: false,
        message: "Shukriya! You are subscribed for fresh harvest updates & exclusive offers.",
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Newsletter subscription error:", error)
    return NextResponse.json({ error: "Failed to subscribe right now. Please try again." }, { status: 500 })
  }
}
