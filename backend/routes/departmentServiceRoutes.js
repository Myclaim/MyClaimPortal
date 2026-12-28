const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const { getServices, createService, updateService, deleteService, seedServices } = require('../controllers/departmentServiceController');

router.get('/', protect, getServices);
router.post('/', protect, admin, createService);
router.post('/seed', protect, admin, seedServices);
router.put('/:id', protect, admin, updateService);
router.delete('/:id', protect, admin, deleteService);

module.exports = router;
