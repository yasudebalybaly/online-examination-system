const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

function getDatabasePath() {
  if (process.env.NODE_ENV === 'test') {
    return process.env.TEST_DB_PATH || path.join(__dirname, '..', 'database', 'test.sqlite');
  }
  return process.env.DB_PATH || path.join(__dirname, '..', 'database', 'examinations.sqlite');
}

function openDatabase() {
  const databasePath = path.resolve(getDatabasePath());
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const db = new Database(databasePath);
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');
  return db;
}

function initializeDatabase(db) {
  const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
  db.exec(fs.readFileSync(schemaPath, 'utf8'));
  migrateAttemptDeadline(db);
  migrateResultUniqueness(db);
  return db;
}

function migrateResultUniqueness(db) {
  const duplicateCount = db.prepare(
    'SELECT COUNT(*) AS count FROM (SELECT attempt_id FROM results GROUP BY attempt_id HAVING COUNT(*) > 1)'
  ).get().count;
  if (duplicateCount > 0) {
    throw new Error('Cannot enforce one result per attempt: duplicate existing results found');
  }
  db.exec(
    'CREATE UNIQUE INDEX IF NOT EXISTS uq_results_attempt_id ON results(attempt_id)'
  );
}

function migrateAttemptDeadline(db) {
  const attemptColumns = db.prepare("PRAGMA table_info(attempts)").all();
  if (!attemptColumns.some(column => column.name === 'due_end_time')) {
    db.exec('ALTER TABLE attempts ADD COLUMN due_end_time TEXT');
  }

  const attempts = db.prepare(
    `SELECT a.id, a.started_at, e.duration_minutes
     FROM attempts a
     JOIN exams e ON e.id = a.exam_id
     WHERE a.due_end_time IS NULL`
  ).all();

  const updateDeadline = db.prepare(
    'UPDATE attempts SET due_end_time = ? WHERE id = ?'
  );
  const transaction = db.transaction(rows => {
    for (const attempt of rows) {
      const startedAt = new Date(attempt.started_at);
      if (Number.isNaN(startedAt.getTime())) continue;
      const deadline = new Date(
        startedAt.getTime() + Number(attempt.duration_minutes) * 60 * 1000
      );
      updateDeadline.run(deadline.toISOString(), attempt.id);
    }
  });
  transaction(attempts);
}

module.exports = {
  openDatabase,
  initializeDatabase,
  getDatabasePath,
  migrateAttemptDeadline,
  migrateResultUniqueness
};
