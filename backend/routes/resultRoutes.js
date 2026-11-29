const express = require('express');
const controller = require('../controllers/resultController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

const router = express.Router();
router.use(authenticate, requireRole('student'));
router.get('/', controller.listResults);
router.get('/attempt/:attemptId', controller.getResult);

module.exports = router;
