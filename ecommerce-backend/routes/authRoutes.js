const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");
const { authenticateFirebaseUser } = require("../middleware/authMiddleware");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "petstore-local-dev-secret";

const signToken = (user) =>
  jwt.sign(
    {
      uid: user.firebaseUID,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

// Register a new local user
router.post("/register", async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      bio = "",
      petName = "",
      petType = "",
      petAge = 0,
      role = "user",
    } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        message: "Name, email, password, and phone are required.",
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: "Email is already registered." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const firebaseUID = `local_${crypto.randomUUID()}`;
    const safeRole = role === "admin" ? "admin" : "user";

    const user = await User.create({
      firebaseUID,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      phone: Number(phone),
      bio,
      petName,
      petType,
      petAge: Number(petAge) || 0,
      role: safeRole,
      cart: [],
      wishlist: [],
    });

    const token = signToken(user);

    res.status(201).json({
      message: "Account created successfully",
      token,
      user: {
        firebaseUID: user.firebaseUID,
        name: user.name,
        email: user.email,
        phone: user.phone,
        bio: user.bio,
        petName: user.petName,
        petType: user.petType,
        petAge: user.petAge,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "Error registering user", error: err.message });
  }
});

// Login with email and password
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !user.passwordHash) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = signToken(user);

    res.json({
      message: "Login successful",
      token,
      user: {
        firebaseUID: user.firebaseUID,
        name: user.name,
        email: user.email,
        phone: user.phone,
        bio: user.bio,
        petName: user.petName,
        petType: user.petType,
        petAge: user.petAge,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Error logging in", error: err.message });
  }
});

// Get currently authenticated user
router.get("/me", authenticateFirebaseUser, async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUID: req.user.uid })
      .populate("cart.productId")
      .populate("cart.petId")
      .populate("wishlist.productId")
      .populate("wishlist.petId");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      user: {
        firebaseUID: user.firebaseUID,
        name: user.name,
        email: user.email,
        phone: user.phone,
        bio: user.bio,
        petName: user.petName,
        petType: user.petType,
        petAge: user.petAge,
        role: user.role,
        cart: user.cart,
        wishlist: user.wishlist,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Error loading user", error: err.message });
  }
});

module.exports = router;
