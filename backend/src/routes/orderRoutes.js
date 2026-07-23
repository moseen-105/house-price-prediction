const express = require('express');
const router = express.Router();
const { createOrder, verifyPaymentAndConfirmOrder, getMyOrders, getOrderById, cancelOrder, requestReturn } = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/', createOrder);
router.post('/verify', verifyPaymentAndConfirmOrder);
router.get('/myorders', getMyOrders);
router.get('/:id', getOrderById);
router.put('/:id/cancel', cancelOrder);
router.put('/:id/return', requestReturn);

module.exports = router;
