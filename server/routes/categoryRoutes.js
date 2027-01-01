import { Router } from 'express';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { get, create, update, remove } from '../controllers/crudController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';
import slugify from 'slugify';

const r = Router();

r.get('/', async (req, res, next) => {
  try {
    const categories = await Category.find({ active: true }).sort({ createdAt: 1 });
    const counts = await Product.aggregate([
      { $match: { active: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = {};
    counts.forEach((c) => {
      if (c._id) countMap[c._id.toString()] = c.count;
    });
    const result = categories.map((cat) => {
      const obj = cat.toObject();
      obj.productCount = countMap[cat._id.toString()] || 0;
      return obj;
    });
    res.json(result);
  } catch (e) {
    next(e);
  }
});

r.get('/:id', get(Category));
r.post('/', protect, upload.single('image'), async (req, res, next) => {
  try {
    const b = {
      ...req.body,
      slug: req.body.slug || slugify(req.body.name, { lower: true, strict: true }),
    };
    if (req.file) b.image = `/uploads/categories/${req.file.filename}`;
    res.status(201).json(await Category.create(b));
  } catch (e) {
    next(e);
  }
});
r.put('/:id', protect, upload.single('image'), async (req, res, next) => {
  try {
    const b = { ...req.body };
    if (req.file) b.image = `/uploads/categories/${req.file.filename}`;
    res.json(
      await Category.findByIdAndUpdate(req.params.id, b, {
        new: true,
        runValidators: true,
      })
    );
  } catch (e) {
    next(e);
  }
});
r.delete('/:id', protect, remove(Category));

export default r;

