// Every successful response has the same shape:
// { success: true, message: "...", data: ... }
// "extra" lets us add things like pagination next to data.
function sendSuccess(res, data, message, statusCode = 200, extra = {}) {
  res.status(statusCode).json({
    success: true,
    message,
    data,
    ...extra,
  });
}

// Used by list endpoints
function buildPagination(total, page, limit) {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

module.exports = { sendSuccess, buildPagination };
