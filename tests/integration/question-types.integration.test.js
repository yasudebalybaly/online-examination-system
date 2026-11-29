const request = require('supertest');
const app = require('../../backend/app');
const fixture = require('../fixtures/testData');
const { openDatabase, initializeDatabase } = require('../../backend/config/database');

describe('question types, subjective grading and result release', () => {
  let teacherToken;
  let studentToken;
  let examId;
  let questionIds;
  let attemptId;

  beforeAll(async () => {
    initializeDatabase(openDatabase()).close();
    await request(app).post('/api/auth/register').send({
      ...fixture.teacher,
      email: 'question-types.teacher@example.com'
    });
    await request(app).post('/api/auth/register').send({
      ...fixture.student,
      email: 'question-types.student@example.com'
    });
    const teacher = await request(app).post('/api/auth/login').send({
      email: 'question-types.teacher@example.com',
      password: fixture.teacher.password
    });
    const student = await request(app).post('/api/auth/login').send({
      email: 'question-types.student@example.com',
      password: fixture.student.password
    });
    teacherToken = teacher.body.data.token;
    studentToken = student.body.data.token;

    const exam = await request(app).post('/api/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send(fixture.createExamPayload({ title: 'Mixed Question Types', passing_marks: 3 }));
    examId = exam.body.data.id;

    const questions = [
      { ...fixture.question, question_text: 'Select the correct answer.' },
      {
        question_type: 'true_false',
        question_text: 'SQLite supports transactions.',
        correct_answer: 'true',
        marks: 1
      },
      {
        question_type: 'fill_blank',
        question_text: 'The word is ____.',
        correct_answer: 'Answer',
        marks: 1
      },
      {
        question_type: 'subjective',
        question_text: 'Explain the testing process.',
        marks: 2
      }
    ];
    questionIds = [];
    for (const question of questions) {
      const created = await request(app).post(`/api/questions/exam/${examId}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send(question);
      expect(created.status).toBe(201);
      questionIds.push(created.body.data.id);
    }

    await request(app).patch(`/api/exams/${examId}/status`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ status: 'published' });
    const started = await request(app).post(`/api/attempts/${examId}/start`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ exam_key: exam.body.data.exam_key });
    attemptId = started.body.data.id;
    const studentExam = await request(app).get(`/api/exams/${examId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(studentExam.status).toBe(200);
    expect(studentExam.body.data.questions[0]).not.toHaveProperty('correct_answer');
  });

  test('grades objective types automatically and keeps student scores hidden by default', async () => {
    const answers = [
      { question_id: questionIds[0], selected_option: 'A' },
      { question_id: questionIds[1], selected_option: 'A' },
      { question_id: questionIds[2], answer_text: '  answer  ' },
      { question_id: questionIds[3], answer_text: 'A test answer.' }
    ];
    for (const answer of answers) {
      const saved = await request(app).put(`/api/attempts/${attemptId}/answers`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send(answer);
      expect(saved.status).toBe(200);
    }
    const restored = await request(app).get(`/api/attempts/${attemptId}/answers`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(restored.body.data).toContainEqual({
      question_id: questionIds[2],
      selected_option: null,
      answer_text: '  answer  '
    });

    const submitted = await request(app).post(`/api/attempts/${attemptId}/submit`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ answers });
    expect(submitted.status).toBe(200);
    expect(submitted.body.data.grading_status).toBe('pending');
    expect(submitted.body.data.obtained_marks).toBe(3);

    const result = await request(app).get(`/api/results/attempt/${attemptId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(result.status).toBe(200);
    expect(result.body.data.obtained_marks).toBeNull();
    expect(result.body.data.score_breakdown.mcq.released).toBe(false);
    expect(result.body.data.subjective_results).toEqual([]);
  });

  test('lets only the owning teacher grade subjective answers and release scores', async () => {
    const unauthorized = await request(app).put(`/api/results/attempt/${attemptId}/grade`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ grades: [{ question_id: questionIds[3], awarded_marks: 1.5 }] });
    expect(unauthorized.status).toBe(403);

    const summary = await request(app).get(`/api/results/exam/${examId}/summary`)
      .set('Authorization', `Bearer ${teacherToken}`);
    expect(summary.status).toBe(200);
    expect(summary.body.data.attempts[0].subjective_questions[0].answer_text).toBe('A test answer.');

    const graded = await request(app).put(`/api/results/attempt/${attemptId}/grade`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        grades: [{
          question_id: questionIds[3],
          awarded_marks: 1.5,
          teacher_feedback: 'Good explanation.'
        }]
      });
    expect(graded.status).toBe(200);
    expect(graded.body.data.grading_status).toBe('graded');

    const settings = await request(app).patch(`/api/exams/${examId}/result-visibility`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        show_mcq_scores: true,
        show_true_false_scores: true,
        show_fill_blank_scores: false,
        show_subjective_scores: true
      });
    expect(settings.status).toBe(200);

    const partiallyReleased = await request(app).get(`/api/results/attempt/${attemptId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(partiallyReleased.body.data.score_breakdown.mcq).toMatchObject({
      released: true,
      obtained_marks: 1,
      total_marks: 1
    });
    expect(partiallyReleased.body.data.score_breakdown.fill_blank.released).toBe(false);
    expect(partiallyReleased.body.data.obtained_marks).toBeNull();
    expect(partiallyReleased.body.data.subjective_results[0].teacher_feedback).toBe('Good explanation.');

    const fullyReleased = await request(app).patch(`/api/exams/${examId}/result-visibility`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        show_mcq_scores: true,
        show_true_false_scores: true,
        show_fill_blank_scores: true,
        show_subjective_scores: true
      });
    expect(fullyReleased.status).toBe(200);
    const finalResult = await request(app).get(`/api/results/attempt/${attemptId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(finalResult.body.data).toMatchObject({
      obtained_marks: 4.5,
      total_marks: 5,
      percentage: 90,
      passed: 1
    });
  });
});
