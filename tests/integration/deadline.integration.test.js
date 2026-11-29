const request = require('supertest');
const app = require('../../backend/app');
const fixture = require('../fixtures/testData');
const { openDatabase, initializeDatabase } = require('../../backend/config/database');

describe('examination deadline API', () => {
  let teacherToken;
  let studentToken;
  let examId;
  let examKey;

  beforeAll(async () => {
    initializeDatabase(openDatabase()).close();
    await request(app).post('/api/auth/register').send({
      ...fixture.teacher,
      email: 'deadline.teacher@example.com'
    });
    await request(app).post('/api/auth/register').send({
      ...fixture.student,
      email: 'deadline.student@example.com'
    });
    const teacherLogin = await request(app).post('/api/auth/login').send({
      email: 'deadline.teacher@example.com',
      password: fixture.teacher.password
    });
    const studentLogin = await request(app).post('/api/auth/login').send({
      email: 'deadline.student@example.com',
      password: fixture.student.password
    });
    teacherToken = teacherLogin.body.data.token;
    studentToken = studentLogin.body.data.token;

    const examResponse = await request(app).post('/api/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.createExamPayload({ title: 'Deadline Examination', duration_minutes: 30 }));
    examId = examResponse.body.data.id;
    examKey = examResponse.body.data.exam_key;
    await request(app).post(`/api/questions/exam/${examId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.question);
    await request(app).patch(`/api/exams/${examId}/status`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ status: 'published' });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('stores the calculated deadline and does not extend it on refresh', async () => {
    const now = Date.parse('2026-11-29T10:00:00.000Z');
    jest.spyOn(Date, 'now').mockReturnValue(now);

    const first = await request(app).post(`/api/attempts/${examId}/start`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ exam_key: examKey });
    expect(first.status).toBe(201);
    expect(first.body.data.started_at).toBe(new Date(now).toISOString());
    expect(first.body.data.due_end_time).toBe('2026-11-29T10:30:00.000Z');

    jest.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-11-29T10:05:00.000Z'));
    const refreshAttempt = await request(app).post(`/api/attempts/${examId}/start`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ exam_key: examKey });
    expect(refreshAttempt.status).toBe(409);

    const db = openDatabase();
    const stored = db.prepare(
      'SELECT started_at, due_end_time FROM attempts WHERE id = ?'
    ).get(first.body.data.id);
    db.close();
    expect(stored.started_at).toBe(new Date(now).toISOString());
    expect(stored.due_end_time).toBe('2026-11-29T10:30:00.000Z');
  });

  test('allows submission before the deadline', async () => {
    const studentEmail = 'deadline.before@example.com';
    await request(app).post('/api/auth/register').send({
      ...fixture.student,
      email: studentEmail
    });
    const login = await request(app).post('/api/auth/login').send({
      email: studentEmail,
      password: fixture.student.password
    });
    const token = login.body.data.token;
    const startTime = Date.parse('2026-11-29T11:00:00.000Z');
    jest.spyOn(Date, 'now').mockReturnValue(startTime);
    const start = await request(app).post(`/api/attempts/${examId}/start`)
      .set('Authorization', `Bearer ${token}`)
      .send({ exam_key: examKey });
    const exam = await request(app).get(`/api/exams/${examId}`)
      .set('Authorization', `Bearer ${token}`);
    jest.spyOn(Date, 'now').mockReturnValue(startTime + 29 * 60 * 1000);
    const submission = await request(app).post(`/api/attempts/${start.body.data.id}/submit`)
      .set('Authorization', `Bearer ${token}`)
      .send({ answers: [{ question_id: exam.body.data.questions[0].id, selected_option: 'A' }] });
    expect(submission.status).toBe(200);
  });

  test('rejects submission after the 10-second tolerance', async () => {
    const studentEmail = 'deadline.late@example.com';
    await request(app).post('/api/auth/register').send({
      ...fixture.student,
      email: studentEmail
    });
    const login = await request(app).post('/api/auth/login').send({
      email: studentEmail,
      password: fixture.student.password
    });
    const token = login.body.data.token;
    const startTime = Date.parse('2026-11-29T12:00:00.000Z');
    jest.spyOn(Date, 'now').mockReturnValue(startTime);
    const start = await request(app).post(`/api/attempts/${examId}/start`)
      .set('Authorization', `Bearer ${token}`)
      .send({ exam_key: examKey });
    const exam = await request(app).get(`/api/exams/${examId}`)
      .set('Authorization', `Bearer ${token}`);
    jest.spyOn(Date, 'now').mockReturnValue(startTime + 30 * 60 * 1000 + 10001);
    const submission = await request(app).post(`/api/attempts/${start.body.data.id}/submit`)
      .set('Authorization', `Bearer ${token}`)
      .send({ answers: [{ question_id: exam.body.data.questions[0].id, selected_option: 'A' }] });
    expect(submission.status).toBe(409);
    expect(submission.body.message).toBe('Submission deadline has passed');
  });

  test('rejects starting an examination outside its availability window', async () => {
    const studentEmail = 'deadline.availability@example.com';
    await request(app).post('/api/auth/register').send({
      ...fixture.student,
      email: studentEmail
    });
    const login = await request(app).post('/api/auth/login').send({
      email: studentEmail,
      password: fixture.student.password
    });
    const token = login.body.data.token;

    const examResponse = await request(app).post('/api/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.createExamPayload({
        title: 'Future Deadline Examination',
        duration_minutes: 30,
        start_time: '2026-12-01T10:00:00.000Z',
        end_time: '2026-12-01T12:00:00.000Z'
      }));
    const futureExamId = examResponse.body.data.id;
    await request(app).post(`/api/questions/exam/${futureExamId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.question);
    await request(app).patch(`/api/exams/${futureExamId}/status`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ status: 'published' });

    jest.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-11-29T10:00:00.000Z'));
    const start = await request(app).post(`/api/attempts/${futureExamId}/start`)
      .set('Authorization', `Bearer ${token}`)
      .send({ exam_key: examResponse.body.data.exam_key });
    expect(start.status).toBe(409);
  });
});
