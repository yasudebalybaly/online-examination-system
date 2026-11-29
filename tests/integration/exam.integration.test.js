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
    .send(fixture.createExamPayload());
  expect(response.status).toBe(201);
  expect(response.body.data.title).toBe(fixture.exam.title);
});

test('rejects examination creation for a student', async () => {
  await request(app).post('/api/auth/register').send({ ...fixture.student, email:'student2@example.com' });
  const login = await request(app).post('/api/auth/login').send({ email:'student2@example.com', password:fixture.student.password });
  const response = await request(app).post('/api/exams')
    .set('Authorization', `Bearer ${login.body.data.token}`)
    .send(fixture.createExamPayload());
  expect(response.status).toBe(403);
});

test('allows the owning teacher to delete an exam with no attempts and cascades its questions', async () => {
  const exam = await request(app).post('/api/exams')
    .set('Authorization', `Bearer ${teacherToken}`)
    .send(fixture.createExamPayload({ title: 'Exam Deletion Test' }));
  const examId = exam.body.data.id;
  const question = await request(app).post(`/api/questions/exam/${examId}`)
    .set('Authorization', `Bearer ${teacherToken}`)
    .send(fixture.question);

  const response = await request(app).delete(`/api/exams/${examId}`)
    .set('Authorization', `Bearer ${teacherToken}`);

  expect(response.status).toBe(200);
  expect(response.body.data.deleted).toBe(true);
  const db = openDatabase();
  expect(db.prepare('SELECT id FROM exams WHERE id = ?').get(examId)).toBeUndefined();
  expect(db.prepare('SELECT id FROM questions WHERE id = ?').get(question.body.data.id)).toBeUndefined();
  db.close();
});

test('prevents a different teacher from deleting an exam', async () => {
  const otherTeacher = {
    ...fixture.teacher,
    email: `other-teacher-${Date.now()}@example.com`
  };
  await request(app).post('/api/auth/register').send(otherTeacher);
  const login = await request(app).post('/api/auth/login').send({
    email: otherTeacher.email,
    password: otherTeacher.password
  });
  const exam = await request(app).post('/api/exams')
    .set('Authorization', `Bearer ${teacherToken}`)
    .send(fixture.createExamPayload({ title: 'Teacher Ownership Deletion Test' }));

  const response = await request(app).delete(`/api/exams/${exam.body.data.id}`)
    .set('Authorization', `Bearer ${login.body.data.token}`);

  expect(response.status).toBe(403);
  const db = openDatabase();
  expect(db.prepare('SELECT id FROM exams WHERE id = ?').get(exam.body.data.id)).toBeDefined();
  db.close();
});

test('prevents students from deleting examinations', async () => {
  const student = {
    ...fixture.student,
    email: `exam-delete-student-${Date.now()}@example.com`
  };
  await request(app).post('/api/auth/register').send(student);
  const login = await request(app).post('/api/auth/login').send({
    email: student.email,
    password: student.password
  });
  const exam = await request(app).post('/api/exams')
    .set('Authorization', `Bearer ${teacherToken}`)
    .send(fixture.createExamPayload({ title: 'Student Deletion Authorization Test' }));

  const response = await request(app).delete(`/api/exams/${exam.body.data.id}`)
    .set('Authorization', `Bearer ${login.body.data.token}`);

  expect(response.status).toBe(403);
});

test('allows deleting an exam with student attempts and cascades their records', async () => {
  const exam = await request(app).post('/api/exams')
    .set('Authorization', `Bearer ${teacherToken}`)
    .send(fixture.createExamPayload({ title: 'Exam With Attempt Deletion Test' }));
  const examId = exam.body.data.id;
  const question = await request(app).post(`/api/questions/exam/${examId}`)
    .set('Authorization', `Bearer ${teacherToken}`)
    .send(fixture.question);
  await request(app).patch(`/api/exams/${examId}/status`)
    .set('Authorization', `Bearer ${teacherToken}`)
    .send({ status: 'published' });

  const student = {
    ...fixture.student,
    email: `attempt-owner-${Date.now()}@example.com`
  };
  await request(app).post('/api/auth/register').send(student);
  const login = await request(app).post('/api/auth/login').send({
    email: student.email,
    password: student.password
  });
  const started = await request(app).post(`/api/attempts/${examId}/start`)
    .set('Authorization', `Bearer ${login.body.data.token}`)
    .send({ exam_key: exam.body.data.exam_key });
  expect(started.status).toBe(201);
  const attemptId = started.body.data.id;
  const saved = await request(app).put(`/api/attempts/${attemptId}/answers`)
    .set('Authorization', `Bearer ${login.body.data.token}`)
    .send({ question_id: question.body.data.id, selected_option: 'A' });
  expect(saved.status).toBe(200);
  const submitted = await request(app).post(`/api/attempts/${attemptId}/submit`)
    .set('Authorization', `Bearer ${login.body.data.token}`)
    .send({ answers: [{ question_id: question.body.data.id, selected_option: 'A' }] });
  expect(submitted.status).toBe(200);

  const response = await request(app).delete(`/api/exams/${examId}`)
    .set('Authorization', `Bearer ${teacherToken}`);

  expect(response.status).toBe(200);
  expect(response.body.data.deleted).toBe(true);
  const db = openDatabase();
  expect(db.prepare('SELECT id FROM exams WHERE id = ?').get(examId)).toBeUndefined();
  expect(db.prepare('SELECT id FROM questions WHERE id = ?').get(question.body.data.id)).toBeUndefined();
  expect(db.prepare('SELECT id FROM attempts WHERE id = ?').get(attemptId)).toBeUndefined();
  expect(db.prepare('SELECT id FROM answers WHERE attempt_id = ?').get(attemptId)).toBeUndefined();
  expect(db.prepare('SELECT id FROM results WHERE attempt_id = ?').get(attemptId)).toBeUndefined();
  db.close();
});
