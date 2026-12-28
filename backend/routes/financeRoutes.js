const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const {
  getFinanceRevenue,
  getFinanceCollections,
  getFinancePayments
} = require('../controllers/crm/aiDataController');

// Company-wide figures: admins only
router.use(protect, admin);

router.get('/revenue', getFinanceRevenue);
router.get('/collections', getFinanceCollections);
router.get('/payments', getFinancePayments);

module.exports = router;
