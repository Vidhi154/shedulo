const allowedOrigins = [
  'http://localhost:5173',
  'https://localhost:5000',
];

const csrfMiddleware = (req, res, next) => {
  const origin = req.get('Origin');
  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ message: 'Forbidden: Invalid request origin' });
  }

  next();
};

module.exports = csrfMiddleware;