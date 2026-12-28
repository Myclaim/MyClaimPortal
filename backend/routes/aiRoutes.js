const express = require('express');
const router = express.Router();
const { protect, superAdminOnly } = require('../middleware/authMiddleware');
const { processAIChat } = require('../controllers/aiController');

router.post('/chat', protect, superAdminOnly, processAIChat);

module.exports = router;
