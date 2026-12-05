const jwt = require('jsonwebtoken');

const generateToken = (user) => {
  const payload = {
    id: user._id,
    username: user.username,
    email: user.email,
    roles: user.roles
  };

  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '3h' });
};

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'strict',
  path: '/',
  maxAge: 3 * 60 * 60 * 1000 // 3 hours
};

module.exports = {
  generateToken,
  cookieOptions
};