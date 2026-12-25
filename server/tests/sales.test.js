const { useTestDatabase, loginAs, createProduct } = require('./helpers');

useTestDatabase('sales');

let user;
beforeEach(async () => {
  user = await loginAs('owner@test.com');
});

const sell = (id, quantity) => user.post(`/products/${id}/sell`, { quantity });
const quantities = (product) =>
  Object.fromEntries(product.batches.map((batch) => [batch.batchNo, batch.quantity]));
const taken = (movement) => movement.batches.map((batch) => [batch.batchNo, batch.quantity]);

test('uses the earliest expiry first and continues into the next batch', async () => {
  // MARCH is added first, to prove the order comes from the expiry date
  const id = await createProduct(user, {
    batches: [
      ['MARCH', 20, 90],
      ['JAN', 10, 30],
    ],
  });
  const res = await sell(id, 15);

  expect(res.status).toBe(200);
  expect(quantities(res.body.product)).toEqual({ JAN: 0, MARCH: 15 });
  expect(taken(res.body.movement)).toEqual([
    ['JAN', 10],
    ['MARCH', 5],
  ]);
  expect(quantities((await user.get(`/products/${id}`)).body.product)).toEqual({
    JAN: 0,
    MARCH: 15,
  });
});

test('never sells expired stock', async () => {
  const id = await createProduct(user, {
    batches: [
      ['OLD', 50, -1],
      ['GOOD', 5, 40],
    ],
  });

  const tooMany = await sell(id, 6);
  expect(tooMany.status).toBe(409);
  expect(tooMany.body.message).toBe('Not enough stock. Only 5 available to sell');

  const allowed = await sell(id, 5);
  expect(quantities(allowed.body.product)).toEqual({ OLD: 50, GOOD: 0 });
});

test('can sell stock on its expiry date', async () => {
  const id = await createProduct(user, { batches: [['TODAY', 3, 0]] });
  expect((await sell(id, 3)).status).toBe(200);
});

test('changes nothing when there is not enough stock', async () => {
  const id = await createProduct(user, {
    batches: [
      ['A', 4, 10],
      ['B', 4, 20],
    ],
  });
  expect((await sell(id, 9)).status).toBe(409);
  expect(quantities((await user.get(`/products/${id}`)).body.product)).toEqual({ A: 4, B: 4 });
  expect((await user.get('/movements?type=SOLD')).body.total).toBe(0);
});

test.each([0, -2, 1.5, 'abc', undefined])('rejects a quantity of %s', async (quantity) => {
  const id = await createProduct(user, { batches: [['A', 4, 10]] });
  expect((await sell(id, quantity)).status).toBe(400);
});

test('sales at the same moment never sell more than the stock', async () => {
  const id = await createProduct(user, { batches: [['A', 10, 10]] });
  const results = await Promise.all([1, 2, 3, 4, 5].map(() => sell(id, 4)));

  const sold = results.filter((res) => res.status === 200).length;
  const rejected = results.filter((res) => res.status === 409).length;
  const { product } = (await user.get(`/products/${id}`)).body;

  expect(sold).toBeGreaterThanOrEqual(1);
  expect(sold + rejected).toBe(5);
  expect(product.sellableStock).toBe(10 - sold * 4);
  expect((await user.get('/movements?type=SOLD')).body.total).toBe(sold);
});
