import express from 'express';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { protect, requireRole } from '../middleware/auth.js';
import { deleteImageAsset } from '../config/cloudinary.js';

const router = express.Router();

const slugify = (val = '') =>
  String(val)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

// GET /api/categories
router.get('/', async (req, res) => {
  try {
    const includeInactive = req.query.all === 'true';
    const filter = includeInactive ? {} : { isActive: true };
    const categories = await Category.find(filter).sort({ order: 1, createdAt: 1 });
    return res.json(categories);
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

    const exists = await Category.findOne({ slug: finalSlug });
    if (exists) return res.status(409).json({ message: 'Category slug already exists' });
    const created = await Category.create({
      name,
      slug: finalSlug,
      description,
      image: image || '',
      order: Number(order) || 0,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });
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

    const existing = await Category.findById(id);
    if (!existing) return res.status(404).json({ message: 'Category not found' });
    const updated = await Category.findByIdAndUpdate(id, updates, { new: true });
    if (updates.image !== undefined && existing.image && updates.image !== existing.image) {
      await deleteImageAsset(existing.image);
    }
    await Product.updateMany(
      { $or: [{ category: updated._id }, { categorySlug: existing.slug }] },
      { category: updated._id, categorySlug: updated.slug, categoryName: updated.name }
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
    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Category not found' });
    const categoryFilter = {
      $or: [{ category: deleted._id }, { categorySlug: deleted.slug }],
    };
    const productsToDelete = await Product.find(categoryFilter).select('image').lean();
    const productResult = await Product.deleteMany(categoryFilter);
    await Promise.all([
      deleteImageAsset(deleted.image),
      ...productsToDelete.map((p) => deleteImageAsset(p.image)),
    ]);
    return res.json({
      message: 'Category and its products deleted',
      deletedProductsCount: productResult.deletedCount || 0,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete category', error: err.message });
  }
});

export default router;
