import express from 'express';
import { protect, requireRole } from '../middleware/auth.js';
import { bannerUpload, handleUploadError } from '../middleware/upload.js';
import {
  changeBannerStatus,
  createBanner,
  deleteBanner,
  duplicateBanner,
  getActiveBanners,
  getAdminBanners,
  reorderBanners,
  updateBanner,
} from '../controllers/bannerController.js';

const router = express.Router();

const uploadFields = bannerUpload.fields([
  { name: 'desktopImage', maxCount: 1 },
  { name: 'mobileImage', maxCount: 1 },
]);

// Public endpoint: GET /api/banners?page=home|catalogue|about|contact
router.get('/', getActiveBanners);
router.get('/active', getActiveBanners);

// Admin-only endpoints
router.get('/admin', protect, requireRole('admin'), getAdminBanners);
router.post('/', protect, requireRole('admin'), uploadFields, handleUploadError, createBanner);
router.patch('/reorder', protect, requireRole('admin'), reorderBanners);
router.post('/:id/duplicate', protect, requireRole('admin'), duplicateBanner);
router.patch('/:id/status', protect, requireRole('admin'), changeBannerStatus);
router.put('/:id', protect, requireRole('admin'), uploadFields, handleUploadError, updateBanner);
router.delete('/:id', protect, requireRole('admin'), deleteBanner);

export default router;
