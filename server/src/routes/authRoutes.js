const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe } = require('../controllers/authController');
const requireAuth = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

const emailRule = body('email')
  .isString()
  .withMessage('Email is required')
  .trim()
  .toLowerCase()
  .isEmail()
  .withMessage('Enter a valid email');

const registerRules = [
  body('name')
    .isString()
    .withMessage('Name is required')
    .trim()
    .notEmpty()
    .withMessage('Name is required'),
  emailRule,
  body('password')
    .isString()
    .withMessage('Password is required')
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be 8 to 72 characters'),
];

const loginRules = [
  emailRule,
  body('password')
    .isString()
    .withMessage('Password is required')
    .notEmpty()
    .withMessage('Password is required'),
];

router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);
router.get('/me', requireAuth, getMe);

module.exports = router;
