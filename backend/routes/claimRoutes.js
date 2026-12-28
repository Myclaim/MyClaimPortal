const express = require('express');
const router = express.Router();
const {
  getClaims,
  getClaimById,
  createClaim,
  updateClaimStatus,
} = require('../controllers/crm/claimController');
const { getClaimsSummary, getClaimsPending } = require('../controllers/crm/aiDataController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/summary', protect, admin, getClaimsSummary);
router.get('/pending', protect, admin, getClaimsPending);

router.route('/').get(protect, getClaims).post(protect, admin, createClaim);
router.route('/:id').get(protect, admin, getClaimById).put(protect, admin, updateClaimStatus);

module.exports = router;
