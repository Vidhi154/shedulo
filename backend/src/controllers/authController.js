const bcrypt = require('bcryptjs');
const validator = require('validator');
const { rateLimit } = require('express-rate-limit');
const User = require('../models/user');
const { generateToken, cookieOptions } = require('../utils/token');

const createAuthLimiter = (message) => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_req, res) => res.status(429).json({ message })
});

const withRateLimit = (limiter, handler) => (req, res, next) => {
  limiter(req, res, (error) => {
    if (error) {
      return next(error);
    }

    return handler(req, res, next);
  });
};

const hasValidPassword = (password) => (
  password.length >= 8
  && password.length <= 128
  && /[a-z]/.test(password)
  && /[A-Z]/.test(password)
  && /\d/.test(password)
  && /[^A-Za-z0-9]/.test(password)
);

exports.register = withRateLimit(
  createAuthLimiter('Too many registration attempts. Please try again later.'),
  async (req, res) => {
    try {
      const { username, email, password } = req.body || {};
      const normalizedUsername = typeof username === 'string' ? username.trim() : '';

      if (!normalizedUsername || typeof email !== 'string' || typeof password !== 'string') {
        return res.status(400).json({ message: 'Username, email, and password are required' });
      }

      const normalizedEmail = email.trim().toLowerCase();
      if (!validator.isEmail(normalizedEmail)) {
        return res.status(400).json({ message: 'Please provide a valid email address' });
      }

      if (!hasValidPassword(password)) {
        return res.status(400).json({
          message: 'Password must be 8-128 characters and include an uppercase letter, a lowercase letter, a number, and a special character'
        });
      }

      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = new User({
        username: normalizedUsername,
        email: normalizedEmail,
        password: hashedPassword
      });

      await user.save();

      const token = generateToken(user);
      res.cookie('token', token, cookieOptions);

      return res.status(201).json({
        message: 'User registered successfully',
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          roles: user.roles
        }
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(400).json({ message: 'User already exists' });
      }

      return res.status(500).json({ message: 'Server error' });
    }
  }
);

exports.login = withRateLimit(
  createAuthLimiter('Too many login attempts. Please try again later.'),
  async (req, res) => {
    try {
      const { email, password } = req.body || {};

      if (
        typeof email !== 'string'
        || !validator.isEmail(email.trim())
        || typeof password !== 'string'
        || password.length === 0
        || password.length > 128
      ) {
        return res.status(400).json({ message: 'Valid email and password are required' });
      }

      const normalizedEmail = email.trim().toLowerCase();
      const user = await User.findOne({ email: normalizedEmail }).select('+password');
      if (!user) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      const passwordMatches = await bcrypt.compare(password, user.password);
      if (!passwordMatches) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      const token = generateToken(user);
      res.cookie('token', token, cookieOptions);
      return res.status(200).json({
        message: 'Login successful',
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          roles: user.roles
        }
      });
    } catch (error) {
      return res.status(500).json({ message: 'Server error' });
    }
  }
);

exports.getCurrentUser = async (req, res) => res.status(200).json({ user: req.user });

exports.logout = (req, res) => {
  res.clearCookie('token', cookieOptions);
  res.status(200).json({ message: 'Logout successful' });
};
