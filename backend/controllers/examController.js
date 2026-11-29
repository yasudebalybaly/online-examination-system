const examModel = require('../models/examModel');
const examService = require('../services/examService');
const attemptModel = require('../models/attemptModel');
const { success } = require('../utils/responseHandler');

function examKeyConflict(error) {
  return error.code === 'SQLITE_CONSTRAINT_UNIQUE' &&
    (error.message.includes('uq_exams_exam_key') || error.message.includes('exams.exam_key'));
}

function nextWithExamError(error, next) {
  if (examKeyConflict(error)) {
    return next(Object.assign(new Error('Exam key is already in use'), { statusCode: 409 }));
  }
  next(error);
}

function createExam(req, res, next) {
  try {
    const data = examService.validateExamPayload(req.body);
    if (examModel.examKeyExists(data.exam_key)) {
      throw Object.assign(new Error('Exam key is already in use'), { statusCode: 409 });
    }
    success(res, examModel.create({ ...data, teacher_id: req.user.id }), 201);
  } catch (error) { nextWithExamError(error, next); }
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
      if (storedExam.status === 'draft' || (storedExam.status === 'closed' && !attempt)) {
        throw Object.assign(new Error('Examination is not available'), { statusCode: 404 });
      }
      if (!attempt) {
        throw Object.assign(new Error('Enter the exam key and start an attempt before viewing questions'), { statusCode: 403 });
      }
      if (attempt.status !== 'in_progress') {
        throw Object.assign(new Error('Examination attempt is already completed'), { statusCode: 409 });
      }
      if (!['published', 'closed'].includes(storedExam.status)) {
        throw Object.assign(new Error('Examination is not available'), { statusCode: 404 });
      }
      const exam = {
        ...storedExam,
        questions: require('../models/questionModel').listForStudent(req.params.id)
      };
      delete exam.exam_key;
      delete exam.teacher_id;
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
      if (!exam.course_name || !exam.exam_key) {
        throw Object.assign(new Error('Set the course name and exam key before publishing'), { statusCode: 400 });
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
    if (examModel.examKeyExists(data.exam_key, Number(req.params.id))) {
      throw Object.assign(new Error('Exam key is already in use'), { statusCode: 409 });
    }
    examModel.updateDetails(req.params.id, data);
    success(res, examModel.findById(req.params.id));
  } catch (error) { nextWithExamError(error, next); }
}

function updateExamAccess(req, res, next) {
  try {
    const exam = examModel.findById(req.params.id);
    if (!exam) throw Object.assign(new Error('Examination not found'), { statusCode: 404 });
    if (exam.teacher_id !== req.user.id) throw Object.assign(new Error('Forbidden'), { statusCode: 403 });

    const data = examService.validateExamIdentity(req.body);
    if (examModel.examKeyExists(data.exam_key, Number(req.params.id))) {
      throw Object.assign(new Error('Exam key is already in use'), { statusCode: 409 });
    }
    examModel.updateAccess(req.params.id, data);
    success(res, examModel.findById(req.params.id));
  } catch (error) { nextWithExamError(error, next); }
}

function updateResultVisibility(req, res, next) {
  try {
    const exam = examModel.findById(req.params.id);
    if (!exam) throw Object.assign(new Error('Examination not found'), { statusCode: 404 });
    if (exam.teacher_id !== req.user.id) throw Object.assign(new Error('Forbidden'), { statusCode: 403 });

    const fields = [
      'show_mcq_scores',
      'show_true_false_scores',
      'show_fill_blank_scores',
      'show_subjective_scores'
    ];
    if (fields.some(field => typeof req.body[field] !== 'boolean')) {
      throw Object.assign(new Error('All score visibility settings must be true or false'), { statusCode: 400 });
    }

    examModel.updateResultVisibility(req.params.id, req.body);
    success(res, examModel.findById(req.params.id));
  } catch (error) { next(error); }
}

function deleteExam(req, res, next) {
  try {
    const outcome = examModel.deleteExam(
      Number(req.params.id),
      req.user.id
    );
    if (outcome === 'not_found') {
      throw Object.assign(new Error('Examination not found'), { statusCode: 404 });
    }
    if (outcome === 'forbidden') {
      throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
    }
    success(res, { deleted: true });
  } catch (error) { next(error); }
}

module.exports = {
  createExam,
  listExams,
  getExam,
  updateStatus,
  updateExam,
  updateExamAccess,
  updateResultVisibility,
  deleteExam
};
