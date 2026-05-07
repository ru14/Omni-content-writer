module.exports = (error, _req, res, _next) => {
  const status = error.statusCode || 500;
  return res.status(status).json({
    error: error.message || 'Internal server error',
    details: error.details || null
  });
};
