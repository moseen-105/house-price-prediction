const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  verifiedPurchase: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

// Update product rating average and number of reviews when a review is created
ReviewSchema.post('save', async function () {
  const Product = mongoose.model('Product');
  const reviews = await this.constructor.find({ product: this.product });
  
  const numReviews = reviews.length;
  const averageRating = reviews.reduce((acc, curr) => acc + curr.rating, 0) / numReviews;

  await Product.findByIdAndUpdate(this.product, {
    ratings: Math.round(averageRating * 10) / 10,
    numReviews: numReviews
  });
});

module.exports = mongoose.model('Review', ReviewSchema);
