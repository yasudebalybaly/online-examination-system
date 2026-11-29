const jwt = require('jsonwebtoken');
const { requireJwtSecret } = require('../services/authService');

function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  try {
    req.user = jwt.verify(header.slice(7), requireJwtSecret());
    next();
  } catch (error) {
    if (error.statusCode === 500) {
      return res.status(500).json({ success: false, message: 'Server configuration error' });
    }
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

module.exports = { authenticate };
