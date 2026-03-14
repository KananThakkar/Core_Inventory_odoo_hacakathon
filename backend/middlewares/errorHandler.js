// Global error handler — catches any unhandled errors and returns consistent JSON
function errorHandler(err, req, res, next) {
  console.error('Unhandled error:', err.message || err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error. Please try again.',
  });
}

module.exports = errorHandler;
