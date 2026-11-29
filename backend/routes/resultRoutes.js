const express = require('express');
const controller = require('../controllers/resultController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

const router = express.Router();
router.use(authenticate);
router.get('/exam/:examId/summary', requireRole('teacher'), controller.listExamSummary);
router.put('/attempt/:attemptId/grade', requireRole('teacher'), controller.gradeSubjective);
router.use(requireRole('student'));
router.get('/', controller.listResults);
router.get('/attempt/:attemptId', controller.getResult);

module.exports = router;
