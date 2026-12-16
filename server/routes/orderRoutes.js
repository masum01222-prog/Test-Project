const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { ORDER_STATUSES } = require("../models/Order");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// POST /api/orders (public, guest checkout - Cash on Delivery)
router.post("/", async (req, res, next) => {
  try {
    const { customerName, phone, address, items } = req.body || {};

    if (!customerName || !phone || !address) {
      return res.status(400).json({ message: "Name, phone and address are required" });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    // Never trust prices from the browser: look each product up in the database.
    const ids = items.map((i) => i.productId).filter((id) => mongoose.isValidObjectId(id));
    const products = await Product.find({ _id: { $in: ids } });
    const byId = new Map(products.map((p) => [String(p._id), p]));

    const orderItems = [];
    for (const item of items) {
      const product = byId.get(String(item.productId));
      const quantity = Math.floor(Number(item.quantity));
      if (!product) {
        return res.status(400).json({ message: "A product in your cart no longer exists" });
      }
      if (!product.inStock) {
        return res.status(400).json({ message: `${product.name} is out of stock` });
      }
      if (!Number.isFinite(quantity) || quantity < 1) {
        return res.status(400).json({ message: "Invalid quantity" });
      }
      orderItems.push({ productId: product._id, name: product.name, price: product.price, quantity });
    }

    const totalAmount = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const order = await Order.create({ customerName, phone, address, items: orderItems, totalAmount });
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
});

// GET /api/orders (admin)
router.get("/", protect, async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/orders/:id (admin) - update status
router.patch("/:id", protect, async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${ORDER_STATUSES.join(", ")}` });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Order not found" });
    }
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
