const jwt = require('jsonwebtoken');
const tokenBlacklist = require('../services/tokenBlacklist');

const authMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Check blacklist (async)
    try {
      const isRevoked = await tokenBlacklist.has(token);
      if (isRevoked) {
        return res.status(401).json({
          success: false,
          message: 'Token revoked'
        });
      }
    } catch (e) {
      console.error('Error checking token blacklist:', e);
      // proceed (fail open) if Redis check fails
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

const roleMiddleware = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    next();
  };
};

module.exports = { authMiddleware, roleMiddleware };
