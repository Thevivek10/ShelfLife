const { matchedData } = require('express-validator');
const Product = require('../models/Product');
const stockService = require('../services/stockService');
const AppError = require('../utils/AppError');

// Returns only the body fields that passed validation, so extra fields are ignored
const getBody = (req) => matchedData(req, { locations: ['body'] });

// Always search by owner too, so users can only reach their own products
async function findOwnProduct(req) {
  const product = await Product.findOne({ _id: req.params.id, owner: req.user.id });
  if (!product) throw new AppError(404, 'Product not found');
  return product;
}

async function listProducts(req, res) {
  const products = await Product.find({ owner: req.user.id })
    .collation({ locale: 'en', strength: 2 })
    .sort({ name: 1 });
  res.json({ products });
}

async function getProduct(req, res) {
  res.json({ product: await findOwnProduct(req) });
}

async function createProduct(req, res) {
  const product = await Product.create({ ...getBody(req), owner: req.user.id });
  res.status(201).json({ product });
}

async function updateProduct(req, res) {
  const product = await findOwnProduct(req);
  product.set(getBody(req));
  await product.save();
  res.json({ product });
}

async function deleteProduct(req, res) {
  const product = await findOwnProduct(req);
  await product.deleteOne();
  res.status(204).end();
}

async function addBatch(req, res) {
  const product = await findOwnProduct(req);
  const movement = await stockService.addBatch(product, getBody(req));
  res.status(201).json({ product, movement });
}

async function sellProduct(req, res) {
  const product = await findOwnProduct(req);
  const movement = await stockService.sellStock(product, getBody(req).quantity);
  res.json({ product, movement });
}

async function removeBatch(req, res) {
  const product = await findOwnProduct(req);
  const movement = await stockService.removeBatch(product, req.params.batchId);
  res.json({ product, movement });
}

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  addBatch,
  sellProduct,
  removeBatch,
};
