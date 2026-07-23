const express = require('express');
const router = express.Router();
const { getProducts, getProductById, getRecommendations, triggerSmartSearch } = require('../controllers/productController');
const { protect } = require('../middleware/auth');

router.get('/', getProducts);
router.post('/smart-search', triggerSmartSearch);
// Recommendations (can be optional auth to see personalized lists, else uses defaults)
router.get('/recommendations', (req, res, next) => {
  // Graceful fallback for non-authenticated guests
  const jwt = require('jsonwebtoken');
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'TEXVOR_MENSZONE_SECRET_KEY_2026_GOLD');
      req.user = { _id: decoded.id };
    } catch (e) {}
  }
  next();
}, getRecommendations);
router.get('/:id', getProductById);

module.exports = router;
