import client from './client';

const data = (request) => request.then((response) => response.data);

export const authApi = {
  register: (details) => data(client.post('/auth/register', details)),
  login: (details) => data(client.post('/auth/login', details)),
  me: () => data(client.get('/auth/me')),
};

export const productsApi = {
  create: (details) => data(client.post('/products', details)),
  update: (id, details) => data(client.put(`/products/${id}`, details)),
  remove: (id) => data(client.delete(`/products/${id}`)),
  sell: (id, quantity) => data(client.post(`/products/${id}/sell`, { quantity })),
  addBatch: (id, batch) => data(client.post(`/products/${id}/batches`, batch)),
  removeBatch: (id, batchId) => data(client.delete(`/products/${id}/batches/${batchId}`)),
};
