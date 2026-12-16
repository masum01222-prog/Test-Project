// Adds sample products. Products whose name already exists are skipped,
// so running it twice does not create duplicates.
// Usage: npm run seed
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Product = require("../models/Product");

const img = (id) => `https://images.unsplash.com/${id}?w=800&q=80&auto=format&fit=crop`;

const products = [
  {
    name: "Classic Cotton T-Shirt",
    description: "100% soft cotton, breathable and comfortable for everyday wear. Available in white.",
    price: 450,
    category: "Clothing",
    image: img("photo-1521572163474-6864f9cf17ab"),
  },
  {
    name: "Formal Shirt Set (3 pcs)",
    description: "Three slim-fit formal shirts in navy, white and maroon. Perfect for office wear.",
    price: 2800,
    category: "Clothing",
    image: img("photo-1602810318383-e386cc2a3ccf"),
  },
  {
    name: "Running Sneakers",
    description: "Lightweight knit running shoes with a cushioned sole for all-day comfort.",
    price: 3500,
    category: "Footwear",
    image: img("photo-1542291026-7eec264c27ff"),
  },
  {
    name: "Smart Watch",
    description: "Round-dial smart watch with fitness tracking, notifications and a silicone strap.",
    price: 4200,
    category: "Electronics",
    image: img("photo-1523275335684-37898b6baf30"),
  },
  {
    name: "Wireless Headphones",
    description: "Over-ear Bluetooth headphones with deep bass and up to 30 hours of battery life.",
    price: 2900,
    category: "Electronics",
    image: img("photo-1505740420928-5e560c06d30e"),
  },
  {
    name: "Everyday Backpack",
    description: "Water-resistant backpack with a padded laptop pocket (up to 15.6\").",
    price: 1800,
    category: "Accessories",
    image: img("photo-1553062407-98eeb64c6a62"),
  },
  {
    name: "Leather Wallet",
    description: "Genuine leather bi-fold wallet with card slots and a coin pocket.",
    price: 1200,
    category: "Accessories",
    image: img("photo-1627123424574-724758594e93"),
  },
  {
    name: "Classic Sunglasses",
    description: "Black frame sunglasses with UV400 protection.",
    price: 950,
    category: "Accessories",
    image: img("photo-1572635196237-14b3f281503f"),
  },
  {
    name: "Jute Tote Bag",
    description: "Eco-friendly jute shopping bag with strong handles. Currently out of stock.",
    price: 350,
    category: "Accessories",
    image: img("photo-1544816155-12df9643f363"),
    inStock: false,
  },
];

(async () => {
  await connectDB();
  let added = 0;
  for (const p of products) {
    const exists = await Product.exists({ name: p.name });
    if (!exists) {
      await Product.create(p);
      added++;
    }
  }
  console.log(`Added ${added} product(s), skipped ${products.length - added} that already existed.`);
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
