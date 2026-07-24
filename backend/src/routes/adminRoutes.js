const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAIAnalytics,
  getAllOrders,
  updateOrderStatus,
  getAllCustomers,
  createProduct,
  updateProduct,
  updateProductStock,
  deleteProduct,
  createCoupon,
  getAdminAlerts,
  readAdminAlert,
  getAllCoupons
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

// Make all routes admin only
router.use(protect, adminOnly);

router.get('/stats', getDashboardStats);
router.get('/ai-analytics', getAIAnalytics);
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.get('/customers', getAllCustomers);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.put('/products/:id/stock', updateProductStock);
router.delete('/products/:id', deleteProduct);
router.post('/coupon', createCoupon);
router.get('/coupons', getAllCoupons);
router.get('/alerts', getAdminAlerts);
router.put('/alerts/:id/read', readAdminAlert);


module.exports = router;
