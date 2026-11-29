const examModel = require('../models/examModel');
const questionModel = require('../models/questionModel');

function validateExamPayload(payload) {
  const duration = Number(payload.duration_minutes);
  const passingMarks = Number(payload.passing_marks);
  if (!payload.title || duration <= 0 || passingMarks < 0) {
    throw Object.assign(new Error('Title, positive duration and non-negative passing marks are required'), { statusCode: 400 });
  }
  return { title: payload.title, description: payload.description || '', duration_minutes: duration, passing_marks: passingMarks };
}

function getPublishedExamForStudent(examId) {
  const exam = examModel.findPublishedById(examId);
  if (!exam) throw Object.assign(new Error('Published examination not found'), { statusCode: 404 });
  return {
    ...exam,
    questions: questionModel.listForStudent(examId)
  };
}

module.exports = { validateExamPayload, getPublishedExamForStudent };
