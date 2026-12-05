const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/db');

describe('POST /users Integration Test', () => {
  const testUser = {
    name: 'Test User',
    email: `test_${Date.now()}@example.com`,
    password: 'securepassword123'
  };

  let createdUserId;

  afterAll(async () => {
    if (createdUserId) {
      await pool.query('DELETE FROM users WHERE id = $1', [createdUserId]);
    }
    await pool.end();
  });

  test('should successfully create a user and store them in PostgreSQL', async () => {
    const response = await request(app)
      .post('/users')
      .send(testUser);

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('user');
    expect(response.body.user).toHaveProperty('id');
    expect(response.body.user.email).toBe(testUser.email);

    createdUserId = response.body.user.id;

    const dbResult = await pool.query('SELECT * FROM users WHERE id = $1', [createdUserId]);
    expect(dbResult.rows.length).toBe(1);
    expect(dbResult.rows[0].email).toBe(testUser.email);
  });
});