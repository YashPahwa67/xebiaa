function errorHandler(err, _req, res, _next) {
  console.error(err);

  const statusCode = err.statusCode;

  if (statusCode) {
    res.status(statusCode).json({ message: err.message });
    return;
  }

  if (err.message.includes('Only image files')) {
    res.status(400).json({ message: err.message });
    return;
  }

  if (err.code === 'P2002') {
    res.status(409).json({ message: 'Email already exists' });
    return;
  }

  res.status(500).json({ message: 'Internal server error' });
}

module.exports = { errorHandler };
