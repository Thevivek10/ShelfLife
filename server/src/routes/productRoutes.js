const express = require('express');
const { body, param } = require('express-validator');
const products = require('../controllers/productController');
const requireAuth = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

const idRule = param('id').isMongoId().withMessage('Invalid product id');
const batchIdRule = param('batchId').isMongoId().withMessage('Invalid batch id');

const productRules = [
  body('name')
    .isString()
    .withMessage('Product name is required')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Product name must be 1 to 100 characters'),
  body('category')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Category must be text')
    .trim()
    .isLength({ max: 50 })
    .withMessage('Category can have up to 50 characters'),
  body('minStock')
    .optional()
    .isInt({ min: 0, max: 1000000 })
    .withMessage('Minimum stock must be a whole number, 0 or more')
    .toInt(),
];

const quantityRule = body('quantity')
  .isInt({ min: 1, max: 1000000 })
  .withMessage('Quantity must be a whole number, 1 or more')
  .toInt();

const batchRules = [
  body('batchNo')
    .isString()
    .withMessage('Batch number is required')
    .trim()
    .toUpperCase()
    .isLength({ min: 1, max: 30 })
    .withMessage('Batch number must be 1 to 30 characters'),
  quantityRule,
  body('expiryDate')
    .isDate({ format: 'YYYY-MM-DD', strictMode: true })
    .withMessage('Expiry date must be a real date like 2027-01-31'),
];

// Every product route needs a logged-in user
router.use(requireAuth);

router.get('/', products.listProducts);
router.post('/', productRules, validate, products.createProduct);
router.get('/:id', idRule, validate, products.getProduct);
router.put('/:id', idRule, productRules, validate, products.updateProduct);
router.delete('/:id', idRule, validate, products.deleteProduct);
router.post('/:id/sell', idRule, quantityRule, validate, products.sellProduct);
router.post('/:id/batches', idRule, batchRules, validate, products.addBatch);
router.delete('/:id/batches/:batchId', idRule, batchIdRule, validate, products.removeBatch);

module.exports = router;
