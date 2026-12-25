const request = require('supertest');
const { app, useTestDatabase } = require('./helpers');

useTestDatabase('rate-limit');

describe('login rate limit', () => {
  test('allows ten failed logins per IP, excluding successful logins', async () => {
    const user = {
      name: 'Test Owner',
      email: 'rate-limit@test.com',
      password: 'password123',
    };
    await request(app).post('/api/auth/register').send(user);

    for (let attempt = 0; attempt < 9; attempt += 1) {
      const failedLogin = await request(app)
        .post('/api/auth/login')
        .send({ email: user.email, password: 'wrong-password' });
      expect(failedLogin.status).toBe(401);
    }

    const successfulLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: user.password });
    expect(successfulLogin.status).toBe(200);

    const tenthFailure = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'wrong-password' });
    expect(tenthFailure.status).toBe(401);

    const blockedLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'wrong-password' });
    expect(blockedLogin.status).toBe(429);
    expect(blockedLogin.body).toEqual({ message: 'Too many attempts. Try again later.' });
  });
});
