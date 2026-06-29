const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { requireAuth } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', paymentController.showPricing);
router.get('/pay', requireAuth, paymentController.showUpgradeForm);
router.post('/pay', requireAuth, upload.single('proof'), paymentController.submitPayment);

module.exports = router;