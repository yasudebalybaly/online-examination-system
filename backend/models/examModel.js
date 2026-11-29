const { openDatabase } = require('../config/database');

function create(data) {
  const db = openDatabase();
  const result = db.prepare(
    `INSERT INTO exams
     (teacher_id, title, course_name, exam_key, description, duration_minutes, passing_marks, start_time, end_time)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    data.teacher_id,
    data.title,
    data.course_name,
    data.exam_key,
    data.description,
    data.duration_minutes,
    data.passing_marks,
    data.start_time,
    data.end_time
  );
  const exam = db.prepare(
    `SELECT e.*, u.name AS teacher_name
     FROM exams e JOIN users u ON u.id = e.teacher_id
     WHERE e.id = ?`
  ).get(result.lastInsertRowid);
  db.close();
  return exam;
}

function findById(id) {
  const db = openDatabase();
  const exam = db.prepare(
    `SELECT e.*, u.name AS teacher_name
     FROM exams e JOIN users u ON u.id = e.teacher_id
     WHERE e.id = ?`
  ).get(id);
  db.close();
  return exam;
}

function findPublishedById(id) {
  const db = openDatabase();
  const exam = db.prepare(
    `SELECT e.*, u.name AS teacher_name
     FROM exams e JOIN users u ON u.id = e.teacher_id
     WHERE e.id = ? AND e.status = 'published'`
  ).get(id);
  db.close();
  return exam;
}

function listByTeacher(teacherId) {
  const db = openDatabase();
  const exams = db.prepare(
    `SELECT e.*, u.name AS teacher_name
     FROM exams e JOIN users u ON u.id = e.teacher_id
     WHERE e.teacher_id = ?
     ORDER BY e.created_at DESC`
  ).all(teacherId);
  db.close();
  return exams;
}

function listPublished() {
  const db = openDatabase();
  const exams = db.prepare(
    `SELECT e.id, e.title, e.course_name, e.description, e.duration_minutes,
            e.passing_marks, e.status, u.name AS teacher_name
     FROM exams e JOIN users u ON u.id = e.teacher_id
     WHERE e.status = 'published'`
  ).all();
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
     SET title = ?, course_name = ?, exam_key = ?, description = ?, duration_minutes = ?, passing_marks = ?, start_time = ?, end_time = ?
     WHERE id = ?`
  ).run(
    data.title,
    data.course_name,
    data.exam_key,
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

function updateAccess(id, data) {
  const db = openDatabase();
  const result = db.prepare(
    'UPDATE exams SET course_name = ?, exam_key = ? WHERE id = ?'
  ).run(data.course_name, data.exam_key, id);
  db.close();
  return result.changes > 0;
}

function examKeyExists(examKey, exceptId = null) {
  const db = openDatabase();
  const row = db.prepare(
    `SELECT 1 FROM exams
     WHERE exam_key = ? COLLATE NOCASE
       AND (? IS NULL OR id <> ?)
     LIMIT 1`
  ).get(examKey, exceptId, exceptId);
  db.close();
  return Boolean(row);
}

function updateResultVisibility(id, settings) {
  const db = openDatabase();
  const result = db.prepare(
    `UPDATE exams
     SET show_mcq_scores = ?, show_true_false_scores = ?,
         show_fill_blank_scores = ?, show_subjective_scores = ?
     WHERE id = ?`
  ).run(
    settings.show_mcq_scores ? 1 : 0,
    settings.show_true_false_scores ? 1 : 0,
    settings.show_fill_blank_scores ? 1 : 0,
    settings.show_subjective_scores ? 1 : 0,
    id
  );
  db.close();
  return result.changes > 0;
}

function deleteExam(id, teacherId) {
  const db = openDatabase();
  try {
    const transaction = db.transaction(() => {
      const exam = db.prepare(
        'SELECT teacher_id FROM exams WHERE id = ?'
      ).get(id);
      if (!exam) return 'not_found';
      if (exam.teacher_id !== teacherId) return 'forbidden';

      const result = db.prepare(
        'DELETE FROM exams WHERE id = ? AND teacher_id = ?'
      ).run(id, teacherId);
      return result.changes > 0 ? 'deleted' : 'not_found';
    });
    return transaction.immediate();
  } finally {
    db.close();
  }
}

module.exports = {
  create,
  findById,
  findPublishedById,
  listByTeacher,
  listPublished,
  updateStatus,
  updateDetails,
  updateAccess,
  examKeyExists,
  updateResultVisibility,
  deleteExam
};
