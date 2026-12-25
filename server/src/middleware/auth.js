const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new AppError(401, 'Please log in');
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError(401, 'Your session is invalid or has expired');
  }

  const user = await User.findById(payload.id);
  if (!user) {
    throw new AppError(401, 'This account no longer exists');
  }

  req.user = user;
  next();
}

module.exports = requireAuth;
