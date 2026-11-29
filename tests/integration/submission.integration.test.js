const request = require('supertest');
const app = require('../../backend/app');
const fixture = require('../fixtures/testData');
const { openDatabase, initializeDatabase } = require('../../backend/config/database');
const {
  finalizeManualSubmission,
  finalizeAutomaticSubmission
} = require('../../backend/services/submissionService');

describe('atomic manual submission', () => {
  jest.setTimeout(15000);
  let teacherToken;
  let studentToken;
  let studentId;
  let examId;
  let examKey;
  let questionId;

  beforeAll(async () => {
    initializeDatabase(openDatabase()).close();

    await request(app).post('/api/auth/register').send({
      ...fixture.teacher,
      email: 'atomic.teacher@example.com'
    });
    await request(app).post('/api/auth/register').send({
      ...fixture.student,
      email: 'atomic.student@example.com'
    });

    const teacherLogin = await request(app).post('/api/auth/login').send({
      email: 'atomic.teacher@example.com',
      password: fixture.teacher.password
    });
    const studentLogin = await request(app).post('/api/auth/login').send({
      email: 'atomic.student@example.com',
      password: fixture.student.password
    });
    teacherToken = teacherLogin.body.data.token;
    studentToken = studentLogin.body.data.token;
    studentId = studentLogin.body.data.user.id;

    const examResponse = await request(app).post('/api/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.createExamPayload({ title: 'Atomic Submission Examination' }));
    examId = examResponse.body.data.id;
    examKey = examResponse.body.data.exam_key;

    const questionResponse = await request(app).post(`/api/questions/exam/${examId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.question);
    questionId = questionResponse.body.data.id;

    await request(app).patch(`/api/exams/${examId}/status`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ status: 'published' });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  async function registerAndStart(email) {
    await request(app).post('/api/auth/register').send({
      ...fixture.student,
      email
    });
    const login = await request(app).post('/api/auth/login').send({
      email,
      password: fixture.student.password
    });
    const start = await request(app).post(`/api/attempts/${examId}/start`)
      .set('Authorization', `Bearer ${login.body.data.token}`)
      .send({ exam_key: examKey });
    return {
      token: login.body.data.token,
      userId: login.body.data.user.id,
      attempt: start.body.data
    };
  }

  test('successfully submits one answer atomically', async () => {
    const started = await registerAndStart('atomic.success@example.com');
    const response = await request(app)
      .post(`/api/attempts/${started.attempt.id}/submit`)
      .set('Authorization', `Bearer ${started.token}`)
      .send({ answers: [{ question_id: questionId, selected_option: 'A' }] });

    expect(response.status).toBe(200);
    expect(response.body.data.passed).toBe(1);
    expect(response.body.data.obtained_marks).toBe(1);

    const db = openDatabase();
    const attempt = db.prepare('SELECT status FROM attempts WHERE id = ?').get(started.attempt.id);
    const answers = db.prepare('SELECT * FROM answers WHERE attempt_id = ?').all(started.attempt.id);
    const results = db.prepare('SELECT * FROM results WHERE attempt_id = ?').all(started.attempt.id);
    db.close();
    expect(attempt.status).toBe('submitted');
    expect(answers).toHaveLength(1);
    expect(results).toHaveLength(1);
  });

  test('rolls back answers and attempt status when result creation fails', async () => {
    const started = await registerAndStart('atomic.rollback@example.com');
    const db = openDatabase();
    db.exec(`
      CREATE TRIGGER IF NOT EXISTS fail_atomic_result
      BEFORE INSERT ON results
      BEGIN
        SELECT RAISE(ABORT, 'forced result failure');
      END;
    `);
    db.close();

    expect(() => finalizeManualSubmission({
      attemptId: started.attempt.id,
      studentId: started.userId,
      answers: [{ question_id: questionId, selected_option: 'A' }],
      now: Date.now()
    })).toThrow();

    const verifyDb = openDatabase();
    verifyDb.exec('DROP TRIGGER IF EXISTS fail_atomic_result');
    const attempt = verifyDb.prepare('SELECT status FROM attempts WHERE id = ?').get(started.attempt.id);
    const answers = verifyDb.prepare('SELECT * FROM answers WHERE attempt_id = ?').all(started.attempt.id);
    const results = verifyDb.prepare('SELECT * FROM results WHERE attempt_id = ?').all(started.attempt.id);
    verifyDb.close();
    expect(attempt.status).toBe('in_progress');
    expect(answers).toHaveLength(0);
    expect(results).toHaveLength(0);
  });

  test('rejects duplicate submission', async () => {
    const started = await registerAndStart('atomic.duplicate@example.com');
    const first = await request(app)
      .post(`/api/attempts/${started.attempt.id}/submit`)
      .set('Authorization', `Bearer ${started.token}`)
      .send({ answers: [{ question_id: questionId, selected_option: 'A' }] });
    expect(first.status).toBe(200);

    const second = await request(app)
      .post(`/api/attempts/${started.attempt.id}/submit`)
      .set('Authorization', `Bearer ${started.token}`)
      .send({ answers: [{ question_id: questionId, selected_option: 'A' }] });
    expect(second.status).toBe(409);
  });

  test('rejects submission by a student who does not own the attempt', async () => {
    const owner = await registerAndStart('atomic.owner@example.com');
    const other = await registerAndStart('atomic.other@example.com');
    const response = await request(app)
      .post(`/api/attempts/${owner.attempt.id}/submit`)
      .set('Authorization', `Bearer ${other.token}`)
      .send({ answers: [{ question_id: questionId, selected_option: 'A' }] });
    expect(response.status).toBe(403);
  });

  test('rejects question IDs that do not belong to the attempt examination', async () => {
    const started = await registerAndStart('atomic.invalid-question@example.com');
    const response = await request(app)
      .post(`/api/attempts/${started.attempt.id}/submit`)
      .set('Authorization', `Bearer ${started.token}`)
      .send({ answers: [{ question_id: 999999, selected_option: 'A' }] });
    expect(response.status).toBe(400);
  });

  test('preserves the 10-second deadline boundary', async () => {
    const started = await registerAndStart('atomic.deadline@example.com');
    const due = Date.parse(started.attempt.due_end_time);
    jest.spyOn(Date, 'now').mockReturnValue(due + 10000);
    const boundary = await request(app)
      .post(`/api/attempts/${started.attempt.id}/submit`)
      .set('Authorization', `Bearer ${started.token}`)
      .send({ answers: [{ question_id: questionId, selected_option: 'A' }] });
    expect(boundary.status).toBe(200);

    const lateStarted = await registerAndStart('atomic.deadline-late@example.com');
    jest.spyOn(Date, 'now').mockReturnValue(Date.parse(lateStarted.attempt.due_end_time) + 10001);
    const late = await request(app)
      .post(`/api/attempts/${lateStarted.attempt.id}/submit`)
      .set('Authorization', `Bearer ${lateStarted.token}`)
      .send({ answers: [{ question_id: questionId, selected_option: 'A' }] });
    expect(late.status).toBe(409);
  });

  test('concurrent manual submissions create exactly one result', async () => {
    const started = await registerAndStart('atomic.concurrent@example.com');
    const first = request(app)
      .post(`/api/attempts/${started.attempt.id}/submit`)
      .set('Authorization', `Bearer ${started.token}`)
      .send({ answers: [{ question_id: questionId, selected_option: 'A' }] });
    const second = request(app)
      .post(`/api/attempts/${started.attempt.id}/submit`)
      .set('Authorization', `Bearer ${started.token}`)
      .send({ answers: [{ question_id: questionId, selected_option: 'A' }] });
    const responses = await Promise.all([first, second]);
    expect(responses.map(response => response.status).sort()).toEqual([200, 409]);

    const db = openDatabase();
    const results = db.prepare(
      'SELECT * FROM results WHERE attempt_id=?'
    ).all(started.attempt.id);
    db.close();
    expect(results).toHaveLength(1);
  });

  test('manual and automatic finalization cannot create duplicate results', async () => {
    const started = await registerAndStart('atomic.manual-auto-race@example.com');
    const due = Date.parse(started.attempt.due_end_time);
    const manual = request(app)
      .post(`/api/attempts/${started.attempt.id}/submit`)
      .set('Authorization', `Bearer ${started.token}`)
      .send({ answers: [{ question_id: questionId, selected_option: 'A' }] });
    const automatic = Promise.resolve().then(() =>
      finalizeAutomaticSubmission({
        attemptId: started.attempt.id,
        now: due + 10001
      })
    ).catch(error => error);
    await Promise.all([manual, automatic]);

    const db = openDatabase();
    const results = db.prepare(
      'SELECT * FROM results WHERE attempt_id=?'
    ).all(started.attempt.id);
    db.close();
    expect(results).toHaveLength(1);
  });
});
