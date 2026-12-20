import mongoose, { Schema, type Document } from "mongoose"

export interface IContactMessage extends Document {
  name: string
  email: string
  subject: string
  message: string
  status: "new" | "reviewed" | "resolved"
  createdAt: Date
  updatedAt: Date
}

const contactMessageSchema = new Schema<IContactMessage>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ["new", "reviewed", "resolved"], default: "new" },
  },
  { timestamps: true },
)

export const ContactMessage =
  mongoose.models.ContactMessage || mongoose.model<IContactMessage>("ContactMessage", contactMessageSchema)
