const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

function createToken(user) {
  return jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
}

function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

async function register(req, res) {
  const { name, email, password } = req.body;
  const user = await User.create({ name, email, password });
  res.status(201).json({ token: createToken(user), user: toPublicUser(user) });
}

async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');

  // Same message for both cases, so nobody can find out which emails are registered
  if (!user || !(await user.matchesPassword(password))) {
    throw new AppError(401, 'Invalid email or password');
  }

  res.json({ token: createToken(user), user: toPublicUser(user) });
}

function getMe(req, res) {
  res.json({ user: toPublicUser(req.user) });
}

module.exports = { register, login, getMe };
