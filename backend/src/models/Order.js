const mongoose = require('mongoose');

const OrderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  size: { type: String },
  color: { type: String },
  image: { type: String }
});

const TrackingEventSchema = new mongoose.Schema({
  status: { type: String, required: true }, // ordered, shipped, out_for_delivery, delivered, cancelled
  description: { type: String },
  timestamp: { type: Date, default: Date.now }
});

const OrderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [OrderItemSchema],
  shippingAddress: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, default: 'India' }
  },
  paymentMethod: { type: String, enum: ['COD', 'ONLINE'], required: true },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  paymentDetails: {
    paymentId: { type: String },
    orderId: { type: String },
    signature: { type: String }
  },
  pricingDetails: {
    subtotal: { type: Number, required: true },
    tax: { type: Number, required: true, default: 0 },
    shippingCost: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    couponCode: { type: String },
    total: { type: Number, required: true }
  },
  status: {
    type: String,
    enum: ['ordered', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'ordered',
    index: true
  },
  trackingHistory: [TrackingEventSchema],
  invoiceNumber: { type: String },
  returnRequest: {
    reason: { type: String },
    status: { type: String, enum: ['none', 'pending', 'approved', 'rejected'], default: 'none' },
    requestDate: { type: Date }
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', OrderSchema);
