const examModel = require('../models/examModel');
const questionModel = require('../models/questionModel');

const LATE_SUBMISSION_TOLERANCE_MS = 10 * 1000;

function validateExamIdentity(payload = {}) {
  const courseName = typeof payload.course_name === 'string'
    ? payload.course_name.trim()
    : '';
  const examKey = typeof payload.exam_key === 'string'
    ? payload.exam_key.trim().toUpperCase()
    : '';
  if (!courseName || courseName.length > 120) {
    throw Object.assign(new Error('Course name is required and must not exceed 120 characters'), { statusCode: 400 });
  }
  if (!/^[A-Z0-9][A-Z0-9-]{3,31}$/.test(examKey)) {
    throw Object.assign(new Error('Exam key must be 4-32 letters, numbers or hyphens'), { statusCode: 400 });
  }
  return { course_name: courseName, exam_key: examKey };
}

function validateExamPayload(payload = {}) {
  const duration = Number(payload.duration_minutes);
  const passingMarks = Number(payload.passing_marks);
  const title = typeof payload.title === 'string' ? payload.title.trim() : '';
  if (!title || title.length > 150) {
    throw Object.assign(new Error('Title is required and must not exceed 150 characters'), { statusCode: 400 });
  }
  if (!Number.isInteger(duration) || duration < 1 || duration > 300) {
    throw Object.assign(new Error('Duration must be a whole number from 1 to 300 minutes'), { statusCode: 400 });
  }
  if (!Number.isInteger(passingMarks) || passingMarks < 0) {
    throw Object.assign(new Error('Passing marks must be a non-negative whole number'), { statusCode: 400 });
  }
  return {
    ...validateExamIdentity(payload),
    title,
    description: payload.description || '',
    duration_minutes: duration,
    passing_marks: passingMarks,
    start_time: payload.start_time || null,
    end_time: payload.end_time || null
  };
}

function getPublishedExamForStudent(examId) {
  const exam = examModel.findPublishedById(examId);
  if (!exam) throw Object.assign(new Error('Published examination not found'), { statusCode: 404 });
  delete exam.exam_key;
  delete exam.teacher_id;
  return {
    ...exam,
    questions: questionModel.listForStudent(examId)
  };
}

function calculateAttemptDeadline(startedAt, durationMinutes) {
  const startedTime = new Date(startedAt).getTime();
  if (Number.isNaN(startedTime)) {
    throw Object.assign(new Error('Invalid attempt start time'), { statusCode: 400 });
  }
  const duration = Number(durationMinutes);
  if (!Number.isInteger(duration) || duration < 1 || duration > 300) {
    throw Object.assign(new Error('Invalid examination duration'), { statusCode: 400 });
  }
  return new Date(startedTime + duration * 60 * 1000).toISOString();
}

function validateAttemptAvailability(exam, now = Date.now()) {
  if (!exam || exam.status !== 'published') {
    throw Object.assign(new Error('Published examination not found'), { statusCode: 404 });
  }

  const nowTime = Number(now);
  if (exam.start_time) {
    const startTime = new Date(exam.start_time).getTime();
    if (!Number.isNaN(startTime) && nowTime < startTime) {
      throw Object.assign(new Error('Examination is not available yet'), { statusCode: 409 });
    }
  }
  if (exam.end_time) {
    const endTime = new Date(exam.end_time).getTime();
    if (!Number.isNaN(endTime) && nowTime > endTime) {
      throw Object.assign(new Error('Examination availability period has ended'), { statusCode: 409 });
    }
  }
  return true;
}

function isSubmissionWithinTolerance(dueEndTime, now = Date.now()) {
  const deadline = new Date(dueEndTime).getTime();
  if (Number.isNaN(deadline)) return false;
  return Number(now) <= deadline + LATE_SUBMISSION_TOLERANCE_MS;
}

function isAutomaticSubmissionDue(dueEndTime, now = Date.now()) {
  const deadline = new Date(dueEndTime).getTime();
  if (Number.isNaN(deadline)) return false;
  return Number(now) > deadline + LATE_SUBMISSION_TOLERANCE_MS;
}

module.exports = {
  validateExamIdentity,
  validateExamPayload,
  getPublishedExamForStudent,
  calculateAttemptDeadline,
  validateAttemptAvailability,
  isSubmissionWithinTolerance,
  isAutomaticSubmissionDue,
  LATE_SUBMISSION_TOLERANCE_MS
};
