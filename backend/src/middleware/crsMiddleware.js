const allowedOrigins = [
  'http://localhost:5173',
  'https://localhost:5000',
  process.env.CLIENT_URL,
].filter(Boolean); // Filter out any undefined values

const csrfMiddleware = (req, res, next) => {
  const origin = req.get('Origin');
  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ message: 'Forbidden: Invalid request origin' });
  }

  next();
};

module.exports = csrfMiddleware;