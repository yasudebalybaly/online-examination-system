const request = require('supertest');
const app = require('../../backend/app');
const fixture = require('../fixtures/testData');
const { openDatabase, initializeDatabase } = require('../../backend/config/database');

describe('complete MCQ examination workflow', () => {
  test('teacher creates, adds, publishes and student attempts and receives a result', async () => {
    initializeDatabase(openDatabase()).close();
    await request(app).post('/api/auth/register').send({ ...fixture.teacher, email:'workflow.teacher@example.com' });
    await request(app).post('/api/auth/register').send({ ...fixture.student, email:'workflow.student@example.com' });
    const teacherLogin = await request(app).post('/api/auth/login').send({ email:'workflow.teacher@example.com', password:fixture.teacher.password });
    const studentLogin = await request(app).post('/api/auth/login').send({ email:'workflow.student@example.com', password:fixture.student.password });
    const teacherToken = teacherLogin.body.data.token;
    const studentToken = studentLogin.body.data.token;

    const examResponse = await request(app).post('/api/exams')
      .set('Authorization', `Bearer ${teacherToken}`).send(fixture.createExamPayload());
    expect(examResponse.status).toBe(201);
    const examId = examResponse.body.data.id;

    const questionResponse = await request(app).post(`/api/questions/exam/${examId}`)
      .set('Authorization', `Bearer ${teacherToken}`).send(fixture.question);
    expect(questionResponse.status).toBe(201);
    expect(await request(app).get(`/api/exams/${examId}`)
      .set('Authorization', `Bearer ${studentToken}`).then(response => response.status)).toBe(404);

    await request(app).patch(`/api/exams/${examId}/status`)
      .set('Authorization', `Bearer ${teacherToken}`).send({ status:'published' });
    const attemptResponse = await request(app).post(`/api/attempts/${examId}/start`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ exam_key: examResponse.body.data.exam_key });
    expect(attemptResponse.status).toBe(201);
    const attemptId = attemptResponse.body.data.id;
    const studentExam = await request(app).get(`/api/exams/${examId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(studentExam.status).toBe(200);
    expect(studentExam.body.data.questions[0]).not.toHaveProperty('correct_option');
    const submitResponse = await request(app).post(`/api/attempts/${attemptId}/submit`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ answers:[{question_id:studentExam.body.data.questions[0].id, selected_option:'A'}] });
    expect(submitResponse.status).toBe(200);
    expect(submitResponse.body.data.passed).toBe(1);

    const duplicate = await request(app).post(`/api/attempts/${examId}/start`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ exam_key: examResponse.body.data.exam_key });
    expect(duplicate.status).toBe(409);
  });
});
