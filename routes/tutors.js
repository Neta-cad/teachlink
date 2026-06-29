const express = require('express');
const router = express.Router();
const tutorController = require('../controllers/tutorController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

// Public: browse tutors
router.get('/', tutorController.listTutors);

// Protected: must come before /:id
router.get('/create', requireAuth, requireRole('tutor'), tutorController.showCreateForm);
router.post('/create', requireAuth, requireRole('tutor'), tutorController.createTutor);

router.get('/edit', requireAuth, requireRole('tutor'), tutorController.showEditForm);
router.post('/edit', requireAuth, requireRole('tutor'), tutorController.updateTutor);

// Public: single tutor profile
router.get('/:id', tutorController.showTutor);

module.exports = router;