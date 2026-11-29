const { openDatabase } = require('../config/database');

function create(data) {
  const db = openDatabase();
  const result = db.prepare(
    `INSERT INTO questions
     (exam_id, question_text, question_type, correct_answer,
      option_a, option_b, option_c, option_d, correct_option, marks)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    data.exam_id,
    data.question_text,
    data.question_type,
    data.correct_answer,
    data.option_a,
    data.option_b,
    data.option_c,
    data.option_d,
    data.correct_option,
    data.marks
  );
  const question = db.prepare('SELECT * FROM questions WHERE id = ?').get(result.lastInsertRowid);
  db.close();
  return question;
}

function listByExam(examId) {
  const db = openDatabase();
  const questions = db.prepare('SELECT * FROM questions WHERE exam_id = ? ORDER BY id').all(examId);
  db.close();
  return questions;
}

function listForStudent(examId) {
  const db = openDatabase();
  const questions = db.prepare(
    `SELECT id, exam_id, question_text, question_type,
            option_a, option_b, option_c, option_d, marks
     FROM questions WHERE exam_id = ? ORDER BY id`
  ).all(examId);
  db.close();
  return questions;
}

function updateQuestion(id, examId, data) {
  const db = openDatabase();
  const result = db.prepare(
    `UPDATE questions
     SET question_text = ?, question_type = ?, correct_answer = ?,
         option_a = ?, option_b = ?, option_c = ?, option_d = ?,
         correct_option = ?, marks = ?
     WHERE id = ? AND exam_id = ?`
  ).run(
    data.question_text,
    data.question_type,
    data.correct_answer,
    data.option_a,
    data.option_b,
    data.option_c,
    data.option_d,
    data.correct_option,
    data.marks,
    id,
    examId
  );
  db.close();
  return result.changes > 0;
}

function deleteQuestion(id, examId) {
  const db = openDatabase();
  const result = db.prepare(
    'DELETE FROM questions WHERE id = ? AND exam_id = ?'
  ).run(id, examId);
  db.close();
  return result.changes > 0;
}

module.exports = {
  create,
  listByExam,
  listForStudent,
  updateQuestion,
  deleteQuestion
};
