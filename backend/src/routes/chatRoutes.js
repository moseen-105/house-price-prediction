const express = require('express');
const router = express.Router();
const { sendMessageToAI, getChatHistory } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/message', sendMessageToAI);
router.get('/history', getChatHistory);

module.exports = router;
