const express = require("express");
const router = express.Router();
const { authenticateFirebaseUser } = require("../middleware/authMiddleware");
const {
  createPaymentIntent,
  createOrder,
  getUserOrders,
} = require("../controllers/orderController");

// Order & Payment Routes
router.post("/payment-intent", authenticateFirebaseUser, createPaymentIntent);
router.post("/add", authenticateFirebaseUser, createOrder);
router.get("/", authenticateFirebaseUser, getUserOrders);

module.exports = router;
