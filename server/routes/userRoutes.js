import express from 'express';
import User from '../models/User.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

// GET /api/users (Super Admin only)
router.get('/', protect, requireRole('superadmin'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.json(users);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load users', error: err.message });
  }
});

// POST /api/users (Super Admin only)
router.post('/', protect, requireRole('superadmin'), async (req, res) => {
  try {
    const { name, email, password, role, department, isActive } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    const normalizedEmail = email.toLowerCase().trim();

    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) return res.status(409).json({ message: 'Email already registered' });
    const created = await User.create({
      name,
      email: normalizedEmail,
      password,
      role: ['superadmin', 'admin', 'staff'].includes(role) ? role : 'staff',
      department: department || 'Operations',
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });
    const safe = created.toObject();
    delete safe.password;
    return res.status(201).json(safe);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create user', error: err.message });
  }
});

// PUT /api/users/:id (Super Admin only)
router.put('/:id', protect, requireRole('superadmin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, role, department, isActive, password } = req.body;

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (name) user.name = name;
    if (role) user.role = role;
    if (department !== undefined) user.department = department;
    if (isActive !== undefined) user.isActive = Boolean(isActive);
    if (password && password.length >= 6) user.password = password;
    await user.save();
    const safe = user.toObject();
    delete safe.password;
    return res.json(safe);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update user', error: err.message });
  }
});

// DELETE /api/users/:id (Super Admin only)
router.delete('/:id', protect, requireRole('superadmin'), async (req, res) => {
  try {
    const { id } = req.params;
    if (String(req.user._id) === id) {
      return res.status(400).json({ message: 'You cannot delete your own active account' });
    }
    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'User not found' });
    return res.json({ message: 'User deleted' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete user', error: err.message });
  }
});

export default router;
