const { openDatabase, initializeDatabase } = require('../../backend/config/database');
const { startAttemptWorker } = require('../../backend/services/attemptWorker');
const { finalizeAutomaticSubmission } = require('../../backend/services/submissionService');

describe('automatic examination submission worker', () => {
  beforeAll(() => {
    initializeDatabase(openDatabase()).close();
  });

  function insertFixture(prefix, dueEndTime, answers = []) {
    const db = openDatabase();
    const student = db.prepare(
      'INSERT INTO users (name,email,password_hash,role) VALUES (?, ?, ?, ?)'
    ).run(`${prefix} Student`, `${prefix}@example.com`, 'test-hash', 'student');
    const teacher = db.prepare(
      'INSERT INTO users (name,email,password_hash,role) VALUES (?, ?, ?, ?)'
    ).run(`${prefix} Teacher`, `${prefix}-teacher@example.com`, 'test-hash', 'teacher');
    const exam = db.prepare(
      `INSERT INTO exams
       (teacher_id,title,duration_minutes,passing_marks,status)
       VALUES (?, ?, ?, ?, 'published')`
    ).run(teacher.lastInsertRowid, `${prefix} Exam`, 30, 1);
    const question = db.prepare(
      `INSERT INTO questions
       (exam_id,question_text,option_a,option_b,option_c,option_d,correct_option,marks)
       VALUES (?, 'Q?', 'A', 'B', 'C', 'D', 'A', 1)`
    ).run(exam.lastInsertRowid);
    const attempt = db.prepare(
      `INSERT INTO attempts
       (exam_id,student_id,started_at,due_end_time,status)
       VALUES (?, ?, '2026-11-29T10:00:00.000Z', ?, 'in_progress')`
    ).run(exam.lastInsertRowid, student.lastInsertRowid, dueEndTime);

    for (const answer of answers) {
      db.prepare(
        'INSERT INTO answers (attempt_id,question_id,selected_option) VALUES (?, ?, ?)'
      ).run(attempt.lastInsertRowid, question.lastInsertRowid, answer);
    }
    const result = {
      attemptId: attempt.lastInsertRowid,
      questionId: question.lastInsertRowid
    };
    db.close();
    return result;
  }

  test('automatically submits an expired attempt with saved answers', () => {
    const fixture = insertFixture(
      `auto-expired-${Date.now()}`,
      '2026-11-29T10:30:00.000Z',
      ['A']
    );
    const worker = startAttemptWorker({
      intervalMs: 1000,
      now: () => Date.parse('2026-11-29T10:31:00.000Z')
    });
    return worker.processExpiredAttempts().then(() => {
      worker.stop();
      const db = openDatabase();
      const attempt = db.prepare('SELECT status FROM attempts WHERE id=?').get(fixture.attemptId);
      const results = db.prepare('SELECT * FROM results WHERE attempt_id=?').all(fixture.attemptId);
      db.close();
      expect(attempt.status).toBe('submitted');
      expect(results).toHaveLength(1);
      expect(results[0].obtained_marks).toBe(1);
    });
  });

  test('does not submit an unexpired attempt', () => {
    const fixture = insertFixture(
      `auto-unexpired-${Date.now()}`,
      '2026-11-29T10:30:00.000Z',
      ['A']
    );
    const worker = startAttemptWorker({
      intervalMs: 1000,
      now: () => Date.parse('2026-11-29T10:29:00.000Z')
    });
    return worker.processExpiredAttempts().then(() => {
      worker.stop();
      const db = openDatabase();
      const attempt = db.prepare('SELECT status FROM attempts WHERE id=?').get(fixture.attemptId);
      const results = db.prepare('SELECT * FROM results WHERE attempt_id=?').all(fixture.attemptId);
      db.close();
      expect(attempt.status).toBe('in_progress');
      expect(results).toHaveLength(0);
    });
  });

  test('processes multiple expired attempts and finalizes only once', () => {
    const first = insertFixture(`auto-multi-a-${Date.now()}`, '2026-11-29T10:20:00.000Z', ['A']);
    const second = insertFixture(`auto-multi-b-${Date.now()}`, '2026-11-29T10:21:00.000Z', []);
    const worker = startAttemptWorker({
      intervalMs: 1000,
      now: () => Date.parse('2026-11-29T10:32:00.000Z')
    });
    return worker.processExpiredAttempts().then(() => worker.processExpiredAttempts()).then(() => {
      worker.stop();
      const db = openDatabase();
      const firstResults = db.prepare('SELECT * FROM results WHERE attempt_id=?').all(first.attemptId);
      const secondResults = db.prepare('SELECT * FROM results WHERE attempt_id=?').all(second.attemptId);
      db.close();
      expect(firstResults).toHaveLength(1);
      expect(secondResults).toHaveLength(1);
    });
  });

  test('attempt finalization remains one-result safe', () => {
    const fixture = insertFixture(`auto-once-${Date.now()}`, '2026-11-29T10:20:00.000Z', ['A']);
    const now = Date.parse('2026-11-29T10:32:00.000Z');
    finalizeAutomaticSubmission({ attemptId: fixture.attemptId, now });
    expect(() => finalizeAutomaticSubmission({ attemptId: fixture.attemptId, now }))
      .toThrow();
    const db = openDatabase();
    const results = db.prepare('SELECT * FROM results WHERE attempt_id=?').all(fixture.attemptId);
    db.close();
    expect(results).toHaveLength(1);
  });

  test('worker leaves state consistent when result creation fails', () => {
    const fixture = insertFixture(`auto-error-${Date.now()}`, '2026-11-29T10:20:00.000Z', ['A']);
    const db = openDatabase();
    db.exec(`
      CREATE TRIGGER IF NOT EXISTS fail_worker_result
      BEFORE INSERT ON results
      BEGIN
        SELECT RAISE(ABORT, 'forced worker result failure');
      END;
    `);
    db.close();

    const worker = startAttemptWorker({
      intervalMs: 1000,
      now: () => Date.parse('2026-11-29T10:32:00.000Z')
    });
    return worker.processExpiredAttempts().then(() => {
      worker.stop();
      const verifyDb = openDatabase();
      verifyDb.exec('DROP TRIGGER IF EXISTS fail_worker_result');
      const attempt = verifyDb.prepare('SELECT status FROM attempts WHERE id=?').get(fixture.attemptId);
      const results = verifyDb.prepare('SELECT * FROM results WHERE attempt_id=?').all(fixture.attemptId);
      verifyDb.close();
      expect(attempt.status).toBe('in_progress');
      expect(results).toHaveLength(0);
    });
  });

  test('database query failure does not escape the worker boundary', () => {
    const worker = startAttemptWorker({
      intervalMs: 1000,
      now: () => Date.parse('2026-11-29T10:32:00.000Z'),
      openDatabase: () => {
        throw new Error('simulated database connection failure');
      }
    });
    return expect(worker.processExpiredAttempts()).resolves.toBeUndefined().finally(() => {
      worker.stop();
    });
  });
});
