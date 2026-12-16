const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/products (public)
router.get("/", async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id (public)
router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Product not found" });
    }
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    next(err);
  }
});

// POST /api/products (admin)
router.post("/", protect, async (req, res, next) => {
  try {
    const { name, description, price, image, category, inStock } = req.body || {};
    const product = await Product.create({ name, description, price, image, category, inStock });
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/products/:id (admin)
router.delete("/:id", protect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Product not found" });
    }
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deleted", id: product._id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
