import { connectDB } from "@/lib/db/connection"
import { Order } from "@/lib/db/models/order"
import { Product } from "@/lib/db/models/product"
import { calculateShippingCost, PAYMENT_METHODS, type PaymentMethodId } from "@/lib/site-config"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    await connectDB()

    const body = await request.json()

    const {
      lineItems,
      customerEmail,
      customerPhone,
      customerFirstName,
      customerLastName,
      shippingAddress,
      billingAddress,
      shippingMethod = "standard",
      paymentMethod = "cod",
      deliveryNotes,
    } = body

    if (
      !lineItems ||
      !Array.isArray(lineItems) ||
      lineItems.length === 0 ||
      !customerEmail ||
      !customerPhone ||
      !customerFirstName ||
      !customerLastName ||
      !shippingAddress
    ) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const validPaymentMethod: PaymentMethodId =
      paymentMethod in PAYMENT_METHODS ? (paymentMethod as PaymentMethodId) : "cod"

    // Verify stock and derive trusted prices from DB variants
    const orderLineItems = await Promise.all(
      lineItems.map(async (item: any) => {
        const product = await Product.findById(item.productId).lean()

        if (!product) {
          throw new Error(`Product ${item.productId} not found`)
        }

        const variant = product.variants?.find((v: any) => String(v._id) === item.variantId)

        if (!variant) {
          throw new Error(`Variant ${item.variantId} not found for product ${item.productId}`)
        }

        const qty = Math.max(1, Number(item.quantity) || 1)
        if (variant.stock < qty) {
          throw new Error(
            `Insufficient stock for ${product.name} ${variant.name}. Available: ${variant.stock}, Requested: ${qty}`,
          )
        }

        return {
          productId: item.productId,
          productName: product.name || item.productName,
          variantId: String(variant._id),
          variantName: variant.name || item.variantName,
          price: Number(variant.price),
          quantity: qty,
          sku: variant.sku || item.sku,
        }
      }),
    )

    const computedSubtotal = orderLineItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const computedShippingCost = calculateShippingCost(shippingMethod, computedSubtotal)
    const computedTotal = computedSubtotal + computedShippingCost

    const order = new Order({
      lineItems: orderLineItems,
      total: computedTotal,
      customerEmail,
      customerPhone,
      customerFirstName,
      customerLastName,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      shippingMethod: ["standard", "express", "overnight"].includes(shippingMethod)
        ? shippingMethod
        : "standard",
      shippingCost: computedShippingCost,
      deliveryNotes: deliveryNotes || "",
      paymentMethod: validPaymentMethod,
      paymentStatus: "pending",
      status: "pending",
    })

    const savedOrder = await order.save()

    for (const item of orderLineItems) {
      await Product.updateOne(
        { _id: item.productId, "variants._id": item.variantId },
        {
          $inc: { "variants.$.stock": -item.quantity },
        },
      )
    }

    return NextResponse.json(
      {
        message: "Order created successfully",
        orderId: String(savedOrder._id),
        orderNumber: `ORD-${savedOrder._id.toString().slice(-8).toUpperCase()}`,
      },
      { status: 201 },
    )
  } catch (error: any) {
    console.error("Order creation error:", error)

    if (error.message?.includes("Insufficient stock")) {
      return NextResponse.json({ error: error.message }, { status: 409 })
    }

    if (error.message?.includes("not found")) {
      return NextResponse.json({ error: error.message }, { status: 404 })
    }

    return NextResponse.json({ error: error.message || "Failed to create order" }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const orderId = searchParams.get("orderId")
    const email = searchParams.get("email")

    if (orderId) {
      const order = await Order.findById(orderId).lean()

      if (!order) {
        return NextResponse.json({ error: "Order not found" }, { status: 404 })
      }

      return NextResponse.json({
        ...order,
        _id: String(order._id),
        orderNumber: `ORD-${order._id.toString().slice(-8).toUpperCase()}`,
      })
    }

    if (email) {
      const orders = await Order.find({ customerEmail: email }).lean()

      return NextResponse.json(
        orders.map((order: any) => ({
          ...order,
          _id: String(order._id),
          orderNumber: `ORD-${order._id.toString().slice(-8).toUpperCase()}`,
        })),
      )
    }

    return NextResponse.json({ error: "orderId or email parameter required" }, { status: 400 })
  } catch (error: any) {
    console.error("Order fetch error:", error)
    return NextResponse.json({ error: error.message || "Failed to fetch orders" }, { status: 500 })
  }
}
