const request = require('supertest');
const app = require('../../backend/app');
const fixture = require('../fixtures/testData');
const { openDatabase, initializeDatabase } = require('../../backend/config/database');

describe('course details and exam-key access', () => {
  let teacherToken;
  let otherTeacherToken;
  let studentToken;
  let exam;

  beforeAll(async () => {
    initializeDatabase(openDatabase()).close();
    await request(app).post('/api/auth/register').send({
      ...fixture.teacher,
      email: 'exam-key.teacher@example.com'
    });
    await request(app).post('/api/auth/register').send({
      ...fixture.student,
      email: 'exam-key.student@example.com'
    });
    await request(app).post('/api/auth/register').send({
      ...fixture.teacher,
      email: 'exam-key.other-teacher@example.com'
    });
    const teacherLogin = await request(app).post('/api/auth/login').send({
      email: 'exam-key.teacher@example.com',
      password: fixture.teacher.password
    });
    const studentLogin = await request(app).post('/api/auth/login').send({
      email: 'exam-key.student@example.com',
      password: fixture.student.password
    });
    const otherTeacherLogin = await request(app).post('/api/auth/login').send({
      email: 'exam-key.other-teacher@example.com',
      password: fixture.teacher.password
    });
    teacherToken = teacherLogin.body.data.token;
    studentToken = studentLogin.body.data.token;
    otherTeacherToken = otherTeacherLogin.body.data.token;

    const created = await request(app).post('/api/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.createExamPayload({
        title: 'Key Protected Exam',
        course_name: 'Software Quality Engineering',
        exam_key: 'SQE-2026-TERM'
      }));
    expect(created.status).toBe(201);
    exam = created.body.data;
    expect(exam).toMatchObject({
      course_name: 'Software Quality Engineering',
      exam_key: 'SQE-2026-TERM',
      teacher_name: 'Test Teacher'
    });
    await request(app).post(`/api/questions/exam/${exam.id}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.question);
    await request(app).patch(`/api/exams/${exam.id}/status`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ status: 'published' });
  });

  test('requires course and a valid teacher-entered exam key', async () => {
    const missingIdentity = await request(app).post('/api/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ ...fixture.createExamPayload(), course_name: '', exam_key: '' });
    expect(missingIdentity.status).toBe(400);

    const missingKey = await request(app).post('/api/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.createExamPayload({ exam_key: '' }));
    expect(missingKey.status).toBe(400);

    const invalidKey = await request(app).post('/api/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.createExamPayload({ exam_key: 'too short' }));
    expect(invalidKey.status).toBe(400);
  });

  test('exam keys are unique regardless of letter case', async () => {
    const duplicate = await request(app).post('/api/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.createExamPayload({ exam_key: 'sqe-2026-term' }));
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.message).toBe('Exam key is already in use');
  });

  test('requires the matching key to start and does not expose it to students', async () => {
    const published = await request(app).get('/api/exams')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(published.status).toBe(200);
    expect(published.body.data).toContainEqual(expect.objectContaining({
      id: exam.id,
      course_name: 'Software Quality Engineering',
      teacher_name: 'Test Teacher'
    }));
    expect(published.body.data.find(item => item.id === exam.id)).not.toHaveProperty('exam_key');

    const missingKey = await request(app).post(`/api/attempts/${exam.id}/start`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send();
    expect(missingKey.status).toBe(403);

    const incorrectKey = await request(app).post(`/api/attempts/${exam.id}/start`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ exam_key: 'OTHER-KEY' });
    expect(incorrectKey.status).toBe(403);

    const withoutAttempt = await request(app).get(`/api/exams/${exam.id}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(withoutAttempt.status).toBe(403);

    const db = openDatabase();
    expect(db.prepare('SELECT id FROM attempts WHERE exam_id = ?').get(exam.id)).toBeUndefined();
    db.close();

    const started = await request(app).post(`/api/attempts/${exam.id}/start`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ exam_key: 'sqe-2026-term' });
    expect(started.status).toBe(201);

    const details = await request(app).get(`/api/exams/${exam.id}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(details.body.data).toMatchObject({
      course_name: 'Software Quality Engineering',
      teacher_name: 'Test Teacher'
    });
    expect(details.body.data).not.toHaveProperty('exam_key');
  });

  test('allows the owning teacher to change course and key on an existing exam', async () => {
    const updated = await request(app).patch(`/api/exams/${exam.id}/access`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ course_name: 'Updated SQE Course', exam_key: 'SQE-2026-UPDATED' });
    expect(updated.status).toBe(200);
    expect(updated.body.data).toMatchObject({
      course_name: 'Updated SQE Course',
      exam_key: 'SQE-2026-UPDATED'
    });
    const forbiddenUpdate = await request(app).patch(`/api/exams/${exam.id}/access`)
      .set('Authorization', `Bearer ${otherTeacherToken}`)
      .send({ course_name: 'Wrong owner', exam_key: 'OTHER-KEY-2026' });
    expect(forbiddenUpdate.status).toBe(403);
    const activeExam = await request(app).get(`/api/exams/${exam.id}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(activeExam.status).toBe(200);
    expect(activeExam.body.data.due_end_time).toBeTruthy();
  });
});
