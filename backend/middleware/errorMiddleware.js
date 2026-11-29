function notFoundHandler(req, res, next) {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ success: false, message: 'API endpoint not found' });
  }
  next();
}

function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;
  if (process.env.NODE_ENV !== 'test') {
    console.error(error);
  }
  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? 'Internal server error' : error.message
  });
}

module.exports = { notFoundHandler, errorHandler };
