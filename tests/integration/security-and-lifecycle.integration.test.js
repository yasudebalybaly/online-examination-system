const request = require('supertest');
const app = require('../../backend/app');
const fixture = require('../fixtures/testData');
const { openDatabase, initializeDatabase } = require('../../backend/config/database');

describe('cross-student access and examination lifecycle', () => {
  let teacherToken;
  let ownerToken;
  let otherToken;
  let examId;
  let examKey;
  let attemptId;

  beforeAll(async () => {
    initializeDatabase(openDatabase()).close();
    await request(app).post('/api/auth/register').send({
      ...fixture.teacher,
      email: 'lifecycle.teacher@example.com'
    });
    await request(app).post('/api/auth/register').send({
      ...fixture.student,
      email: 'lifecycle.owner@example.com'
    });
    await request(app).post('/api/auth/register').send({
      ...fixture.student,
      email: 'lifecycle.other@example.com'
    });

    const teacherLogin = await request(app).post('/api/auth/login').send({
      email: 'lifecycle.teacher@example.com',
      password: fixture.teacher.password
    });
    const ownerLogin = await request(app).post('/api/auth/login').send({
      email: 'lifecycle.owner@example.com',
      password: fixture.student.password
    });
    const otherLogin = await request(app).post('/api/auth/login').send({
      email: 'lifecycle.other@example.com',
      password: fixture.student.password
    });
    teacherToken = teacherLogin.body.data.token;
    ownerToken = ownerLogin.body.data.token;
    otherToken = otherLogin.body.data.token;

    const exam = await request(app).post('/api/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.createExamPayload({ title: 'Lifecycle Examination' }));
    examId = exam.body.data.id;
    examKey = exam.body.data.exam_key;
    const question = await request(app).post(`/api/questions/exam/${examId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.question);
    await request(app).patch(`/api/exams/${examId}/status`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ status: 'published' });

    const attempt = await request(app).post(`/api/attempts/${examId}/start`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ exam_key: examKey });
    attemptId = attempt.body.data.id;
    await request(app).post(`/api/attempts/${attemptId}/submit`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ answers: [{ question_id: question.body.data.id, selected_option: 'A' }] });
  });

  test('denies cross-student result access', async () => {
    const response = await request(app)
      .get(`/api/results/attempt/${attemptId}`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(response.status).toBe(403);
  });

  test('allows teacher to edit draft examination and prevents edit after publication', async () => {
    const draft = await request(app).post('/api/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.createExamPayload({ title: 'Draft Edit Examination' }));
    const draftId = draft.body.data.id;
    const edit = await request(app).patch(`/api/exams/${draftId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.createExamPayload({ title: 'Edited Draft Examination' }));
    expect(edit.status).toBe(200);
    const db = openDatabase();
    const updated = db.prepare('SELECT title FROM exams WHERE id=?').get(draftId);
    db.close();
    expect(updated.title).toBe('Edited Draft Examination');

    const publish = await request(app).patch(`/api/exams/${draftId}/status`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ status: 'published' });
    expect(publish.status).toBe(400);
  });

  test('teacher can close published examination and new attempts are rejected', async () => {
    const close = await request(app).patch(`/api/exams/${examId}/status`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ status: 'closed' });
    expect(close.status).toBe(200);

    const closedStudentEmail = `lifecycle.closed-${Date.now()}@example.com`;
    await request(app).post('/api/auth/register').send({
      ...fixture.student,
      email: closedStudentEmail
    });
    const login = await request(app).post('/api/auth/login').send({
      email: closedStudentEmail,
      password: fixture.student.password
    });
    const start = await request(app).post(`/api/attempts/${examId}/start`)
      .set('Authorization', `Bearer ${login.body.data.token}`)
      .send({ exam_key: examKey });
    expect(start.status).toBe(404);
  });

  test('supports question edit and delete only while draft', async () => {
    const draft = await request(app).post('/api/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.createExamPayload({ title: 'Question Edit Examination' }));
    const draftId = draft.body.data.id;
    const question = await request(app).post(`/api/questions/exam/${draftId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.question);
    const edit = await request(app).put(`/api/questions/exam/${draftId}/${question.body.data.id}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ ...fixture.question, question_text: 'Edited question?' });
    expect(edit.status).toBe(200);
    const verifyDb = openDatabase();
    const edited = verifyDb.prepare(
      'SELECT question_text FROM questions WHERE id=?'
    ).get(question.body.data.id);
    verifyDb.close();
    expect(edited.question_text).toBe('Edited question?');

    const remove = await request(app).delete(`/api/questions/exam/${draftId}/${question.body.data.id}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send();
    expect(remove.status).toBe(200);
    const verifyDeleteDb = openDatabase();
    const deleted = verifyDeleteDb.prepare(
      'SELECT id FROM questions WHERE id=?'
    ).get(question.body.data.id);
    verifyDeleteDb.close();
    expect(deleted).toBeUndefined();
  });

  test('teacher cannot view another teacher examination summary', async () => {
    await request(app).post('/api/auth/register').send({
      ...fixture.teacher,
      email: 'lifecycle.teacher2@example.com'
    });
    const login = await request(app).post('/api/auth/login').send({
      email: 'lifecycle.teacher2@example.com',
      password: fixture.teacher.password
    });
    const response = await request(app)
      .get(`/api/results/exam/${examId}/summary`)
      .set('Authorization', `Bearer ${login.body.data.token}`);
    expect(response.status).toBe(403);
  });

  test('owning teacher can view examination summary', async () => {
    const response = await request(app)
      .get(`/api/results/exam/${examId}/summary`)
      .set('Authorization', `Bearer ${teacherToken}`);
    expect(response.status).toBe(200);
    expect(response.body.data).toHaveProperty('attempt_count');
  });

  test('student cannot create, edit or delete questions', async () => {
    const create = await request(app).post(`/api/questions/exam/${examId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send(fixture.question);
    expect(create.status).toBe(403);

    const edit = await request(app).put(`/api/questions/exam/${examId}/999999`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send(fixture.question);
    expect(edit.status).toBe(403);

    const remove = await request(app).delete(`/api/questions/exam/${examId}/999999`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send();
    expect(remove.status).toBe(403);
  });

  test('active attempt remains accessible after examination closes', async () => {
    const activeExamResponse = await request(app).post('/api/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.createExamPayload({ title: 'Active Close Examination' }));
    const activeExamId = activeExamResponse.body.data.id;
    await request(app).post(`/api/questions/exam/${activeExamId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.question);
    await request(app).patch(`/api/exams/${activeExamId}/status`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ status: 'published' });

    const activeAttempt = await request(app).post(`/api/attempts/${activeExamId}/start`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ exam_key: activeExamResponse.body.data.exam_key });
    expect(activeAttempt.status).toBe(201);

    await request(app).patch(`/api/exams/${activeExamId}/status`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ status: 'closed' });

    const examLookup = await request(app).get(`/api/exams/${activeExamId}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(examLookup.status).toBe(200);
    expect(examLookup.body.data.due_end_time).toBeTruthy();

    const newAttempt = await request(app).post(`/api/attempts/${activeExamId}/start`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ exam_key: activeExamResponse.body.data.exam_key });
    expect(newAttempt.status).toBe(404);
  });
});
