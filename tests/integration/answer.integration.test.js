const request = require('supertest');
const app = require('../../backend/app');
const fixture = require('../fixtures/testData');
const { openDatabase, initializeDatabase } = require('../../backend/config/database');

describe('persisted attempt answers', () => {
  let teacherToken;
  let studentToken;
  let otherToken;
  let examId;
  let otherExamId;
  let questionId;
  let attemptId;

  beforeAll(async () => {
    initializeDatabase(openDatabase()).close();
    await request(app).post('/api/auth/register').send({
      ...fixture.teacher,
      email: 'answer.teacher@example.com'
    });
    await request(app).post('/api/auth/register').send({
      ...fixture.student,
      email: 'answer.owner@example.com'
    });
    await request(app).post('/api/auth/register').send({
      ...fixture.student,
      email: 'answer.other@example.com'
    });

    const teacherLogin = await request(app).post('/api/auth/login').send({
      email: 'answer.teacher@example.com',
      password: fixture.teacher.password
    });
    const ownerLogin = await request(app).post('/api/auth/login').send({
      email: 'answer.owner@example.com',
      password: fixture.student.password
    });
    const otherLogin = await request(app).post('/api/auth/login').send({
      email: 'answer.other@example.com',
      password: fixture.student.password
    });
    teacherToken = teacherLogin.body.data.token;
    studentToken = ownerLogin.body.data.token;
    otherToken = otherLogin.body.data.token;

    const exam = await request(app).post('/api/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.createExamPayload({ title: 'Answer Persistence Examination' }));
    examId = exam.body.data.id;
    const question = await request(app).post(`/api/questions/exam/${examId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.question);
    questionId = question.body.data.id;
    await request(app).patch(`/api/exams/${examId}/status`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ status: 'published' });

    const otherExam = await request(app).post('/api/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.createExamPayload({ title: 'Other Question Examination' }));
    otherExamId = otherExam.body.data.id;

    const start = await request(app).post(`/api/attempts/${examId}/start`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ exam_key: exam.body.data.exam_key });
    attemptId = start.body.data.id;
  });

  test('saves and updates an answer', async () => {
    const save = await request(app)
      .put(`/api/attempts/${attemptId}/answers`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ question_id: questionId, selected_option: 'B' });
    expect(save.status).toBe(200);

    const update = await request(app)
      .put(`/api/attempts/${attemptId}/answers`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ question_id: questionId, selected_option: 'A' });
    expect(update.status).toBe(200);

    const db = openDatabase();
    const answers = db.prepare(
      'SELECT * FROM answers WHERE attempt_id=? AND question_id=?'
    ).all(attemptId, questionId);
    db.close();
    expect(answers).toHaveLength(1);
    expect(answers[0].selected_option).toBe('A');
  });

  test('restores saved answers through the API', async () => {
    const response = await request(app)
      .get(`/api/attempts/${attemptId}/answers`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(response.status).toBe(200);
    expect(response.body.data).toContainEqual({
      question_id: questionId,
      selected_option: 'A'
    });
  });

  test('rejects another student ownership', async () => {
    const response = await request(app)
      .put(`/api/attempts/${attemptId}/answers`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ question_id: questionId, selected_option: 'A' });
    expect(response.status).toBe(403);
  });

  test('rejects invalid selected options', async () => {
    const response = await request(app)
      .put(`/api/attempts/${attemptId}/answers`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ question_id: questionId, selected_option: 'Z' });
    expect(response.status).toBe(400);
  });

  test('rejects a question from another examination', async () => {
    const db = openDatabase();
    const foreignQuestion = db.prepare(
      `INSERT INTO questions
       (exam_id,question_text,option_a,option_b,option_c,option_d,correct_option,marks)
       VALUES (?, 'Foreign?', 'A', 'B', 'C', 'D', 'A', 1)`
    ).run(otherExamId).lastInsertRowid;
    db.close();

    const response = await request(app)
      .put(`/api/attempts/${attemptId}/answers`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ question_id: foreignQuestion, selected_option: 'A' });
    expect(response.status).toBe(400);
  });
});
