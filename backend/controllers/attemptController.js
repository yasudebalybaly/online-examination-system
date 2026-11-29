const attemptModel = require('../models/attemptModel');
const examModel = require('../models/examModel');
const examService = require('../services/examService');
const submissionService = require('../services/submissionService');
const { success } = require('../utils/responseHandler');
const { isValidOption } = require('../utils/validators');

function startAttempt(req, res, next) {
  try {
    const exam = examModel.findPublishedById(req.params.examId);
    examService.validateAttemptAvailability(exam, Date.now());
    const existing = attemptModel.findByExamAndStudent(req.params.examId, req.user.id);
    if (existing) throw Object.assign(new Error('An attempt already exists for this examination'), { statusCode: 409 });
    const startedAt = new Date(Date.now()).toISOString();
    const dueEndTime = examService.calculateAttemptDeadline(startedAt, exam.duration_minutes);
    const attempt = attemptModel.create(req.params.examId, req.user.id, startedAt, dueEndTime);
    success(res, { ...attempt, due_end_time: dueEndTime, deadline: dueEndTime }, 201);
  } catch (error) { next(error); }
}

function submitAttempt(req, res, next) {
  try {
    const result = submissionService.finalizeManualSubmission({
      attemptId: Number(req.params.attemptId),
      studentId: req.user.id,
      answers: req.body.answers,
      now: Date.now()
    });
    success(res, result);
  } catch (error) { next(error); }
}

function saveAnswer(req, res, next) {
  try {
    const attempt = attemptModel.findById(req.params.attemptId);
    if (!attempt) throw Object.assign(new Error('Attempt not found'), { statusCode: 404 });
    if (attempt.student_id !== req.user.id) throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
    if (attempt.status !== 'in_progress') {
      throw Object.assign(new Error('Attempt is not in progress'), { statusCode: 409 });
    }
    if (!examService.isSubmissionWithinTolerance(attempt.due_end_time, Date.now())) {
      throw Object.assign(new Error('Submission deadline has passed'), { statusCode: 409 });
    }

    const questionId = Number(req.body.question_id);
    const selectedOption = req.body.selected_option == null
      ? null
      : String(req.body.selected_option).toUpperCase();
    if (!Number.isInteger(questionId)) {
      throw Object.assign(new Error('Valid question_id is required'), { statusCode: 400 });
    }
    if (selectedOption !== null && !isValidOption(selectedOption)) {
      throw Object.assign(new Error('Invalid selected option'), { statusCode: 400 });
    }

    const exam = examModel.findById(attempt.exam_id);
    const questions = require('../models/questionModel').listByExam(attempt.exam_id);
    const question = questions.find(item => item.id === questionId);
    if (!exam || !question) {
      throw Object.assign(new Error('Question does not belong to this examination'), { statusCode: 400 });
    }
    attemptModel.saveAnswer(attempt.id, questionId, selectedOption);
    success(res, {
      attempt_id: attempt.id,
      question_id: questionId,
      selected_option: selectedOption
    });
  } catch (error) { next(error); }
}

function listAnswers(req, res, next) {
  try {
    const attempt = attemptModel.findById(req.params.attemptId);
    if (!attempt) throw Object.assign(new Error('Attempt not found'), { statusCode: 404 });
    if (attempt.student_id !== req.user.id) throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
    success(res, attemptModel.listAnswers(attempt.id));
  } catch (error) { next(error); }
}

module.exports = { startAttempt, submitAttempt, saveAnswer, listAnswers };
