const { openDatabase } = require('../config/database');

function create(data) {
  const db = openDatabase();
  const result = db.prepare(
    `INSERT INTO exams
     (teacher_id, title, description, duration_minutes, passing_marks, start_time, end_time)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    data.teacher_id,
    data.title,
    data.description,
    data.duration_minutes,
    data.passing_marks,
    data.start_time,
    data.end_time
  );
  const exam = db.prepare('SELECT * FROM exams WHERE id = ?').get(result.lastInsertRowid);
  db.close();
  return exam;
}

function findById(id) {
  const db = openDatabase();
  const exam = db.prepare('SELECT * FROM exams WHERE id = ?').get(id);
  db.close();
  return exam;
}

function findPublishedById(id) {
  const db = openDatabase();
  const exam = db.prepare("SELECT * FROM exams WHERE id = ? AND status = 'published'").get(id);
  db.close();
  return exam;
}

function listByTeacher(teacherId) {
  const db = openDatabase();
  const exams = db.prepare('SELECT * FROM exams WHERE teacher_id = ? ORDER BY created_at DESC').all(teacherId);
  db.close();
  return exams;
}

function listPublished() {
  const db = openDatabase();
  const exams = db.prepare("SELECT id, title, description, duration_minutes, passing_marks, status FROM exams WHERE status = 'published'").all();
  db.close();
  return exams;
}

function updateStatus(id, status) {
  const db = openDatabase();
  const result = db.prepare('UPDATE exams SET status = ? WHERE id = ?').run(status, id);
  db.close();
  return result.changes > 0;
}

function updateDetails(id, data) {
  const db = openDatabase();
  const result = db.prepare(
    `UPDATE exams
     SET title = ?, description = ?, duration_minutes = ?, passing_marks = ?, start_time = ?, end_time = ?
     WHERE id = ?`
  ).run(
    data.title,
    data.description,
    data.duration_minutes,
    data.passing_marks,
    data.start_time,
    data.end_time,
    id
  );
  db.close();
  return result.changes > 0;
}

module.exports = {
  create,
  findById,
  findPublishedById,
  listByTeacher,
  listPublished,
  updateStatus,
  updateDetails
};
