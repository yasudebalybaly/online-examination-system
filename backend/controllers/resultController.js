const resultModel = require('../models/resultModel');
const attemptModel = require('../models/attemptModel');
const { success } = require('../utils/responseHandler');

function getResult(req, res, next) {
  try {
    const attempt = attemptModel.findById(req.params.attemptId);
    if (!attempt) throw Object.assign(new Error('Attempt not found'), { statusCode: 404 });
    if (attempt.student_id !== req.user.id) throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
    const result = resultModel.findByAttempt(attempt.id);
    if (!result) throw Object.assign(new Error('Result not generated'), { statusCode: 404 });
    success(res, result);
  } catch (error) { next(error); }
}

function listResults(req, res) {
  success(res, resultModel.listByStudent(req.user.id));
}

module.exports = { getResult, listResults };
