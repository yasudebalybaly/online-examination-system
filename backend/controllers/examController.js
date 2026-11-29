const examModel = require('../models/examModel');
const examService = require('../services/examService');
const { success } = require('../utils/responseHandler');

function createExam(req, res, next) {
  try {
    const data = examService.validateExamPayload(req.body);
    success(res, examModel.create({ ...data, teacher_id: req.user.id }), 201);
  } catch (error) { next(error); }
}

function listExams(req, res) {
  const exams = req.user.role === 'teacher'
    ? examModel.listByTeacher(req.user.id)
    : examModel.listPublished();
  success(res, exams);
}

function getExam(req, res, next) {
  try {
    if (req.user.role === 'student') {
      return success(res, examService.getPublishedExamForStudent(req.params.id));
    }
    const exam = examModel.findById(req.params.id);
    if (!exam) throw Object.assign(new Error('Examination not found'), { statusCode: 404 });
    if (exam.teacher_id !== req.user.id) throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
    success(res, exam);
  } catch (error) { next(error); }
}

function updateStatus(req, res, next) {
  try {
    const exam = examModel.findById(req.params.id);
    if (!exam) throw Object.assign(new Error('Examination not found'), { statusCode: 404 });
    if (exam.teacher_id !== req.user.id) throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
    if (!['published', 'closed'].includes(req.body.status)) throw Object.assign(new Error('Status must be published or closed'), { statusCode: 400 });
    if (!examModel.updateStatus(req.params.id, req.body.status)) throw Object.assign(new Error('Examination status could not be updated'), { statusCode: 400 });
    success(res, examModel.findById(req.params.id));
  } catch (error) { next(error); }
}

module.exports = { createExam, listExams, getExam, updateStatus };
