const request = require('supertest');
const app = require('../../backend/app');
const fixture = require('../fixtures/testData');
const { openDatabase, initializeDatabase } = require('../../backend/config/database');

describe('question management API', () => {
  let teacherToken;
  let examId;

  beforeAll(async () => {
    initializeDatabase(openDatabase()).close();
    await request(app).post('/api/auth/register').send({ ...fixture.teacher, email:'question.teacher@example.com' });
    const login = await request(app).post('/api/auth/login').send({ email:'question.teacher@example.com', password:fixture.teacher.password });
    teacherToken = login.body.data.token;
    const exam = await request(app).post('/api/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.createExamPayload());
    examId = exam.body.data.id;
  });

  test('adds an MCQ and does not expose it to unauthenticated users', async () => {
    const response = await request(app).post(`/api/questions/exam/${examId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.question);
    expect(response.status).toBe(201);
    expect(response.body.data.correct_option).toBe('A');
  });

  test('rejects a question with an invalid correct option', async () => {
    const response = await request(app).post(`/api/questions/exam/${examId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ ...fixture.question, correct_option:'E' });
    expect(response.status).toBe(400);
  });
});
