const resultModel = require('../models/resultModel');
const attemptModel = require('../models/attemptModel');
const examModel = require('../models/examModel');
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

function listExamSummary(req, res, next) {
  try {
    const exam = examModel.findById(req.params.examId);
    if (!exam) throw Object.assign(new Error('Examination not found'), { statusCode: 404 });
    if (exam.teacher_id !== req.user.id) throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
    success(res, resultModel.listSummaryByExam(req.params.examId));
  } catch (error) { next(error); }
}

module.exports = { getResult, listResults, listExamSummary };
