const express = require('express');
const router = express.Router();
const schoolController = require('../controllers/schoolController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

router.get('/', schoolController.listSchools);

router.get('/create', requireAuth, requireRole('school'), schoolController.showCreateForm);
router.post('/create', requireAuth, requireRole('school'), schoolController.createSchool);

router.get('/edit', requireAuth, requireRole('school'), schoolController.showEditForm);
router.post('/edit', requireAuth, requireRole('school'), schoolController.updateSchool);

router.get('/:id', schoolController.showSchool);

module.exports = router;