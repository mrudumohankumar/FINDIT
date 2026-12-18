const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getUsers,
  suspendUser,
  getReports,
  updateReportStatus,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.patch('/users/:id/suspend', suspendUser);
router.get('/reports', getReports);
router.patch('/reports/:id/status', updateReportStatus);

module.exports = router;
