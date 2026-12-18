import mongoose from "mongoose";
const { Schema, model } = mongoose;
const address = new Schema(
  {
    name: String,
    phone: String,
    address: String,
    city: String,
    state: String,
    postalCode: String,
    country: String,
  },
  { _id: false },
);
const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["customer", "admin"], default: "customer" },
    addresses: [address],
  },
  { timestamps: true },
);
const shoeSchema = new Schema(
  {
    name: { type: String, required: true },
    brand: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: [
        "Sneakers",
        "Formal",
        "Boots",
        "Sandals",
        "Sports/Running",
        "Loafers",
      ],
    },
    description: String,
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "USD" },
    images: [String],
    colors: [String],
    variants: [
      {
        size: String,
        color: String,
        stock: { type: Number, default: 0, min: 0 },
      },
    ],
  },
  { timestamps: true },
);
const cartSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", unique: true },
    items: [
      {
        shoe: { type: Schema.Types.ObjectId, ref: "Shoe" },
        size: String,
        color: String,
        qty: { type: Number, min: 1 },
      },
    ],
  },
  { timestamps: true },
);
const itemSchema = new Schema(
  {
    shoe: Schema.Types.ObjectId,
    name: String,
    brand: String,
    image: String,
    price: Number,
    size: String,
    color: String,
    qty: Number,
  },
  { _id: false },
);
const orderSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    items: [itemSchema],
    shippingAddress: address,
    amounts: {
      subtotal: Number,
      shipping: Number,
      tax: Number,
      total: Number,
      currency: String,
    },
    paypalOrderId: { type: String, index: true },
    captureId: String,
    idempotencyKey: String,
    paymentStatus: {
      type: String,
      enum: ["CREATED", "SUCCESS", "FAILED", "CANCELLED", "REFUNDED"],
      default: "CREATED",
    },
    fulfillmentStatus: {
      type: String,
      enum: ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"],
      default: "PENDING",
    },
    trackingNumber: String,
    deliveredAt: Date,
    refund: {
      status: String,
      reason: String,
      requestedAt: Date,
      refundId: String,
      amount: Number,
    },
    failureReason: String,
    stockRestored: { type: Boolean, default: false },
  },
  { timestamps: true },
);
const webhookSchema = new Schema(
  { eventId: { type: String, unique: true }, eventType: String },
  { timestamps: true },
);
const sessionSchema = new Schema({
  tokenHash: { type: String, unique: true, required: true },
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});
export const User = model("User", userSchema);
export const Shoe = model("Shoe", shoeSchema);
export const Cart = model("Cart", cartSchema);
export const Order = model("Order", orderSchema);
export const WebhookEvent = model("WebhookEvent", webhookSchema);
export const Session = model("Session", sessionSchema);
