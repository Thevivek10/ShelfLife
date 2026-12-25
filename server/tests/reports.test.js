const { useTestDatabase, loginAs, createProduct } = require('./helpers');

useTestDatabase('reports');

let user;
beforeEach(async () => {
  user = await loginAs('owner@test.com');
});

const names = (list) => list.map((item) => item.name);

describe('dashboard', () => {
  test('is empty for a new account', async () => {
    const res = await user.get('/dashboard');
    expect(res.status).toBe(200);
    expect(res.body.summary).toEqual({ products: 0, lowStock: 0, expiringSoon: 0, expired: 0 });
  });

  test('groups low, expiring and expired stock', async () => {
    await createProduct(user, { name: 'Healthy', minStock: 5, batches: [['A', 50, 200]] });
    await createProduct(user, { name: 'Low', minStock: 5, batches: [['B', 5, 200]] });
    await createProduct(user, { name: 'Expiring', minStock: 5, batches: [['C', 50, 30]] });
    await createProduct(user, { name: 'Expired', minStock: 5, batches: [['D', 50, -1]] });

    const { body } = await user.get('/dashboard');
    expect(body.summary).toEqual({ products: 4, lowStock: 2, expiringSoon: 1, expired: 1 });
    // Expired stock cannot be sold, so that product is also low
    expect(names(body.lowStock)).toEqual(['Expired', 'Low']);
    expect(body.expiringSoon[0]).toMatchObject({ name: 'Expiring', batchNo: 'C', daysLeft: 30 });
    expect(body.expired[0]).toMatchObject({ name: 'Expired', batchNo: 'D', daysLeft: -1 });
  });

  test('leaves out empty batches and other users', async () => {
    const id = await createProduct(user, { batches: [['A', 5, 10]] });
    await user.post(`/products/${id}/sell`, { quantity: 5 });
    const other = await loginAs('other@test.com');

    expect((await user.get('/dashboard')).body.summary.expiringSoon).toBe(0);
    expect((await other.get('/dashboard')).body.summary.products).toBe(0);
  });
});

describe('history', () => {
  test('shows the newest first and can be filtered', async () => {
    const id = await createProduct(user, { batches: [['A', 5, 10]] });
    await user.post(`/products/${id}/sell`, { quantity: 2 });

    const all = (await user.get('/movements')).body;
    expect(all.movements.map((m) => m.type)).toEqual(['SOLD', 'ADDED']);
    const sold = (await user.get('/movements?type=SOLD')).body;
    expect(sold.movements).toHaveLength(1);
    expect(sold.movements[0]).toMatchObject({ productName: 'Paracetamol', quantity: 2 });
  });

  test('is split into pages', async () => {
    const batches = Array.from({ length: 21 }, (_, i) => [`B${i}`, 1, 100]);
    await createProduct(user, { batches });

    const second = (await user.get('/movements?page=2')).body;
    expect(second).toMatchObject({ page: 2, total: 21, totalPages: 2 });
    expect(second.movements).toHaveLength(1);
  });

  test('stays after the product is deleted, and only for its owner', async () => {
    const id = await createProduct(user, { batches: [['A', 5, 10]] });
    await user.delete(`/products/${id}`);
    const other = await loginAs('other@test.com');

    expect((await user.get('/movements')).body.total).toBe(1);
    expect((await other.get('/movements')).body.total).toBe(0);
  });

  test.each(['type=WRONG', 'page=0', 'page=abc'])('rejects %s', async (query) => {
    expect((await user.get(`/movements?${query}`)).status).toBe(400);
  });
});
