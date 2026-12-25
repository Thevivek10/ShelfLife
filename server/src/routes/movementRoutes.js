const express = require('express');
const { query } = require('express-validator');
const { listMovements } = require('../controllers/movementController');
const requireAuth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { MOVEMENT_TYPES } = require('../models/StockMovement');

const router = express.Router();

const listRules = [
  query('type')
    .optional()
    .isIn(MOVEMENT_TYPES)
    .withMessage(`Type must be one of ${MOVEMENT_TYPES.join(', ')}`),
  query('page')
    .optional()
    .isInt({ min: 1, max: 100000 })
    .withMessage('Page must be 1 or more')
    .toInt(),
];

router.get('/', requireAuth, listRules, validate, listMovements);

module.exports = router;
