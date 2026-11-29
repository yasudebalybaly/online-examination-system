const examModel = require('../models/examModel');
const questionModel = require('../models/questionModel');
const { isValidOption } = require('../utils/validators');
const { success } = require('../utils/responseHandler');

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
    const body = req.body;
    if (!body.question_text || !body.option_a || !body.option_b || !body.option_c || !body.option_d ||
        !isValidOption(body.correct_option) || Number(body.marks) <= 0) {
      throw Object.assign(new Error('Question text, four options, a valid correct option and positive marks are required'), { statusCode: 400 });
    }
    success(res, questionModel.create({
      exam_id: req.params.examId,
      question_text: body.question_text,
      option_a: body.option_a,
      option_b: body.option_b,
      option_c: body.option_c,
      option_d: body.option_d,
      correct_option: body.correct_option,
      marks: Number(body.marks)
    }), 201);
  } catch (error) { next(error); }
}

module.exports = { listQuestions, createQuestion };
