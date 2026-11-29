const request = require('supertest');
const app = require('../../backend/app');
const fixture = require('../fixtures/testData');
const { openDatabase, initializeDatabase } = require('../../backend/config/database');

describe('result API', () => {
  beforeAll(() => { initializeDatabase(openDatabase()).close(); });

  test('rejects result access without authentication', async () => {
    const response = await request(app).get('/api/results');
    expect(response.status).toBe(401);
  });

  test('rejects access to a nonexistent attempt', async () => {
    await request(app).post('/api/auth/register').send({ ...fixture.student, email:'result.student@example.com' });
    const login = await request(app).post('/api/auth/login').send({ email:'result.student@example.com', password:fixture.student.password });
    const response = await request(app).get('/api/results/attempt/999999')
      .set('Authorization', `Bearer ${login.body.data.token}`);
    expect(response.status).toBe(404);
  });
});
