// Wraps an async controller so any error is passed to the error middleware.
// This way we don't need try/catch in every controller.
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
