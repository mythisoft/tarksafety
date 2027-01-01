import express from 'express';
import { protect, requireRole } from '../middleware/auth.js';
import { bannerUpload, handleUploadError } from '../middleware/upload.js';
import {
  changePartnerStatus,
  createPartnerBrand,
  deletePartnerBrand,
  getActivePartnerBrands,
  getAdminPartnerBrands,
  reorderPartnerBrands,
  updatePartnerBrand,
} from '../controllers/partnerController.js';

const router = express.Router();

// Public endpoint: active partner brands sorted by displayOrder
router.get('/', getActivePartnerBrands);

// Admin-only endpoints
router.get('/admin', protect, requireRole('admin'), getAdminPartnerBrands);
router.post(
  '/',
  protect,
  requireRole('admin'),
  bannerUpload.single('logo'),
  handleUploadError,
  createPartnerBrand
);
router.patch('/reorder', protect, requireRole('admin'), reorderPartnerBrands);
router.patch('/:id/status', protect, requireRole('admin'), changePartnerStatus);
router.put(
  '/:id',
  protect,
  requireRole('admin'),
  bannerUpload.single('logo'),
  handleUploadError,
  updatePartnerBrand
);
router.delete('/:id', protect, requireRole('admin'), deletePartnerBrand);

export default router;
