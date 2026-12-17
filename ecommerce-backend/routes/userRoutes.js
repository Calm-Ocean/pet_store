const express = require("express");
const router = express.Router();
const { authenticateFirebaseUser } = require("../middleware/authMiddleware"); // Firebase / JWT auth middleware
const {
  createProfile,
  getUserProfile,
  addToCart,
  getCart,
  updateCartQuantity,
  removeFromCart,
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} = require("../controllers/userController");

// Protect these routes with authentication (specific routes before :firebaseUID param)
router.post("/", authenticateFirebaseUser, createProfile);
router.post("/cart/add", authenticateFirebaseUser, addToCart);
router.put("/cart/update", authenticateFirebaseUser, updateCartQuantity);
router.delete("/cart/remove", authenticateFirebaseUser, removeFromCart);
router.get("/cart", authenticateFirebaseUser, getCart);
router.post("/wishlist/add", authenticateFirebaseUser, addToWishlist);
router.get("/wishlist", authenticateFirebaseUser, getWishlist);
router.delete("/wishlist/remove", authenticateFirebaseUser, removeFromWishlist);
router.get("/:firebaseUID", authenticateFirebaseUser, getUserProfile);

module.exports = router;
