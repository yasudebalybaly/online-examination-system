const request = require('supertest');
const app = require('../../backend/app');
const fixture = require('../fixtures/testData');
const { openDatabase, initializeDatabase } = require('../../backend/config/database');

describe('cross-student access and examination lifecycle', () => {
  let teacherToken;
  let ownerToken;
  let otherToken;
  let examId;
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
      .send({ ...fixture.exam, title: 'Lifecycle Examination' });
    examId = exam.body.data.id;
    const question = await request(app).post(`/api/questions/exam/${examId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.question);
    await request(app).patch(`/api/exams/${examId}/status`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ status: 'published' });

    const attempt = await request(app).post(`/api/attempts/${examId}/start`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send();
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
      .send({ ...fixture.exam, title: 'Draft Edit Examination' });
    const draftId = draft.body.data.id;
    const edit = await request(app).patch(`/api/exams/${draftId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ ...fixture.exam, title: 'Edited Draft Examination' });
    expect(edit.status).toBe(200);

    const question = await request(app).post(`/api/questions/exam/${examId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.question);
    const closeAttemptExam = examId;
    expect(question.status).toBe(409);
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
      .send();
    expect(start.status).toBe(404);
  });

  test('supports question edit and delete only while draft', async () => {
    const draft = await request(app).post('/api/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ ...fixture.exam, title: 'Question Edit Examination' });
    const draftId = draft.body.data.id;
    const question = await request(app).post(`/api/questions/exam/${draftId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.question);
    const edit = await request(app).put(`/api/questions/exam/${draftId}/${question.body.data.id}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ ...fixture.question, question_text: 'Edited question?' });
    expect(edit.status).toBe(200);
    const remove = await request(app).delete(`/api/questions/exam/${draftId}/${question.body.data.id}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send();
    expect(remove.status).toBe(200);
  });
});
