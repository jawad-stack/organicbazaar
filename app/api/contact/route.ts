import { NextResponse } from "next/server"
import { z } from "zod"
import { connectDB } from "@/lib/db/connection"
import { ContactMessage } from "@/lib/db/models/contact-message"

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email address"),
  subject: z.string().trim().min(3, "Please enter a subject").max(200),
  message: z.string().trim().min(10, "Please share a bit more detail in your message").max(4000),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = contactSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check all required fields" },
        { status: 400 },
      )
    }

    await connectDB()
    const created = await ContactMessage.create(parsed.data)

    return NextResponse.json(
      {
        success: true,
        id: String(created._id),
        message: "Shukriya! Your message has been received. Our team will reply within 24 hours.",
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Contact form error:", error)
    return NextResponse.json({ error: "Unable to send your message right now. Please try again." }, { status: 500 })
  }
}
