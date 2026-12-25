const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');
const { startOfToday, addDays } = require('../src/utils/dates');

// Each test file gets its own database, so files can run at the same time
function useTestDatabase(name) {
  beforeAll(async () => {
    await mongoose.connect(process.env.TEST_MONGO_URI, { dbName: name });
    await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  });

  afterEach(async () => {
    await Promise.all(Object.values(mongoose.models).map((model) => model.deleteMany({})));
  });

  afterAll(() => mongoose.disconnect());
}

// Registers a user and returns get/post/put/delete functions that send their token
async function loginAs(email) {
  const { body } = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test Owner', email, password: 'password123' });

  const send = (method) => (path, data) =>
    request(app)[method](`/api${path}`).set('Authorization', `Bearer ${body.token}`).send(data);

  return { get: send('get'), post: send('post'), put: send('put'), delete: send('delete') };
}

// "2027-01-31" style date, counted from today
const dateIn = (days) => addDays(startOfToday(), days).toISOString().slice(0, 10);

async function createProduct(user, { batches = [], ...details } = {}) {
  const created = await user.post('/products', { name: 'Paracetamol', minStock: 5, ...details });
  const id = created.body.product._id;
  for (const [batchNo, quantity, days] of batches) {
    await user.post(`/products/${id}/batches`, { batchNo, quantity, expiryDate: dateIn(days) });
  }
  return id;
}

module.exports = { app, useTestDatabase, loginAs, dateIn, createProduct };
