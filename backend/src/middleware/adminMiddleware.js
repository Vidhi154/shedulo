const jwt = require('jsonwebtoken');
const user = require('../models/user');

const adminProtect = async (req, res, next) => {
  try {
    if(!req.user) {
        return res.status(401).json({ message: 'Not authorized, no user information' });
    }

    if (!req.user.roles.includes('admin')) {
      return res.status(403).json({ message: 'Not authorized, admin access required' });
    }
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};

module.exports = adminProtect;