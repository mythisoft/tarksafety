import express from 'express';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { isDbConnected } from '../config/db.js';
import { fallbackStore, slugify } from '../utils/fallbackStore.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

// GET /api/categories
router.get('/', async (req, res) => {
  try {
    const includeInactive = req.query.all === 'true';
    if (isDbConnected()) {
      const filter = includeInactive ? {} : { isActive: true };
      const categories = await Category.find(filter).sort({ order: 1, createdAt: 1 });
      return res.json(categories);
    }
    const list = includeInactive
      ? fallbackStore.categories
      : fallbackStore.categories.filter((c) => c.isActive);
    return res.json([...list].sort((a, b) => (a.order || 0) - (b.order || 0)));
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load categories', error: err.message });
  }
});

// POST /api/categories (Admin)
router.post('/', protect, requireRole('admin'), async (req, res) => {
  try {
    const { name, slug, description, image, order, isActive } = req.body;
    if (!name || !description) {
      return res.status(400).json({ message: 'Category name and description are required' });
    }
    const finalSlug = slug ? slugify(slug) : slugify(name);

    if (isDbConnected()) {
      const exists = await Category.findOne({ slug: finalSlug });
      if (exists) return res.status(409).json({ message: 'Category slug already exists' });
      const created = await Category.create({
        name,
        slug: finalSlug,
        description,
        image: image || '/images/cat-head.png',
        order: Number(order) || 0,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
      });
      return res.status(201).json(created);
    }

    if (fallbackStore.categories.some((c) => c.slug === finalSlug)) {
      return res.status(409).json({ message: 'Category slug already exists' });
    }
    const created = {
      _id: `cat-${Date.now()}`,
      name,
      slug: finalSlug,
      description,
      image: image || '/images/cat-head.png',
      order: Number(order) || fallbackStore.categories.length + 1,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    };
    fallbackStore.categories.push(created);
    return res.status(201).json(created);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create category', error: err.message });
  }
});

// PUT /api/categories/:id (Admin)
router.put('/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };
    if (updates.name && !updates.slug) updates.slug = slugify(updates.name);
    if (updates.slug) updates.slug = slugify(updates.slug);

    if (isDbConnected()) {
      const existing = await Category.findById(id);
      if (!existing) return res.status(404).json({ message: 'Category not found' });
      const updated = await Category.findByIdAndUpdate(id, updates, { new: true });
      await Product.updateMany(
        { $or: [{ category: updated._id }, { categorySlug: existing.slug }] },
        { category: updated._id, categorySlug: updated.slug, categoryName: updated.name }
      );
      return res.json(updated);
    }

    const idx = fallbackStore.categories.findIndex((c) => c._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Category not found' });
    const prevSlug = fallbackStore.categories[idx].slug;
    const updated = { ...fallbackStore.categories[idx], ...updates };
    fallbackStore.categories[idx] = updated;
    fallbackStore.products = fallbackStore.products.map((p) =>
      p.categorySlug === prevSlug
        ? { ...p, categorySlug: updated.slug, categoryName: updated.name }
        : p
    );
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update category', error: err.message });
  }
});

// DELETE /api/categories/:id (Admin)
router.delete('/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      const deleted = await Category.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ message: 'Category not found' });
      return res.json({ message: 'Category deleted' });
    }
    const idx = fallbackStore.categories.findIndex((c) => c._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Category not found' });
    fallbackStore.categories.splice(idx, 1);
    return res.json({ message: 'Category deleted' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete category', error: err.message });
  }
});

export default router;
