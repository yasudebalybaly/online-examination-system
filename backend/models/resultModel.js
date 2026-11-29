const { openDatabase } = require('../config/database');

function create(data) {
  const db = openDatabase();
  const result = db.prepare(
    `INSERT INTO results (attempt_id, obtained_marks, total_marks, percentage, passed)
     VALUES (?, ?, ?, ?, ?)`
  ).run(data.attempt_id, data.obtained_marks, data.total_marks, data.percentage, data.passed ? 1 : 0);
  const row = db.prepare('SELECT * FROM results WHERE id = ?').get(result.lastInsertRowid);
  db.close();
  return row;
}

function findByAttempt(attemptId) {
  const db = openDatabase();
  const result = db.prepare('SELECT * FROM results WHERE attempt_id = ?').get(attemptId);
  db.close();
  return result;
}

function listByStudent(studentId) {
  const db = openDatabase();
  const results = db.prepare(
    `SELECT r.*, e.title AS exam_title
     FROM results r
     JOIN attempts a ON a.id = r.attempt_id
     JOIN exams e ON e.id = a.exam_id
     WHERE a.student_id = ? ORDER BY r.generated_at DESC`
  ).all(studentId);
  db.close();
  return results;
}

function listSummaryByExam(examId) {
  const db = openDatabase();
  const attempts = db.prepare(
    `SELECT a.id AS attempt_id, a.started_at, a.submitted_at,
            u.id AS student_id, u.name AS student_name,
            r.obtained_marks, r.percentage, r.passed
     FROM attempts a
     JOIN users u ON u.id = a.student_id
     LEFT JOIN results r ON r.attempt_id = a.id
     WHERE a.exam_id = ? AND a.status = 'submitted'
     ORDER BY a.submitted_at DESC`
  ).all(examId);
  const summary = {
    attempt_count: attempts.length,
    average_percentage: attempts.length
      ? Number((attempts.reduce((sum, row) => sum + Number(row.percentage || 0), 0) / attempts.length).toFixed(2))
      : 0,
    passed_count: attempts.filter(row => row.passed === 1).length,
    failed_count: attempts.filter(row => row.passed === 0).length,
    attempts
  };
  db.close();
  return summary;
}

module.exports = { create, findByAttempt, listByStudent, listSummaryByExam };
