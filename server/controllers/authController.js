const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { sendToken, COOKIE } = require('../utils/token');
const { ROLES } = require('../config/constants');

// POST /api/auth/register  (role is ALWAYS "user"; any role in the body is ignored)
exports.register = asyncHandler(async (req, res) => {
  const { name, username, email, password } = req.body;
  const exists = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username: username.toLowerCase() }] });
  if (exists) {
    const field = exists.email === email.toLowerCase() ? 'email' : 'username';
    throw new ApiError(409, `That ${field} is already registered`);
  }
  const user = await User.create({ name, username, email, password, role: ROLES.USER });
  sendToken(res, user);
  res.status(201).json({ success: true, user });
});

// POST /api/auth/login  (email OR username)
exports.login = asyncHandler(async (req, res) => {
  const { identifier, password, remember } = req.body;
  const id = identifier.toLowerCase().trim();
  const user = await User.findOne({ $or: [{ email: id }, { username: id }] }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new ApiError(401, 'Incorrect email/username or password');
  sendToken(res, user, !!remember);
  res.json({ success: true, user });
});

exports.logout = (req, res) => {
  res.clearCookie(COOKIE, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax' });
  res.json({ success: true, message: 'Logged out' });
};

exports.me = (req, res) => res.json({ success: true, user: req.user });
