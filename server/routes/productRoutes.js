import express from 'express';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { isDbConnected } from '../config/db.js';
import { fallbackStore, slugify } from '../utils/fallbackStore.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const { category, search, featured, all } = req.query;
    const includeInactive = all === 'true';

    if (isDbConnected()) {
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
    }

    let list = [...fallbackStore.products];
    if (!includeInactive) list = list.filter((p) => p.isActive);
    if (category && category !== 'all') list = list.filter((p) => p.categorySlug === category);
    if (featured === 'true') list = list.filter((p) => p.isFeatured);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          (p.categoryName || '').toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => (a.order || 0) - (b.order || 0));
    return res.json(list);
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

    if (isDbConnected()) {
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
    }

    const cat = fallbackStore.categories.find((c) => c.slug === categorySlug);
    const created = {
      _id: `prod-${Date.now()}`,
      name,
      slug: finalSlug,
      categorySlug,
      categoryName: categoryName || cat?.name || categorySlug,
      shortDescription,
      description: description || shortDescription,
      standards: Array.isArray(standards) ? standards : [],
      specs: Array.isArray(specs) ? specs : [],
      image: image || '',
      order: Number(order) || fallbackStore.products.length + 1,
      isFeatured: Boolean(isFeatured),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    };
    fallbackStore.products.unshift(created);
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

    if (isDbConnected()) {
      if (updates.categorySlug) {
        const cat = await Category.findOne({ slug: updates.categorySlug });
        if (cat) {
          updates.category = cat._id;
          updates.categoryName = cat.name;
        }
      }
      const updated = await Product.findByIdAndUpdate(id, updates, { new: true });
      if (!updated) return res.status(404).json({ message: 'Product not found' });
      return res.json(updated);
    }

    const idx = fallbackStore.products.findIndex((p) => p._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Product not found' });
    if (updates.categorySlug) {
      const cat = fallbackStore.categories.find((c) => c.slug === updates.categorySlug);
      if (cat) updates.categoryName = cat.name;
    }
    fallbackStore.products[idx] = { ...fallbackStore.products[idx], ...updates };
    return res.json(fallbackStore.products[idx]);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update product', error: err.message });
  }
});

// DELETE /api/products/:id (Admin)
router.delete('/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      const deleted = await Product.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ message: 'Product not found' });
      return res.json({ message: 'Product deleted' });
    }
    const idx = fallbackStore.products.findIndex((p) => p._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Product not found' });
    fallbackStore.products.splice(idx, 1);
    return res.json({ message: 'Product deleted' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete product', error: err.message });
  }
});

export default router;
