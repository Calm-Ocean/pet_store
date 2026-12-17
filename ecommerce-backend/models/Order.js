const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    firebaseUID: {
      type: String, // ✅ Firebase UID is a string, not ObjectId
      required: true,
    },
    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
        petId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Pet",
        },
        name: { type: String },
        price: { type: Number },
        quantity: { type: Number, required: true },
      },
    ],
    totalAmount: { type: Number, required: true },
    payment: {
      method: {
        type: String,
        enum: ["card", "upi", "cod"],
        default: "cod",
      },
      status: {
        type: String,
        enum: ["Paid", "Pending", "Failed"],
        default: "Pending",
      },
      transactionId: { type: String, default: "" },
      details: { type: String, default: "" },
      discountAmount: { type: Number, default: 0 },
    },
    shippingAddress: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      zipCode: { type: String, required: true },
      country: { type: String, required: true },
    },
    status: {
      type: String,
      enum: ["Pending", "Shipped", "Delivered", "Cancelled"],
      default: "Pending",
    },
  },
  { timestamps: true } // ✅ Automatically manages createdAt & updatedAt
);

const Order = mongoose.model("Order", orderSchema);

module.exports = Order;
