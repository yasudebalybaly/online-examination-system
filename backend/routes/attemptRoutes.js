const express = require('express');
const controller = require('../controllers/attemptController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

const router = express.Router();
router.use(authenticate, requireRole('student'));
router.post('/:examId/start', controller.startAttempt);
router.post('/:attemptId/submit', controller.submitAttempt);

module.exports = router;
