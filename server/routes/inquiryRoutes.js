import express from 'express';
import Inquiry, { INQUIRY_STATUSES } from '../models/Inquiry.js';
import { isDbConnected } from '../config/db.js';
import { fallbackStore } from '../utils/fallbackStore.js';
import { protect, requireRole } from '../middleware/auth.js';
import { notifyNewInquiry } from '../utils/notifyInquiry.js';

const router = express.Router();

const sanitizeText = (val = '') => String(val).replace(/[<>]/g, '').trim();

// POST /api/inquiries (Public Contact Form)
router.post('/', async (req, res) => {
  try {
    const name = sanitizeText(req.body.name);
    const email = sanitizeText(req.body.email).toLowerCase();
    const phone = sanitizeText(req.body.phone);
    const companyName = sanitizeText(req.body.companyName || req.body.company || '');
    const category = sanitizeText(
      req.body.category || req.body.categoryInterest || 'General Safety Enquiry'
    );
    const productName = sanitizeText(req.body.productName || '');
    const subject = sanitizeText(req.body.subject || '');
    const message = sanitizeText(req.body.message);

    if (!name || !email || !phone || !message) {
      return res
        .status(400)
        .json({ message: 'Full name, email, phone number, and message are required' });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }
    if (phone.replace(/[^\d]/g, '').length < 7) {
      return res.status(400).json({ message: 'Please provide a valid phone number' });
    }

    const payload = {
      name,
      email,
      phone,
      companyName,
      category,
      productName,
      subject,
      message,
      status: 'New',
      notes: '',
    };

    if (isDbConnected()) {
      const created = await Inquiry.create(payload);
      const notifications = await notifyNewInquiry(created);
      return res.status(201).json({
        message: 'Enquiry submitted successfully',
        inquiry: created,
        notifications,
      });
    }

    const created = {
      _id: `inq-${Date.now()}`,
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    fallbackStore.inquiries.unshift(created);
    const notifications = await notifyNewInquiry(created);
    return res.status(201).json({
      message: 'Enquiry submitted successfully',
      inquiry: created,
      notifications,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to submit enquiry', error: err.message });
  }
});

// GET /api/inquiries (Admin & Staff, supports ?search=&status=)
router.get('/', protect, requireRole('admin', 'staff'), async (req, res) => {
  try {
    const { search, status } = req.query;

    if (isDbConnected()) {
      const query = {};
      if (status && status !== 'All') query.status = status;
      if (search && search.trim()) {
        const s = search.trim();
        query.$or = [
          { name: { $regex: s, $options: 'i' } },
          { email: { $regex: s, $options: 'i' } },
          { phone: { $regex: s, $options: 'i' } },
        ];
      }
      const inquiries = await Inquiry.find(query).sort({ createdAt: -1 });
      return res.json(inquiries);
    }

    let list = [...fallbackStore.inquiries];
    if (status && status !== 'All') {
      list = list.filter((i) => i.status === status);
    }
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.email.toLowerCase().includes(q) ||
          i.phone.toLowerCase().includes(q)
      );
    }
    return res.json(list);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load enquiries', error: err.message });
  }
});

// GET /api/inquiries/:id (Admin & Staff)
router.get('/:id', protect, requireRole('admin', 'staff'), async (req, res) => {
  try {
    const { id } = req.params;
    const inquiry = isDbConnected()
      ? await Inquiry.findById(id)
      : fallbackStore.inquiries.find((i) => i._id === id);
    if (!inquiry) return res.status(404).json({ message: 'Enquiry not found' });
    return res.json(inquiry);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load enquiry', error: err.message });
  }
});

// PATCH /api/inquiries/:id (Admin & Staff)
router.patch('/:id', protect, requireRole('admin', 'staff'), async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    if (status !== undefined && !INQUIRY_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid enquiry status' });
    }

    const updates = {
      ...(status !== undefined ? { status } : {}),
      ...(notes !== undefined ? { notes: sanitizeText(notes) } : {}),
    };

    if (isDbConnected()) {
      const updated = await Inquiry.findByIdAndUpdate(id, updates, { new: true });
      if (!updated) return res.status(404).json({ message: 'Enquiry not found' });
      return res.json(updated);
    }

    const idx = fallbackStore.inquiries.findIndex((i) => i._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Enquiry not found' });
    fallbackStore.inquiries[idx] = {
      ...fallbackStore.inquiries[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return res.json(fallbackStore.inquiries[idx]);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update enquiry', error: err.message });
  }
});

// DELETE /api/inquiries/:id (Admin only)
router.delete('/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      const deleted = await Inquiry.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ message: 'Enquiry not found' });
      return res.json({ message: 'Enquiry deleted' });
    }
    const idx = fallbackStore.inquiries.findIndex((i) => i._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Enquiry not found' });
    fallbackStore.inquiries.splice(idx, 1);
    return res.json({ message: 'Enquiry deleted' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete enquiry', error: err.message });
  }
});

export default router;
