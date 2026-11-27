const ApiError = require('../utils/ApiError');

// authorize('admin', 'superadmin') -> only these roles may pass
exports.authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new ApiError(403, 'You do not have permission to do this'));
  }
  next();
};
