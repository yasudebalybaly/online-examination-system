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
  migrateExamIdentity(db);
  migrateAttemptDeadline(db);
  migrateQuestionTypes(db);
  migrateResultUniqueness(db);
  return db;
}

function migrateExamIdentity(db) {
  const existing = new Set(
    db.prepare('PRAGMA table_info(exams)').all().map(column => column.name)
  );
  if (!existing.has('course_name')) {
    db.exec("ALTER TABLE exams ADD COLUMN course_name TEXT NOT NULL DEFAULT ''");
  }
  if (!existing.has('exam_key')) {
    db.exec('ALTER TABLE exams ADD COLUMN exam_key TEXT');
  }
  db.exec(
    `CREATE UNIQUE INDEX IF NOT EXISTS uq_exams_exam_key
     ON exams(exam_key COLLATE NOCASE)
     WHERE exam_key IS NOT NULL AND exam_key <> ''`
  );
}

function migrateQuestionTypes(db) {
  const additions = {
    exams: [
      ['show_mcq_scores', 'INTEGER NOT NULL DEFAULT 0 CHECK (show_mcq_scores IN (0, 1))'],
      ['show_true_false_scores', 'INTEGER NOT NULL DEFAULT 0 CHECK (show_true_false_scores IN (0, 1))'],
      ['show_fill_blank_scores', 'INTEGER NOT NULL DEFAULT 0 CHECK (show_fill_blank_scores IN (0, 1))'],
      ['show_subjective_scores', 'INTEGER NOT NULL DEFAULT 0 CHECK (show_subjective_scores IN (0, 1))']
    ],
    questions: [
      ['question_type', "TEXT NOT NULL DEFAULT 'mcq' CHECK (question_type IN ('mcq', 'true_false', 'fill_blank', 'subjective'))"],
      ['correct_answer', 'TEXT']
    ],
    answers: [
      ['answer_text', 'TEXT'],
      ['awarded_marks', 'REAL'],
      ['teacher_feedback', 'TEXT']
    ],
    results: [
      ['grading_status', "TEXT NOT NULL DEFAULT 'graded' CHECK (grading_status IN ('pending', 'graded'))"]
    ]
  };

  for (const [table, columns] of Object.entries(additions)) {
    const existing = new Set(
      db.prepare(`PRAGMA table_info(${table})`).all().map(column => column.name)
    );
    for (const [name, definition] of columns) {
      if (!existing.has(name)) {
        db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${definition}`);
      }
    }
  }

  db.exec(
    `UPDATE answers
     SET awarded_marks = CASE
       WHEN selected_option = (
         SELECT correct_option FROM questions WHERE questions.id = answers.question_id
       ) THEN (
         SELECT marks FROM questions WHERE questions.id = answers.question_id
       )
       ELSE 0
     END
     WHERE awarded_marks IS NULL
       AND (SELECT question_type FROM questions WHERE questions.id = answers.question_id)
           IN ('mcq', 'true_false')`
  );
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
  migrateExamIdentity,
  migrateQuestionTypes,
  migrateResultUniqueness
};
