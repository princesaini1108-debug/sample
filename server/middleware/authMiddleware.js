const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { COOKIE } = require('../utils/token');

async function loadUser(req) {
  const token = req.cookies[COOKIE];
  if (!token) return null;
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    return await User.findById(id);
  } catch {
    return null;
  }
}

// Requires a logged-in user
exports.protect = asyncHandler(async (req, res, next) => {
  const user = await loadUser(req);
  if (!user) throw new ApiError(401, 'Please log in to continue');
  req.user = user;
  next();
});

// Attaches req.user if logged in, but never blocks (for public pages)
exports.optionalAuth = asyncHandler(async (req, res, next) => {
  req.user = await loadUser(req);
  next();
});
