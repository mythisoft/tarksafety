import express from 'express';
import AboutContent from '../models/AboutContent.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

// GET /api/about (Public)
router.get('/', async (req, res) => {
  try {
    let doc = await AboutContent.findOne({ key: 'default' });
    if (!doc) {
      doc = await AboutContent.create({ key: 'default' });
    }
    return res.json(doc);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load About content', error: err.message });
  }
});

// PUT /api/about (Admin only)
router.put('/', protect, requireRole('admin'), async (req, res) => {
  try {
    const payload = { ...req.body, key: 'default' };
    const updated = await AboutContent.findOneAndUpdate({ key: 'default' }, payload, {
      new: true,
      upsert: true,
    });
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update About content', error: err.message });
  }
});

export default router;
