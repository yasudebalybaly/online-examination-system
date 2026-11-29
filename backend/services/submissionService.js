const { openDatabase } = require('../config/database');
const examService = require('./examService');
const gradingService = require('./gradingService');
const { isValidOption } = require('../utils/validators');

function httpError(message, statusCode) {
  return Object.assign(new Error(message), { statusCode });
}

function finalizeSubmission({
  attemptId,
  studentId = null,
  answers = null,
  now = Date.now(),
  submissionKind = 'manual'
}) {
  if (submissionKind === 'manual' && !Array.isArray(answers)) {
    throw httpError('Answers array is required', 400);
  }
  const db = openDatabase();
  try {
    const transaction = db.transaction(() => {
      const attempt = db.prepare(
        'SELECT * FROM attempts WHERE id = ?'
      ).get(attemptId);
      if (!attempt) throw httpError('Attempt not found', 404);
      if (submissionKind === 'manual' && attempt.student_id !== studentId) {
        throw httpError('Forbidden', 403);
      }
      if (attempt.status === 'submitted') {
        throw httpError('Attempt has already been submitted', 409);
      }
      if (db.prepare('SELECT id FROM results WHERE attempt_id = ?').get(attemptId)) {
        throw httpError('Attempt has already been submitted', 409);
      }
      if (submissionKind === 'manual' &&
          !examService.isSubmissionWithinTolerance(attempt.due_end_time, now)) {
        throw httpError('Submission deadline has passed', 409);
      }
      if (submissionKind === 'automatic') {
        if (!examService.isAutomaticSubmissionDue(attempt.due_end_time, now)) {
          throw httpError('Attempt deadline has not expired', 409);
        }
      }

      const exam = db.prepare(
        'SELECT * FROM exams WHERE id = ?'
      ).get(attempt.exam_id);
      if (!exam) throw httpError('Examination not found', 404);

      const questions = db.prepare(
        `SELECT id, exam_id, question_text, question_type, correct_answer,
                option_a, option_b, option_c, option_d, correct_option, marks
         FROM questions WHERE exam_id = ? ORDER BY id`
      ).all(attempt.exam_id);

      const questionById = new Map(questions.map(question => [question.id, question]));
      const seenQuestionIds = new Set();
      if (submissionKind === 'manual') {
        const normalizedAnswers = [];
        for (const answer of answers) {
          const questionId = Number(answer && answer.question_id);
          if (!Number.isInteger(questionId) || !questionById.has(questionId)) {
            throw httpError('Answer contains an invalid question', 400);
          }
          if (seenQuestionIds.has(questionId)) {
            throw httpError('Duplicate question answer is not allowed', 400);
          }
          seenQuestionIds.add(questionId);
          const question = questionById.get(questionId);
          const selectedOption = answer.selected_option == null
            ? null
            : String(answer.selected_option).toUpperCase();
          const answerText = answer.answer_text == null ? null : answer.answer_text;
          if (answerText !== null &&
              (typeof answerText !== 'string' || answerText.length > 5000)) {
            throw httpError('Answer text must be 5000 characters or fewer', 400);
          }
          if (['mcq', 'true_false'].includes(question.question_type || 'mcq')) {
            if (selectedOption !== null &&
                (!isValidOption(selectedOption) ||
                 (question.question_type === 'true_false' && !['A', 'B'].includes(selectedOption)))) {
              throw httpError('Answer contains an invalid selected option', 400);
            }
            if (answerText !== null) {
              throw httpError('Answer contains text for a selection question', 400);
            }
          } else if (selectedOption !== null) {
            throw httpError('Answer contains an option for a text question', 400);
          }
          normalizedAnswers.push({
            question_id: questionId,
            selected_option: selectedOption,
            answer_text: answerText
          });
        }

        const insertAnswer = db.prepare(
          `INSERT INTO answers (attempt_id, question_id, selected_option, answer_text)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(attempt_id, question_id)
           DO UPDATE SET selected_option = excluded.selected_option,
                         answer_text = excluded.answer_text`
        );
        for (const answer of normalizedAnswers) {
          insertAnswer.run(
            attemptId,
            answer.question_id,
            answer.selected_option,
            answer.answer_text
          );
        }
      } else {
        const storedAnswers = db.prepare(
          'SELECT question_id, selected_option, answer_text FROM answers WHERE attempt_id = ?'
        ).all(attemptId);
        for (const answer of storedAnswers) {
          if (!questionById.has(answer.question_id)) {
            throw httpError('Saved answer contains an invalid question', 400);
          }
        }
      }

      const submittedAt = new Date(now).toISOString();
      const statusUpdate = db.prepare(
        `UPDATE attempts
         SET status = 'submitted', submitted_at = ?
         WHERE id = ? AND status = 'in_progress'`
      ).run(submittedAt, attemptId);
      if (statusUpdate.changes !== 1) {
        throw httpError('Attempt has already been submitted', 409);
      }

      const storedAnswers = db.prepare(
        'SELECT question_id, selected_option, answer_text, awarded_marks FROM answers WHERE attempt_id = ?'
      ).all(attemptId);
      const grading = gradingService.gradeAttempt(storedAnswers, questions);
      const updateAward = db.prepare(
        'UPDATE answers SET awarded_marks = ? WHERE attempt_id = ? AND question_id = ?'
      );
      for (const item of grading.questionGrades) {
        if (item.question_type !== 'subjective') {
          updateAward.run(item.awarded_marks, attemptId, item.question_id);
        }
      }
      const passed = !grading.pendingSubjective &&
        gradingService.evaluatePass(grading.obtainedMarks, exam.passing_marks);

      const insertResult = db.prepare(
        `INSERT INTO results
         (attempt_id, obtained_marks, total_marks, percentage, passed, grading_status)
         VALUES (?, ?, ?, ?, ?, ?)`
      );
      const resultInsert = insertResult.run(
        attemptId,
        grading.obtainedMarks,
        grading.totalMarks,
        grading.percentage,
        passed ? 1 : 0,
        grading.pendingSubjective ? 'pending' : 'graded'
      );
      const result = db.prepare(
        'SELECT * FROM results WHERE id = ?'
      ).get(resultInsert.lastInsertRowid);
      return result;
    });

    return transaction.immediate();
  } finally {
    db.close();
  }
}

function finalizeManualSubmission(options) {
  return finalizeSubmission({ ...options, submissionKind: 'manual' });
}

function finalizeAutomaticSubmission(options) {
  return finalizeSubmission({ ...options, submissionKind: 'automatic' });
}

module.exports = {
  finalizeManualSubmission,
  finalizeAutomaticSubmission,
  finalizeSubmission
};
