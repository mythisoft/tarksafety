import express from 'express';
import jwt from 'jsonwebtoken';
import SiteSetting from '../models/SiteSetting.js';
import { isDbConnected } from '../config/db.js';
import { fallbackStore } from '../utils/fallbackStore.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

function isAdminRequest(req) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) return false;
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'tark_safety_super_secret_key_2026'
    );
    return decoded?.role === 'admin' || decoded?.role === 'superadmin';
  } catch {
    return false;
  }
}

function sanitizeSettingsResponse(doc, includeSecrets) {
  const obj = doc && typeof doc.toObject === 'function' ? doc.toObject() : { ...(doc || {}) };
  if (!includeSecrets) {
    delete obj.callmebotApiKey;
  }
  return obj;
}

// GET /api/settings
router.get('/', async (req, res) => {
  try {
    const includeSecrets = isAdminRequest(req);
    if (isDbConnected()) {
      let settings = await SiteSetting.findOne({ key: 'default' });
      if (!settings) settings = await SiteSetting.create({ key: 'default' });
      return res.json(sanitizeSettingsResponse(settings, includeSecrets));
    }
    return res.json(sanitizeSettingsResponse(fallbackStore.settings, includeSecrets));
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load settings', error: err.message });
  }
});

// PUT /api/settings (Admin)
router.put('/', protect, requireRole('admin'), async (req, res) => {
  try {
    if (isDbConnected()) {
      const updated = await SiteSetting.findOneAndUpdate(
        { key: 'default' },
        { $set: { ...req.body, key: 'default' } },
        { new: true, upsert: true }
      );
      return res.json(updated);
    }
    fallbackStore.settings = { ...fallbackStore.settings, ...req.body };
    return res.json(fallbackStore.settings);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update settings', error: err.message });
  }
});

export default router;
