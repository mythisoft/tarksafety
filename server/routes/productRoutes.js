import express from 'express';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { protect, requireRole } from '../middleware/auth.js';
import { deleteImageAsset } from '../config/cloudinary.js';

const router = express.Router();

const slugify = (val = '') =>
  String(val)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const { category, search, featured, all } = req.query;
    const includeInactive = all === 'true';

    const query = {};
    if (!includeInactive) query.isActive = true;
    if (category && category !== 'all') {
      const matchedCat = await Category.findOne({ slug: category });
      if (matchedCat) {
        query.$or = [{ category: matchedCat._id }, { categorySlug: category }];
      } else {
        query.categorySlug = category;
      }
    }
    if (featured === 'true') query.isFeatured = true;
    if (search) {
      const searchOr = [
        { name: { $regex: search, $options: 'i' } },
        { shortDescription: { $regex: search, $options: 'i' } },
        { categoryName: { $regex: search, $options: 'i' } },
      ];
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: searchOr }];
        delete query.$or;
      } else {
        query.$or = searchOr;
      }
    }
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort({ order: 1, isFeatured: -1, createdAt: -1 })
      .lean();
    const synced = products.map((p) =>
      p.category
        ? {
            ...p,
            category: p.category._id,
            categorySlug: p.category.slug || p.categorySlug,
            categoryName: p.category.name || p.categoryName,
          }
        : p
    );
    return res.json(synced);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load products', error: err.message });
  }
});

// POST /api/products (Admin)
router.post('/', protect, requireRole('admin'), async (req, res) => {
  try {
    const {
      name,
      categorySlug,
      categoryName,
      shortDescription,
      description,
      standards,
      specs,
      image,
      order,
      isFeatured,
      isActive,
    } = req.body;

    if (!name || !categorySlug || !shortDescription) {
      return res
        .status(400)
        .json({ message: 'Product name, category, and short description are required' });
    }

    const baseSlug = slugify(name);
    const finalSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const cat = await Category.findOne({ slug: categorySlug });
    const created = await Product.create({
      name,
      slug: finalSlug,
      category: cat ? cat._id : null,
      categorySlug,
      categoryName: categoryName || cat?.name || categorySlug,
      shortDescription,
      description: description || shortDescription,
      standards: Array.isArray(standards) ? standards : [],
      specs: Array.isArray(specs) ? specs : [],
      image: image || '',
      order: Number(order) || 0,
      isFeatured: Boolean(isFeatured),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });
    return res.status(201).json(created);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create product', error: err.message });
  }
});

// PUT /api/products/:id (Admin)
router.put('/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };

    if (updates.categorySlug) {
      const cat = await Category.findOne({ slug: updates.categorySlug });
      if (cat) {
        updates.category = cat._id;
        updates.categoryName = cat.name;
      }
    }
    const existing = await Product.findById(id);
    if (!existing) return res.status(404).json({ message: 'Product not found' });
    const updated = await Product.findByIdAndUpdate(id, updates, { new: true });
    if (updates.image !== undefined && existing.image && updates.image !== existing.image) {
      await deleteImageAsset(existing.image);
    }
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update product', error: err.message });
  }
});

// DELETE /api/products/:id (Admin)
router.delete('/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Product not found' });
    await deleteImageAsset(deleted.image);
    return res.json({ message: 'Product deleted' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete product', error: err.message });
  }
});

export default router;
