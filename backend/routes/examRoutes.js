const express = require('express');
const controller = require('../controllers/examController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

const router = express.Router();
router.use(authenticate);
router.get('/', controller.listExams);
router.post('/', requireRole('teacher'), controller.createExam);
router.get('/:id', controller.getExam);
router.patch('/:id/access', requireRole('teacher'), controller.updateExamAccess);
router.patch('/:id', requireRole('teacher'), controller.updateExam);
router.patch('/:id/status', requireRole('teacher'), controller.updateStatus);
router.patch('/:id/result-visibility', requireRole('teacher'), controller.updateResultVisibility);
router.delete('/:id', requireRole('teacher'), controller.deleteExam);

module.exports = router;
