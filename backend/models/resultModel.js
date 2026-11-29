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

module.exports = { create, findByAttempt, listByStudent };
