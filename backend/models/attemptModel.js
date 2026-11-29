const { openDatabase } = require('../config/database');

function create(examId, studentId) {
  const db = openDatabase();
  try {
    const result = db.prepare(
      'INSERT INTO attempts (exam_id, student_id, status) VALUES (?, ?, ?)'
    ).run(examId, studentId, 'in_progress');
    return db.prepare('SELECT * FROM attempts WHERE id = ?').get(result.lastInsertRowid);
  } finally {
    db.close();
  }
}

function findByExamAndStudent(examId, studentId) {
  const db = openDatabase();
  const attempt = db.prepare(
    'SELECT * FROM attempts WHERE exam_id = ? AND student_id = ?'
  ).get(examId, studentId);
  db.close();
  return attempt;
}

function findById(id) {
  const db = openDatabase();
  const attempt = db.prepare('SELECT * FROM attempts WHERE id = ?').get(id);
  db.close();
  return attempt;
}

function saveAnswers(attemptId, answers) {
  const db = openDatabase();
  const transaction = db.transaction(items => {
    const insert = db.prepare(
      'INSERT OR REPLACE INTO answers (attempt_id, question_id, selected_option) VALUES (?, ?, ?)'
    );
    items.forEach(answer => insert.run(attemptId, answer.question_id, answer.selected_option));
  });
  transaction(answers);
  db.close();
}

function listAnswers(attemptId) {
  const db = openDatabase();
  const answers = db.prepare(
    'SELECT question_id, selected_option FROM answers WHERE attempt_id = ?'
  ).all(attemptId);
  db.close();
  return answers;
}

function submit(attemptId) {
  const db = openDatabase();
  const result = db.prepare(
    "UPDATE attempts SET status = 'submitted', submitted_at = datetime('now') WHERE id = ?"
  ).run(attemptId);
  db.close();
  return result.changes > 0;
}

module.exports = { create, findByExamAndStudent, findById, saveAnswers, listAnswers, submit };
