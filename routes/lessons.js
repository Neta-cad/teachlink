const express = require('express');
const router = express.Router();
const lessonController = require('../controllers/lessonController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

router.get('/', lessonController.listLessons);

router.get('/upload', requireAuth, requireRole('tutor'), lessonController.showUploadForm);
router.post('/upload', requireAuth, requireRole('tutor'), lessonController.createLesson);

router.get('/:id', lessonController.showLesson);

module.exports = router;