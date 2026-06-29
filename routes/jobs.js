const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public routes
router.get('/', jobController.listJobs);

// Protected: must come before /:id so "post" isn't treated as an ID
router.get('/post', requireAuth, requireRole('school'), jobController.showPostForm);
router.post('/post', requireAuth, requireRole('school'), jobController.postJob);

// Public: single job view
router.get('/:id', jobController.showJob);

// Protected: apply to a job
router.post('/:id/apply', requireAuth, requireRole('jobseeker'), upload.single('cv'), jobController.applyToJob);

module.exports = router;