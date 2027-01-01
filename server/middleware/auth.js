import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { fallbackStore } from '../utils/fallbackStore.js';

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ message: 'Not authorized, no token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'tark_safety_super_secret_key_2026');

    if (isDbConnected()) {
      const user = await User.findById(decoded.id).select('-password');
      if (!user || !user.isActive) {
        return res.status(401).json({ message: 'User account not found or inactive' });
      }
      req.user = user;
    } else {
      const user = fallbackStore.users.find((u) => u._id === decoded.id && u.isActive);
      if (!user) {
        return res.status(401).json({ message: 'User account not found or inactive' });
      }
      const { password, ...safeUser } = user;
      req.user = safeUser;
    }

    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
  }
  if (req.user.role === 'superadmin' || roles.includes(req.user.role)) {
    return next();
  }
  return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
};
