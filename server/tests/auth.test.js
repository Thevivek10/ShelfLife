const jwt = require('jsonwebtoken');
const request = require('supertest');
const User = require('../src/models/User');
const { app, useTestDatabase } = require('./helpers');

useTestDatabase('auth');

const owner = { name: 'Asha', email: 'asha@test.com', password: 'password123' };
const register = (data) => request(app).post('/api/auth/register').send(data);
const login = (data) => request(app).post('/api/auth/login').send(data);
const getMe = (token) => request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

describe('register', () => {
  test('creates a user and stores only a password hash', async () => {
    const res = await register(owner);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user).toEqual({ id: expect.any(String), name: 'Asha', email: 'asha@test.com' });

    const saved = await User.findOne({ email: owner.email }).select('+password');
    expect(saved.password).not.toBe(owner.password);
    expect(await saved.matchesPassword(owner.password)).toBe(true);
  });

  test('rejects an email that is already used, ignoring case', async () => {
    await register(owner);
    const res = await register({ ...owner, email: 'ASHA@test.com' });
    expect(res.status).toBe(409);
  });

  test.each([
    ['a short password', { password: '123' }],
    ['an invalid email', { email: 'not-an-email' }],
    ['a blank name', { name: '   ' }],
  ])('rejects %s', async (_, change) => {
    const res = await register({ ...owner, ...change });
    expect(res.status).toBe(400);
  });
});

describe('login', () => {
  test('accepts the right password', async () => {
    await register(owner);
    const res = await login({ email: owner.email, password: owner.password });
    expect(res.status).toBe(200);
    expect((await getMe(res.body.token)).body.user.email).toBe(owner.email);
  });

  test('gives the same answer for a wrong password and an unknown email', async () => {
    await register(owner);
    const wrongPassword = await login({ email: owner.email, password: 'wrong-password' });
    const unknownEmail = await login({ email: 'nobody@test.com', password: owner.password });
    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
  });

  test('rejects MongoDB operators sent instead of text', async () => {
    const res = await login({ email: { $gt: '' }, password: { $gt: '' } });
    expect(res.status).toBe(400);
  });
});

describe('private routes', () => {
  test('need a token', async () => {
    for (const path of ['/auth/me', '/products', '/dashboard', '/movements']) {
      expect((await request(app).get(`/api${path}`)).status).toBe(401);
    }
  });

  test('reject invalid and expired tokens', async () => {
    const { body } = await register(owner);
    const expired = jwt.sign({ id: body.user.id }, process.env.JWT_SECRET, { expiresIn: -10 });
    expect((await getMe('nonsense')).status).toBe(401);
    expect((await getMe(expired)).status).toBe(401);
  });
});
