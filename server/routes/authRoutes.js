import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { fallbackStore } from '../utils/fallbackStore.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const signToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET || 'tark_safety_super_secret_key_2026', {
    expiresIn: '7d',
  });

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password, expectedRole } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (isDbConnected()) {
      const user = await User.findOne({ email: normalizedEmail });
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }
      if (!user.isActive) {
        return res.status(403).json({ message: 'Account is deactivated. Contact administrator.' });
      }
      const roleAllowed =
        !expectedRole ||
        (expectedRole === 'admin'
          ? ['admin', 'superadmin'].includes(user.role)
          : user.role === expectedRole);
      if (!roleAllowed) {
        return res.status(403).json({
          message: `This portal is for ${expectedRole} accounts only.`,
        });
      }

      return res.json({
        token: signToken(user._id, user.role),
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
        },
      });
    }

    // Fallback store
    const user = fallbackStore.users.find((u) => u.email === normalizedEmail);
    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated. Contact administrator.' });
    }
    const roleAllowed =
      !expectedRole ||
      (expectedRole === 'admin'
        ? ['admin', 'superadmin'].includes(user.role)
        : user.role === expectedRole);
    if (!roleAllowed) {
      return res.status(403).json({
        message: `This portal is for ${expectedRole} accounts only.`,
      });
    }

    return res.json({
      token: signToken(user._id, user.role),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Authentication error', error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => {
  res.json({ user: req.user });
});

export default router;
