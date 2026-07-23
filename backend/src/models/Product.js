const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  salePrice: { type: Number },
  category: { type: String, required: true, index: true }, // T-Shirts, Shirts, Cargo Pants, Trousers, Hoodies, etc.
  sizes: [{ type: String }], // S, M, L, XL, XXL
  colors: [{ type: String }], // Black, White, Gold, Silver, Dark Gray, Navy Blue
  images: [{ type: String, required: true }],
  stock: { type: Number, required: true, default: 0 },
  ratings: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  tags: [{ type: String }],
  isFeatured: { type: Boolean, default: false },
  isBestSeller: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

// Text index for smart search capability
ProductSchema.index({ name: 'text', description: 'text', tags: 'text', category: 'text' });

module.exports = mongoose.model('Product', ProductSchema);
