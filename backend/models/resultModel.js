const { openDatabase } = require('../config/database');
const gradingService = require('../services/gradingService');

function create(data) {
  const db = openDatabase();
  try {
    const result = db.prepare(
      `INSERT INTO results
       (attempt_id, obtained_marks, total_marks, percentage, passed, grading_status)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      data.attempt_id,
      data.obtained_marks,
      data.total_marks,
      data.percentage,
      data.passed ? 1 : 0,
      data.grading_status || 'graded'
    );
    return db.prepare('SELECT * FROM results WHERE id = ?').get(result.lastInsertRowid);
  } finally {
    db.close();
  }
}

function findByAttempt(attemptId) {
  const db = openDatabase();
  try {
    return db.prepare('SELECT * FROM results WHERE attempt_id = ?').get(attemptId);
  } finally {
    db.close();
  }
}

function scoreBreakdown(db, examId, attemptId) {
  const ownsDatabase = !db;
  const database = db || openDatabase();
  try {
    const rows = database.prepare(
      `SELECT q.question_type,
              COALESCE(SUM(q.marks), 0) AS total_marks,
              COALESCE(SUM(a.awarded_marks), 0) AS obtained_marks,
              SUM(CASE
                    WHEN q.question_type = 'subjective' AND a.awarded_marks IS NULL
                    THEN 1 ELSE 0
                  END) AS pending_count
       FROM questions q
       LEFT JOIN answers a ON a.question_id = q.id AND a.attempt_id = ?
       WHERE q.exam_id = ?
       GROUP BY q.question_type`
    ).all(attemptId, examId);
    return Object.fromEntries(rows.map(row => [
      row.question_type,
      {
        obtained_marks: Number(row.obtained_marks),
        total_marks: Number(row.total_marks),
        pending_count: Number(row.pending_count || 0)
      }
    ]));
  } finally {
    if (ownsDatabase) database.close();
  }
}

function subjectiveResults(db, examId, attemptId) {
  const ownsDatabase = !db;
  const database = db || openDatabase();
  try {
    return database.prepare(
      `SELECT q.id AS question_id, q.question_text, q.marks,
              a.answer_text, a.awarded_marks, a.teacher_feedback
       FROM questions q
       LEFT JOIN answers a ON a.question_id = q.id AND a.attempt_id = ?
       WHERE q.exam_id = ? AND q.question_type = 'subjective'
       ORDER BY q.id`
    ).all(attemptId, examId);
  } finally {
    if (ownsDatabase) database.close();
  }
}

function listByStudent(studentId) {
  const db = openDatabase();
  try {
    const results = db.prepare(
      `SELECT r.*, a.exam_id, e.title AS exam_title,
              e.show_mcq_scores, e.show_true_false_scores,
              e.show_fill_blank_scores, e.show_subjective_scores
       FROM results r
       JOIN attempts a ON a.id = r.attempt_id
       JOIN exams e ON e.id = a.exam_id
       WHERE a.student_id = ? ORDER BY r.generated_at DESC`
    ).all(studentId);
    return results.map(result => ({
      ...result,
      score_breakdown: scoreBreakdown(db, result.exam_id, result.attempt_id),
      subjective_results: subjectiveResults(db, result.exam_id, result.attempt_id)
    }));
  } finally {
    db.close();
  }
}

function listSummaryByExam(examId) {
  const db = openDatabase();
  try {
    const attempts = db.prepare(
      `SELECT a.id AS attempt_id, a.exam_id, a.started_at, a.submitted_at,
              u.id AS student_id, u.name AS student_name,
              r.obtained_marks, r.total_marks, r.percentage, r.passed,
              r.grading_status
       FROM attempts a
       JOIN users u ON u.id = a.student_id
       LEFT JOIN results r ON r.attempt_id = a.id
       WHERE a.exam_id = ? AND a.status = 'submitted'
       ORDER BY a.submitted_at DESC`
    ).all(examId);
    const graded = attempts.filter(row => row.grading_status === 'graded');
    return {
      attempt_count: attempts.length,
      pending_review_count: attempts.filter(row => row.grading_status === 'pending').length,
      average_percentage: graded.length
        ? Number((graded.reduce((sum, row) => sum + Number(row.percentage || 0), 0) / graded.length).toFixed(2))
        : 0,
      passed_count: graded.filter(row => row.passed === 1).length,
      failed_count: graded.filter(row => row.passed === 0).length,
      attempts: attempts.map(attempt => ({
        ...attempt,
        score_breakdown: scoreBreakdown(db, examId, attempt.attempt_id),
        subjective_questions: subjectiveResults(db, examId, attempt.attempt_id)
      }))
    };
  } finally {
    db.close();
  }
}

function gradeSubjectiveAttempt(attemptId, teacherId, grades) {
  const db = openDatabase();
  try {
    const transaction = db.transaction(() => {
      const attempt = db.prepare(
        `SELECT a.id, a.exam_id, a.status, e.teacher_id, e.passing_marks
         FROM attempts a JOIN exams e ON e.id = a.exam_id
         WHERE a.id = ?`
      ).get(attemptId);
      if (!attempt) return { status: 'not_found' };
      if (attempt.teacher_id !== teacherId) return { status: 'forbidden' };
      if (attempt.status !== 'submitted') return { status: 'not_submitted' };

      const questions = db.prepare(
        `SELECT id, question_text, question_type, correct_answer,
                correct_option, marks
         FROM questions WHERE exam_id = ? ORDER BY id`
      ).all(attempt.exam_id);
      const subjective = questions.filter(question => question.question_type === 'subjective');
      if (!subjective.length) return { status: 'no_subjective_questions' };
      if (!Array.isArray(grades) || grades.length !== subjective.length) {
        return { status: 'incomplete_grades' };
      }

      const questionById = new Map(subjective.map(question => [question.id, question]));
      const seen = new Set();
      const validatedGrades = [];
      for (const grade of grades) {
        const questionId = Number(grade.question_id);
        const question = questionById.get(questionId);
        const rawMarks = grade.awarded_marks;
        const awardedMarks = typeof rawMarks === 'number'
          ? rawMarks
          : typeof rawMarks === 'string' && rawMarks.trim()
            ? Number(rawMarks)
            : Number.NaN;
        const feedback = grade.teacher_feedback == null ? '' : grade.teacher_feedback;
        if (!question || seen.has(questionId) ||
            !Number.isFinite(awardedMarks) || awardedMarks < 0 ||
            awardedMarks > Number(question.marks) ||
            typeof feedback !== 'string' || feedback.length > 2000) {
          return { status: 'invalid_grade' };
        }
        seen.add(questionId);
        validatedGrades.push({ questionId, awardedMarks, feedback });
      }

      const upsertGrade = db.prepare(
        `INSERT INTO answers
         (attempt_id, question_id, awarded_marks, teacher_feedback)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(attempt_id, question_id)
         DO UPDATE SET awarded_marks = excluded.awarded_marks,
                       teacher_feedback = excluded.teacher_feedback`
      );
      for (const grade of validatedGrades) {
        upsertGrade.run(
          attemptId,
          grade.questionId,
          grade.awardedMarks,
          grade.feedback
        );
      }

      const answers = db.prepare(
        `SELECT question_id, selected_option, answer_text, awarded_marks
         FROM answers WHERE attempt_id = ?`
      ).all(attemptId);
      const grading = gradingService.gradeAttempt(answers, questions);
      const passed = !grading.pendingSubjective &&
        gradingService.evaluatePass(grading.obtainedMarks, attempt.passing_marks);
      db.prepare(
        `UPDATE results
         SET obtained_marks = ?, total_marks = ?, percentage = ?, passed = ?,
             grading_status = ?
         WHERE attempt_id = ?`
      ).run(
        grading.obtainedMarks,
        grading.totalMarks,
        grading.percentage,
        passed ? 1 : 0,
        grading.pendingSubjective ? 'pending' : 'graded',
        attemptId
      );
      return {
        status: 'ok',
        result: db.prepare('SELECT * FROM results WHERE attempt_id = ?').get(attemptId)
      };
    });
    return transaction.immediate();
  } finally {
    db.close();
  }
}

module.exports = {
  create,
  findByAttempt,
  listByStudent,
  listSummaryByExam,
  scoreBreakdown,
  subjectiveResults,
  gradeSubjectiveAttempt
};
