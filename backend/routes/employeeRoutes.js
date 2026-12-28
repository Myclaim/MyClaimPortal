const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const {
  getEmployeeWorkload,
  getEmployeeTasks,
  getEmployeePerformance
} = require('../controllers/crm/aiDataController');

// Company-wide figures: admins only
router.use(protect, admin);

router.get('/workload', getEmployeeWorkload);
router.get('/tasks', getEmployeeTasks);
router.get('/performance', getEmployeePerformance);

module.exports = router;
