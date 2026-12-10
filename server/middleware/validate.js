const { validationResult } = require('express-validator');

// Put this after the express-validator rules in a route.
// If any rule failed, we answer with 400 and a list of problems.
function validate(req, res, next) {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array().map((item) => ({
    field: item.path,
    message: item.msg,
  }));

  return res.status(400).json({
    success: false,
    message: errors[0].message,
    errors,
  });
}

module.exports = validate;
