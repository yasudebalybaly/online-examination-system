const request = require('supertest');
const app = require('../../backend/app');
const fixture = require('../fixtures/testData');
const { openDatabase, initializeDatabase } = require('../../backend/config/database');

let teacherToken;

beforeAll(async () => {
  initializeDatabase(openDatabase()).close();
  await request(app).post('/api/auth/register').send(fixture.teacher);
  const login = await request(app).post('/api/auth/login').send({
    email: fixture.teacher.email,
    password: fixture.teacher.password
  });
  teacherToken = login.body.data.token;
});

test('creates an examination for an authenticated teacher', async () => {
  const response = await request(app).post('/api/exams')
    .set('Authorization', `Bearer ${teacherToken}`)
    .send(fixture.exam);
  expect(response.status).toBe(201);
  expect(response.body.data.title).toBe(fixture.exam.title);
});

test('rejects examination creation for a student', async () => {
  await request(app).post('/api/auth/register').send({ ...fixture.student, email:'student2@example.com' });
  const login = await request(app).post('/api/auth/login').send({ email:'student2@example.com', password:fixture.student.password });
  const response = await request(app).post('/api/exams')
    .set('Authorization', `Bearer ${login.body.data.token}`)
    .send(fixture.exam);
  expect(response.status).toBe(403);
});
