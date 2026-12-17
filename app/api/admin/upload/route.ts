import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db/connection"
import { Product } from "@/lib/db/models/product"
import { requireAdmin } from "@/lib/auth/admin"
import { v2 as cloudinary } from "cloudinary"

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
})

export async function POST(request: Request) {
  try {
    const authError = await requireAdmin(request)
    if (authError) return authError

    const body = await request.json()
    const { productSlug, filename, data } = body

    if (!productSlug || !filename || !data) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 })
    }

    const matches = data.match(/^data:(image\/(png|jpeg|jpg|webp|gif|svg\+xml));base64,(.*)$/)
    if (!matches) {
      return NextResponse.json({ error: "Invalid image data format" }, { status: 400 })
    }

    const base64Data = matches[3]
    const buffer = Buffer.from(base64Data, "base64")

    const uploadResult: any = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "products",
          public_id: `${productSlug}_${Date.now()}`,
          overwrite: false,
          resource_type: "auto",
          transformation: [{ width: 800, height: 800, crop: "limit" }, { quality: "auto" }],
        },
        (error: any, result: any) => {
          if (error) reject(error)
          else resolve(result)
        },
      )

      uploadStream.end(buffer)
    })

    await connectDB()
    const product = await Product.findOne({ slug: productSlug })
    if (!product) {
      await cloudinary.uploader.destroy(uploadResult.public_id)
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    product.images = product.images || []
    product.images.push({
      url: uploadResult.secure_url,
      public_id: uploadResult.public_id,
      width: uploadResult.width,
      height: uploadResult.height,
      format: uploadResult.format,
    })

    await product.save()

    return NextResponse.json(
      {
        message: "Uploaded to Cloudinary",
        url: uploadResult.secure_url,
        public_id: uploadResult.public_id,
        width: uploadResult.width,
        height: uploadResult.height,
      },
      { status: 201 },
    )
  } catch (error: any) {
    console.error("Cloudinary upload error:", error)
    return NextResponse.json(
      {
        error: "Upload failed",
        details: error.message,
      },
      { status: 500 },
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const authError = await requireAdmin(request)
    if (authError) return authError

    const body = await request.json()
    const { productSlug, public_id } = body

    if (!public_id) {
      return NextResponse.json({ error: "Missing public_id" }, { status: 400 })
    }

    const result = await cloudinary.uploader.destroy(public_id)

    if (result.result === "ok") {
      if (productSlug) {
        await connectDB()
        await Product.updateOne({ slug: productSlug }, { $pull: { images: { public_id } } })
      }

      return NextResponse.json({ message: "Image deleted successfully" })
    }

    return NextResponse.json({ error: "Failed to delete image" }, { status: 500 })
  } catch (error) {
    console.error("Delete error:", error)
    return NextResponse.json({ error: "Delete failed" }, { status: 500 })
  }
}
