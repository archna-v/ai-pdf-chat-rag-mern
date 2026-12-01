const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const chatController = require('../controllers/chatController');

// All chat routes are protected
router.use(authMiddleware);

// Ask question
router.post('/ask', chatController.askQuestion);

// Get chat history
router.get('/history', chatController.getChatHistory);

// Delete chat entry
router.delete('/history/:historyId', chatController.deleteChatEntry);

module.exports = router;
