const attemptModel = require('../models/attemptModel');
const examModel = require('../models/examModel');
const questionModel = require('../models/questionModel');
const resultModel = require('../models/resultModel');
const gradingService = require('../services/gradingService');
const { isValidOption } = require('../utils/validators');
const { success } = require('../utils/responseHandler');

function startAttempt(req, res, next) {
  try {
    const exam = examModel.findPublishedById(req.params.examId);
    if (!exam) throw Object.assign(new Error('Published examination not found'), { statusCode: 404 });
    const existing = attemptModel.findByExamAndStudent(req.params.examId, req.user.id);
    if (existing) throw Object.assign(new Error('An attempt already exists for this examination'), { statusCode: 409 });
    success(res, attemptModel.create(req.params.examId, req.user.id), 201);
  } catch (error) { next(error); }
}

function submitAttempt(req, res, next) {
  try {
    const attempt = attemptModel.findById(req.params.attemptId);
    if (!attempt) throw Object.assign(new Error('Attempt not found'), { statusCode: 404 });
    if (attempt.student_id !== req.user.id) throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
    if (attempt.status === 'submitted') throw Object.assign(new Error('Attempt has already been submitted'), { statusCode: 409 });
    if (!Array.isArray(req.body.answers)) throw Object.assign(new Error('Answers array is required'), { statusCode: 400 });
    const exam = examModel.findById(attempt.exam_id);
    const questions = questionModel.listByExam(attempt.exam_id);
    const validQuestionIds = new Set(questions.map(question => question.id));
    for (const answer of req.body.answers) {
      if (!validQuestionIds.has(answer.question_id) || (answer.selected_option && !isValidOption(answer.selected_option))) {
        throw Object.assign(new Error('Answer contains an invalid question or selected option'), { statusCode: 400 });
      }
    }
    attemptModel.saveAnswers(attempt.id, req.body.answers);
    attemptModel.submit(attempt.id);
    const answers = attemptModel.listAnswers(attempt.id);
    const score = gradingService.calculateScore(answers, questions);
    const percentage = gradingService.calculatePercentage(score.obtainedMarks, score.totalMarks);
    const passed = gradingService.evaluatePass(score.obtainedMarks, exam.passing_marks);
    const result = resultModel.create({
      attempt_id: attempt.id,
      obtained_marks: score.obtainedMarks,
      total_marks: score.totalMarks,
      percentage,
      passed
    });
    success(res, result);
  } catch (error) { next(error); }
}

module.exports = { startAttempt, submitAttempt };
