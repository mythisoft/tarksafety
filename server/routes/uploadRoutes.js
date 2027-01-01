import express from 'express';
import { protect, requireRole } from '../middleware/auth.js';
import { bannerUpload, handleUploadError } from '../middleware/upload.js';
import { uploadImageAsset } from '../config/cloudinary.js';

const router = express.Router();

// POST /api/upload (Admin & Super Admin) -> uploads image directly to Cloudinary
router.post(
  '/',
  protect,
  requireRole('admin'),
  bannerUpload.single('image'),
  handleUploadError,
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No image file provided' });
      }
      const folder = String(req.body?.folder || 'assets').replace(/[^a-z0-9-_]/gi, '') || 'assets';
      const asset = await uploadImageAsset(req.file, folder);
      return res.status(201).json(asset);
    } catch (err) {
      return res.status(500).json({ message: err.message || 'Cloudinary upload failed' });
    }
  }
);

export default router;
