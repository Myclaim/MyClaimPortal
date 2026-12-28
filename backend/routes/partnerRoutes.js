const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const {
  getPartnersList,
  getPartnersLeads,
  getPartnersConversions
} = require('../controllers/crm/aiDataController');

// Company-wide figures: admins only
router.use(protect, admin);

router.get('/', getPartnersList);
router.get('/leads', getPartnersLeads);
router.get('/conversions', getPartnersConversions);

module.exports = router;
