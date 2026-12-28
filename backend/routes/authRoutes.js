const express = require('express');
const router = express.Router();
const { authUser } = require('../controllers/auth/authController');

router.post('/login', authUser);

module.exports = router;
