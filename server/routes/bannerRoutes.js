import { Router } from 'express';
import Banner from '../models/Banner.js';
import { get, remove } from '../controllers/crudController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadMedia } from '../middleware/uploadMiddleware.js';

const r = Router();

r.get('/', async (req, res, next) => {
  try {
    const filter = req.query.all === 'true' ? {} : { active: { $ne: false } };
    const banners = await Banner.find(filter).sort({ order: 1, createdAt: -1 });
    res.json(banners);
  } catch (e) {
    next(e);
  }
});

r.get('/:id', get(Banner));

r.post('/', protect, uploadMedia.fields([{ name: 'image', maxCount: 1 }, { name: 'video', maxCount: 1 }]), async (req, res, next) => {
  try {
    const b = { ...req.body };
    if (req.files?.image?.[0]) b.image = `/uploads/banners/${req.files.image[0].filename}`;
    if (req.files?.video?.[0]) b.video = `/uploads/banners/${req.files.video[0].filename}`;
    if (b.order !== undefined && b.order !== '') b.order = Number(b.order) || 0;
    if (b.active !== undefined && b.active !== '') b.active = b.active === 'true' || b.active === true;
    const banner = await Banner.create(b);
    res.status(201).json(banner);
  } catch (e) {
    next(e);
  }
});

r.put('/:id', protect, uploadMedia.fields([{ name: 'image', maxCount: 1 }, { name: 'video', maxCount: 1 }]), async (req, res, next) => {
  try {
    const b = { ...req.body };
    if (req.files?.image?.[0]) b.image = `/uploads/banners/${req.files.image[0].filename}`;
    if (req.files?.video?.[0]) b.video = `/uploads/banners/${req.files.video[0].filename}`;
    if (b.order !== undefined && b.order !== '') b.order = Number(b.order) || 0;
    if (b.active !== undefined && b.active !== '') b.active = b.active === 'true' || b.active === true;
    const banner = await Banner.findByIdAndUpdate(req.params.id, b, {
      new: true,
      runValidators: true,
    });
    if (!banner) return res.status(404).json({ message: 'Banner not found' });
    res.json(banner);
  } catch (e) {
    next(e);
  }
});

r.delete('/:id', protect, remove(Banner));

export default r;

