import { Router } from 'express';
import Logo from '../models/Logo.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const filter = req.query.all === 'true' ? {} : { active: { $ne: false } };
    res.json(await Logo.find(filter).sort({ order: 1, createdAt: -1 }));
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Logo image is required' });
    const logo = await Logo.create({
      ...req.body,
      image: `/uploads/logos/${req.file.filename}`,
      order: req.body.order === '' ? 0 : Number(req.body.order) || 0,
      active: req.body.active === undefined ? true : req.body.active === 'true' || req.body.active === true,
    });
    res.status(201).json(logo);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', protect, upload.single('image'), async (req, res, next) => {
  try {
    const logo = await Logo.findById(req.params.id);
    if (!logo) return res.status(404).json({ message: 'Logo not found' });

    const updates = { ...req.body };
    if (req.file) updates.image = `/uploads/logos/${req.file.filename}`;
    if (updates.order !== undefined && updates.order !== '') updates.order = Number(updates.order) || 0;
    if (updates.active !== undefined && updates.active !== '') updates.active = updates.active === 'true' || updates.active === true;
    Object.assign(logo, updates);
    await logo.save();
    res.json(logo);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', protect, async (req, res, next) => {
  try {
    const logo = await Logo.findByIdAndDelete(req.params.id);
    if (!logo) return res.status(404).json({ message: 'Logo not found' });
    res.json({ message: 'Logo deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;