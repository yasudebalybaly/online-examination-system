const examModel = require('../models/examModel');
const questionModel = require('../models/questionModel');
const { isValidOption } = require('../utils/validators');
const { success } = require('../utils/responseHandler');

const QUESTION_TYPES = new Set(['mcq', 'true_false', 'fill_blank', 'subjective']);

function validateQuestionPayload(body = {}) {
  const questionType = body.question_type || 'mcq';
  const questionText = typeof body.question_text === 'string' ? body.question_text.trim() : '';
  const marks = Number(body.marks);
  if (!QUESTION_TYPES.has(questionType)) {
    throw Object.assign(new Error('Unsupported question type'), { statusCode: 400 });
  }
  if (!questionText || !Number.isFinite(marks) || marks <= 0) {
    throw Object.assign(new Error('Question text and positive marks are required'), { statusCode: 400 });
  }

  const data = {
    question_text: questionText,
    question_type: questionType,
    correct_answer: null,
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_option: 'A',
    marks
  };

  if (questionType === 'mcq') {
    for (const option of ['a', 'b', 'c', 'd']) {
      const value = typeof body[`option_${option}`] === 'string'
        ? body[`option_${option}`].trim()
        : '';
      if (!value) {
        throw Object.assign(new Error('All four options are required for multiple-choice questions'), { statusCode: 400 });
      }
      data[`option_${option}`] = value;
    }
    if (!isValidOption(body.correct_option)) {
      throw Object.assign(new Error('Select a valid correct option'), { statusCode: 400 });
    }
    data.correct_option = body.correct_option;
  } else if (questionType === 'true_false') {
    const correctAnswer = String(body.correct_answer || '').toLowerCase();
    if (!['true', 'false'].includes(correctAnswer)) {
      throw Object.assign(new Error('Select True or False as the correct answer'), { statusCode: 400 });
    }
    data.option_a = 'True';
    data.option_b = 'False';
    data.correct_answer = correctAnswer === 'true' ? 'True' : 'False';
    data.correct_option = correctAnswer === 'true' ? 'A' : 'B';
  } else if (questionType === 'fill_blank') {
    const correctAnswer = typeof body.correct_answer === 'string'
      ? body.correct_answer.trim()
      : '';
    if (!correctAnswer) {
      throw Object.assign(new Error('The expected answer is required'), { statusCode: 400 });
    }
    data.correct_answer = correctAnswer;
  }

  return data;
}

function listQuestions(req, res, next) {
  try {
    const exam = examModel.findById(req.params.examId);
    if (!exam) throw Object.assign(new Error('Examination not found'), { statusCode: 404 });
    if (exam.teacher_id !== req.user.id) throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
    success(res, questionModel.listByExam(req.params.examId));
  } catch (error) { next(error); }
}

function createQuestion(req, res, next) {
  try {
    const exam = examModel.findById(req.params.examId);
    if (!exam) throw Object.assign(new Error('Examination not found'), { statusCode: 404 });
    if (exam.teacher_id !== req.user.id) throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
    if (exam.status !== 'draft') {
      throw Object.assign(new Error('Only draft examinations can receive questions'), { statusCode: 409 });
    }
    const data = validateQuestionPayload(req.body);
    success(res, questionModel.create({
      exam_id: req.params.examId,
      ...data
    }), 201);
  } catch (error) { next(error); }
}

function updateQuestion(req, res, next) {
  try {
    const exam = examModel.findById(req.params.examId);
    if (!exam) throw Object.assign(new Error('Examination not found'), { statusCode: 404 });
    if (exam.teacher_id !== req.user.id) throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
    if (exam.status !== 'draft') {
      throw Object.assign(new Error('Only draft examination questions can be edited'), { statusCode: 409 });
    }
    const data = validateQuestionPayload(req.body);
    const updated = questionModel.updateQuestion(req.params.questionId, req.params.examId, {
      ...data
    });
    if (!updated) throw Object.assign(new Error('Question not found'), { statusCode: 404 });
    success(res, questionModel.listByExam(req.params.examId).find(question => question.id === Number(req.params.questionId)));
  } catch (error) { next(error); }
}

function deleteQuestion(req, res, next) {
  try {
    const exam = examModel.findById(req.params.examId);
    if (!exam) throw Object.assign(new Error('Examination not found'), { statusCode: 404 });
    if (exam.teacher_id !== req.user.id) throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
    if (exam.status !== 'draft') {
      throw Object.assign(new Error('Only draft examination questions can be deleted'), { statusCode: 409 });
    }
    if (!questionModel.deleteQuestion(req.params.questionId, req.params.examId)) {
      throw Object.assign(new Error('Question not found'), { statusCode: 404 });
    }
    success(res, { deleted: true });
  } catch (error) { next(error); }
}

module.exports = {
  listQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  validateQuestionPayload
};
