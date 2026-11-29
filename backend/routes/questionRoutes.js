const express = require('express');
const controller = require('../controllers/questionController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

const router = express.Router();
router.use(authenticate, requireRole('teacher'));
router.get('/exam/:examId', controller.listQuestions);
router.post('/exam/:examId', controller.createQuestion);

module.exports = router;
