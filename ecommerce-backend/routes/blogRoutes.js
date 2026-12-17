const express = require("express");
const Blog = require("../models/Blog");
const { authenticateFirebaseUser } = require("../middleware/authMiddleware");
const { validateObjectId } = require("../middleware/validateObjectId");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.status(200).json({ blogs });
  } catch (err) {
    res.status(500).json({ message: "Error fetching blogs", error: err.message });
  }
});

router.post("/", authenticateFirebaseUser, async (req, res) => {
  try {
    const { title, category, excerpt, content, author, readTime, image } = req.body;
    if (!title || !excerpt || !content) {
      return res
        .status(400)
        .json({ message: "Title, excerpt, and content are required." });
    }
    const blog = await Blog.create({
      title,
      category,
      excerpt,
      content,
      author,
      readTime,
      image,
    });
    res.status(201).json({ message: "Blog published", blog });
  } catch (err) {
    res.status(500).json({ message: "Error creating blog", error: err.message });
  }
});

router.delete("/:id", authenticateFirebaseUser, validateObjectId, async (req, res) => {
  try {
    const deleted = await Blog.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Blog not found" });
    res.json({ message: "Blog deleted", blog: deleted });
  } catch (err) {
    res.status(500).json({ message: "Error deleting blog", error: err.message });
  }
});

module.exports = router;
