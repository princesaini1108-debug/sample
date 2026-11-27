const jwt = require('jsonwebtoken');

const COOKIE = 'beatbox_token';

exports.COOKIE = COOKIE;

exports.sendToken = (res, user, remember = false) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: remember ? '30d' : process.env.JWT_EXPIRES_IN || '1d',
  });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: remember ? 30 * 24 * 3600 * 1000 : 24 * 3600 * 1000,
  });
};
