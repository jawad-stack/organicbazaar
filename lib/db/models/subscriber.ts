import mongoose, { Schema, type Document } from "mongoose"

export interface ISubscriber extends Document {
  email: string
  source: string
  subscribedAt: Date
  createdAt: Date
  updatedAt: Date
}

const subscriberSchema = new Schema<ISubscriber>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    source: { type: String, default: "storefront" },
    subscribedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

export const Subscriber = mongoose.models.Subscriber || mongoose.model<ISubscriber>("Subscriber", subscriberSchema)
