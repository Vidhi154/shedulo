const jwt = require('jsonwebtoken');
const user = require('../models/user');

const protect = async (req, res, next) => {
  try{
    const token = req.cookies.token || (req.headers.authorization && req.headers.authorization.split(' ')[1]);

  
  

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.user = await user.findById(decoded.id).select('-password');
//   next();
  if(!req.user){

    return res.status(401).json({ message: 'Not authorized, invalid token' });
  }
  req.user = {
    id: req.user._id,
    username: req.user.username,
    email: req.user.email,
    roles: req.user.roles
  };
  next();
  }catch (error) {
    return res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};

module.exports = protect;