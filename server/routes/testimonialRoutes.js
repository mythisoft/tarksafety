import express from 'express';
import Testimonial from '../models/Testimonial.js';
import { isDbConnected } from '../config/db.js';
import { fallbackStore } from '../utils/fallbackStore.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

// GET /api/testimonials
router.get('/', async (req, res) => {
  try {
    const includeInactive = req.query.all === 'true';
    if (isDbConnected()) {
      const filter = includeInactive ? {} : { isActive: true };
      const list = await Testimonial.find(filter).sort({ order: 1, createdAt: -1 });
      return res.json(list);
    }
    const list = includeInactive
      ? fallbackStore.testimonials
      : fallbackStore.testimonials.filter((t) => t.isActive);
    return res.json(list);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load testimonials', error: err.message });
  }
});

// POST /api/testimonials (Admin)
router.post('/', protect, requireRole('admin'), async (req, res) => {
  try {
    const { quote, authorName, authorRole, company, rating, isActive } = req.body;
    if (!quote || !authorName || !authorRole) {
      return res.status(400).json({ message: 'Quote, author name, and role are required' });
    }
    if (isDbConnected()) {
      const created = await Testimonial.create({
        quote,
        authorName,
        authorRole,
        company: company || '',
        rating: Number(rating) || 5,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
      });
      return res.status(201).json(created);
    }
    const created = {
      _id: `test-${Date.now()}`,
      quote,
      authorName,
      authorRole,
      company: company || '',
      rating: Number(rating) || 5,
      order: fallbackStore.testimonials.length + 1,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    };
    fallbackStore.testimonials.push(created);
    return res.status(201).json(created);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create testimonial', error: err.message });
  }
});

// PUT /api/testimonials/:id (Admin)
router.put('/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      const updated = await Testimonial.findByIdAndUpdate(id, req.body, { new: true });
      if (!updated) return res.status(404).json({ message: 'Testimonial not found' });
      return res.json(updated);
    }
    const idx = fallbackStore.testimonials.findIndex((t) => t._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Testimonial not found' });
    fallbackStore.testimonials[idx] = { ...fallbackStore.testimonials[idx], ...req.body };
    return res.json(fallbackStore.testimonials[idx]);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update testimonial', error: err.message });
  }
});

// DELETE /api/testimonials/:id (Admin)
router.delete('/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      const deleted = await Testimonial.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ message: 'Testimonial not found' });
      return res.json({ message: 'Testimonial deleted' });
    }
    const idx = fallbackStore.testimonials.findIndex((t) => t._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Testimonial not found' });
    fallbackStore.testimonials.splice(idx, 1);
    return res.json({ message: 'Testimonial deleted' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete testimonial', error: err.message });
  }
});

export default router;
