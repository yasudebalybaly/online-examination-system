const request = require('supertest');
const app = require('../../backend/app');
const fixture = require('../fixtures/testData');
const { openDatabase, initializeDatabase } = require('../../backend/config/database');

beforeAll(() => { initializeDatabase(openDatabase()).close(); });

describe('authentication API', () => {
  test('registers a student and returns a usable bearer token', async () => {
    const response = await request(app).post('/api/auth/register').send(fixture.student);
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.token).toBeTruthy();
    expect(response.body.data.user.role).toBe('student');
  });

  test('rejects login with incorrect credentials', async () => {
    const response = await request(app).post('/api/auth/login').send({
      email: fixture.student.email,
      password: 'incorrect'
    });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test('rejects an invalid bearer token', async () => {
    const response = await request(app).get('/api/exams')
      .set('Authorization', 'Bearer invalid-token');
    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: 'Invalid or expired token'
    });
  });
});
