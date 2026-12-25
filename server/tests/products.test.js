const Product = require('../src/models/Product');
const { useTestDatabase, loginAs, dateIn, createProduct } = require('./helpers');

useTestDatabase('products');

let user;
beforeEach(async () => {
  user = await loginAs('owner@test.com');
});

describe('products', () => {
  test('can be created, listed, updated and deleted', async () => {
    const created = await user.post('/products', { name: ' Cough Syrup ', minStock: 3 });
    expect(created.status).toBe(201);
    expect(created.body.product).toMatchObject({
      name: 'Cough Syrup',
      category: 'General',
      minStock: 3,
      sellableStock: 0,
      stockStatus: 'out',
    });

    const id = created.body.product._id;
    const updated = await user.put(`/products/${id}`, { name: 'Cough Syrup 100ml', minStock: 4 });
    expect(updated.body.product).toMatchObject({ name: 'Cough Syrup 100ml', minStock: 4 });
    expect((await user.get('/products')).body.products).toHaveLength(1);

    expect((await user.delete(`/products/${id}`)).status).toBe(204);
    expect((await user.get(`/products/${id}`)).status).toBe(404);
  });

  test('cannot have the same name twice', async () => {
    await createProduct(user, { name: 'Bandage' });
    const res = await user.post('/products', { name: 'BANDAGE' });
    expect(res.status).toBe(409);
    expect(res.body.message).toBe('A record with this name already exists');
  });

  test('ignore owner and batches sent by the client', async () => {
    const id = await createProduct(user, { batches: [['B1', 10, 60]] });
    const res = await user.put(`/products/${id}`, {
      name: 'Paracetamol',
      owner: '6b2ec359a175e9c3269abf48',
      batches: [],
    });
    expect(res.body.product.sellableStock).toBe(10);
    expect((await user.get(`/products/${id}`)).status).toBe(200);
  });

  test.each([
    ['a blank name', { name: ' ' }],
    ['a negative minimum', { name: 'A', minStock: -1 }],
    ['a decimal minimum', { name: 'A', minStock: 1.5 }],
  ])('reject %s', async (_, data) => {
    expect((await user.post('/products', data)).status).toBe(400);
  });

  test('are private to their owner', async () => {
    const id = await createProduct(user, { batches: [['B1', 10, 60]] });
    const batchId = (await user.get(`/products/${id}`)).body.product.batches[0]._id;
    const other = await loginAs('other@test.com');

    const attempts = await Promise.all([
      other.get(`/products/${id}`),
      other.put(`/products/${id}`, { name: 'Mine now' }),
      other.delete(`/products/${id}`),
      other.post(`/products/${id}/sell`, { quantity: 1 }),
      other.post(`/products/${id}/batches`, { batchNo: 'X', quantity: 1, expiryDate: dateIn(9) }),
      other.delete(`/products/${id}/batches/${batchId}`),
    ]);
    expect(attempts.map((res) => res.status)).toEqual([404, 404, 404, 404, 404, 404]);
    expect((await other.get('/products')).body.products).toEqual([]);
  });

  test('an outdated copy cannot overwrite a newer one', async () => {
    const id = await createProduct(user);
    const [first, second] = await Promise.all([Product.findById(id), Product.findById(id)]);
    first.minStock = 1;
    await first.save();
    second.minStock = 2;
    await expect(second.save()).rejects.toMatchObject({ name: 'VersionError' });
  });
});

describe('batches', () => {
  test('are labelled by expiry date', async () => {
    const id = await createProduct(user, {
      batches: [
        ['OLD', 1, -1],
        ['TODAY', 1, 0],
        ['SOON', 1, 30],
        ['LATER', 1, 31],
      ],
    });
    const { product } = (await user.get(`/products/${id}`)).body;
    expect(product.batches.map((b) => b.status)).toEqual(['expired', 'expiring', 'expiring', 'ok']);
    expect(product.sellableStock).toBe(3);
  });

  test('cannot repeat a batch number', async () => {
    const id = await createProduct(user, { batches: [['B1', 10, 60]] });
    const res = await user.post(`/products/${id}/batches`, {
      batchNo: 'b1',
      quantity: 5,
      expiryDate: dateIn(60),
    });
    expect(res.status).toBe(409);
  });

  test.each([
    ['zero quantity', { quantity: 0 }],
    ['a decimal quantity', { quantity: 2.5 }],
    ['a date that does not exist', { expiryDate: '2027-02-30' }],
    ['a wrong date format', { expiryDate: '31/01/2027' }],
  ])('reject %s', async (_, change) => {
    const id = await createProduct(user);
    const batch = { batchNo: 'B1', quantity: 5, expiryDate: '2027-01-31', ...change };
    expect((await user.post(`/products/${id}/batches`, batch)).status).toBe(400);
  });

  test('can be removed', async () => {
    const id = await createProduct(user, { batches: [['OLD', 7, -3]] });
    const batchId = (await user.get(`/products/${id}`)).body.product.batches[0]._id;

    const res = await user.delete(`/products/${id}/batches/${batchId}`);
    expect(res.status).toBe(200);
    expect(res.body.product.batches).toEqual([]);
    expect(res.body.movement).toMatchObject({ type: 'REMOVED', quantity: 7 });
    expect((await user.delete(`/products/${id}/batches/${batchId}`)).status).toBe(404);
  });
});
