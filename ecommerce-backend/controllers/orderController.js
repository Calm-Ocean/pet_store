const crypto = require("crypto");
const Order = require("../models/Order");
const User = require("../models/User");

const computeSummary = (subtotal, method) => {
  const base = Math.max(0, Number(subtotal) || 0);
  const discountAmount = method === "upi" ? Math.round(base * 0.05) : 0;
  const finalAmount = Math.max(0, base - discountAmount);
  return { subtotal: base, discountAmount, finalAmount };
};

// Create a payment summary / intent before confirming order
const createPaymentIntent = async (req, res) => {
  try {
    const { subtotal, method = "card" } = req.body;
    if (!["card", "upi", "cod"].includes(method)) {
      return res.status(400).json({ message: "Unsupported payment method." });
    }
    if (typeof subtotal !== "number" || subtotal <= 0) {
      return res.status(400).json({ message: "Valid subtotal is required." });
    }

    const summary = computeSummary(subtotal, method);
    res.status(200).json({
      intentId: `INT_${crypto.randomBytes(6).toString("hex").toUpperCase()}`,
      method,
      ...summary,
    });
  } catch (err) {
    console.error("Error creating payment intent:", err);
    res.status(500).json({ message: "Error initializing payment", error: err.message });
  }
};

// ✅ Create a new order with payment details
const createOrder = async (req, res) => {
  try {
    const firebaseUID = req.user?.uid || req.body.firebaseUID;
    const {
      items,
      totalAmount,
      shippingAddress,
      clearCart,
      paymentMethod = "cod",
      paymentDetails = "",
      discountAmount = 0,
    } = req.body;

    if (!firebaseUID || !items?.length || !totalAmount || !shippingAddress) {
      return res.status(400).json({ message: "Missing required fields." });
    }

    if (!["card", "upi", "cod"].includes(paymentMethod)) {
      return res.status(400).json({ message: "Invalid payment method." });
    }

    const isInstantPaid = paymentMethod === "card" || paymentMethod === "upi";
    const transactionId = isInstantPaid
      ? `PAY-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`
      : `COD-${Date.now()}`;

    const order = new Order({
      firebaseUID,
      items,
      totalAmount,
      shippingAddress,
      payment: {
        method: paymentMethod,
        status: isInstantPaid ? "Paid" : "Pending",
        transactionId,
        details: paymentDetails,
        discountAmount: Number(discountAmount) || 0,
      },
    });

    await order.save();

    if (clearCart) {
      await User.findOneAndUpdate(
        { firebaseUID },
        { $set: { cart: [] }, $push: { orders: order._id } }
      );
    }

    res.status(201).json({ message: "Order placed & payment recorded!", order });
  } catch (err) {
    console.error("Error creating order:", err);
    res.status(500).json({ message: "Error creating order", error: err });
  }
};

// ✅ Fetch orders for the authenticated user
const getUserOrders = async (req, res) => {
  try {
    const firebaseUID = req.user.firebaseUID || req.user.uid;

    const orders = await Order.find({ firebaseUID }).sort({ createdAt: -1 });

    res.status(200).json({ orders });
  } catch (err) {
    console.error("Error fetching user orders:", err);
    res.status(500).json({ message: "Error fetching user orders", error: err });
  }
};

module.exports = { createPaymentIntent, createOrder, getUserOrders };
