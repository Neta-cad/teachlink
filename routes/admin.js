const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

// Every route below requires admin role
router.use(requireAuth, requireRole('admin'));

router.get('/', adminController.showOverview);

// Users
router.get('/users', adminController.listUsers);
router.post('/users/:id/toggle-pro', adminController.toggleUserPro);
router.post('/users/:id/toggle-verified', adminController.toggleUserVerified);
router.post('/users/:id/delete', adminController.deleteUser);

// Jobs
router.get('/jobs', adminController.listJobs);
router.post('/jobs/:id/toggle-featured', adminController.toggleJobFeatured);
router.post('/jobs/:id/delete', adminController.deleteJob);

// Payments
router.get('/payments', adminController.listPayments);
router.post('/payments/:id/approve', adminController.approvePayment);
router.post('/payments/:id/reject', adminController.rejectPayment);

// Reports
router.get('/reports', adminController.listReports);
router.post('/reports/:id/status', adminController.updateReportStatus);

module.exports = router;