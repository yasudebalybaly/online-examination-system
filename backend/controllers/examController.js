const examModel = require('../models/examModel');
const examService = require('../services/examService');
const attemptModel = require('../models/attemptModel');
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
      const attempt = attemptModel.findByExamAndStudent(req.params.id, req.user.id);
      const storedExam = examModel.findById(req.params.id);
      if (!storedExam) {
        throw Object.assign(new Error('Examination not found'), { statusCode: 404 });
      }
      if (storedExam.status !== 'published' && !attempt) {
        throw Object.assign(new Error('Examination is not available'), { statusCode: 404 });
      }
      if (attempt && storedExam.status === 'closed' && attempt.status !== 'in_progress') {
        throw Object.assign(new Error('Examination attempt is already completed'), { statusCode: 409 });
      }
      const exam = {
        ...storedExam,
        questions: require('../models/questionModel').listForStudent(req.params.id)
      };
      return success(res, {
        ...exam,
        due_end_time: attempt ? attempt.due_end_time : null
      });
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
    if (!['published', 'closed'].includes(req.body.status)) {
      throw Object.assign(new Error('Status must be published or closed'), { statusCode: 400 });
    }
    if (req.body.status === 'published') {
      if (exam.status !== 'draft') {
        throw Object.assign(new Error('Only draft examinations can be published'), { statusCode: 409 });
      }
      const db = require('../config/database');
      const database = db.openDatabase();
      const questionCount = database.prepare(
        'SELECT COUNT(*) AS count FROM questions WHERE exam_id = ?'
      ).get(exam.id).count;
      const totalMarks = database.prepare(
        'SELECT COALESCE(SUM(marks), 0) AS total FROM questions WHERE exam_id = ?'
      ).get(exam.id).total;
      database.close();
      if (questionCount < 1) {
        throw Object.assign(new Error('Examination must contain at least one question before publishing'), { statusCode: 400 });
      }
      if (Number(exam.passing_marks) > Number(totalMarks)) {
        throw Object.assign(new Error('Passing marks cannot exceed total marks'), { statusCode: 400 });
      }
    }
    if (req.body.status === 'closed' && exam.status !== 'published') {
      throw Object.assign(new Error('Only published examinations can be closed'), { statusCode: 409 });
    }
    if (!examModel.updateStatus(req.params.id, req.body.status)) throw Object.assign(new Error('Examination status could not be updated'), { statusCode: 400 });
    success(res, examModel.findById(req.params.id));
  } catch (error) { next(error); }
}

function updateExam(req, res, next) {
  try {
    const exam = examModel.findById(req.params.id);
    if (!exam) throw Object.assign(new Error('Examination not found'), { statusCode: 404 });
    if (exam.teacher_id !== req.user.id) throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
    if (exam.status !== 'draft') {
      throw Object.assign(new Error('Only draft examinations can be edited'), { statusCode: 409 });
    }
    const data = examService.validateExamPayload(req.body);
    examModel.updateDetails(req.params.id, data);
    success(res, examModel.findById(req.params.id));
  } catch (error) { next(error); }
}

module.exports = { createExam, listExams, getExam, updateStatus, updateExam };
