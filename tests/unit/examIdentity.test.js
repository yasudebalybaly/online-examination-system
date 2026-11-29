const Database = require('better-sqlite3');
const { migrateExamIdentity } = require('../../backend/config/database');

describe('exam identity migration', () => {
  test('adds course and key columns to an existing database with case-insensitive key uniqueness', () => {
    const db = new Database(':memory:');
    db.exec(`
      CREATE TABLE exams (id INTEGER PRIMARY KEY, title TEXT NOT NULL);
      INSERT INTO exams (title) VALUES ('Legacy exam');
    `);

    migrateExamIdentity(db);
    const legacy = db.prepare('SELECT course_name, exam_key FROM exams WHERE id = 1').get();
    expect(legacy).toEqual({ course_name: '', exam_key: null });

    db.prepare('UPDATE exams SET course_name = ?, exam_key = ? WHERE id = 1')
      .run('Software Quality Engineering', 'SQE-2026');
    db.prepare('INSERT INTO exams (title, course_name, exam_key) VALUES (?, ?, ?)')
      .run('Another exam', 'Software Quality Engineering', 'OTHER-2026');
    expect(() => db.prepare(
      'INSERT INTO exams (title, course_name, exam_key) VALUES (?, ?, ?)'
    ).run('Duplicate key', 'Other course', 'sqe-2026')).toThrow();
    db.close();
  });
});
