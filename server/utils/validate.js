const { validationResult } = require('express-validator');
const ApiError = require('./ApiError');

// Use after express-validator chains
module.exports = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = {};
  result.array().forEach((e) => { if (!errors[e.path]) errors[e.path] = e.msg; });
  const err = new ApiError(400, Object.values(errors)[0]);
  err.fields = errors;
  next(err);
};
