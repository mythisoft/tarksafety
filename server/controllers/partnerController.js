import Partner from '../models/Partner.js';
import { deleteImageAsset, uploadImageAsset } from '../config/cloudinary.js';

// GET /api/partner-brands (Public — returns only active brands sorted by displayOrder)
export const getActivePartnerBrands = async (req, res) => {
  try {
    const list = await Partner.find({
      $or: [{ status: 'active' }, { status: { $exists: false }, isActive: true }],
    }).sort({
      displayOrder: 1,
      createdAt: 1,
    });
    return res.json(list);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load partner brands', error: err.message });
  }
};

// GET /api/partner-brands/admin (Admin only)
export const getAdminPartnerBrands = async (req, res) => {
  try {
    const list = await Partner.find().sort({ displayOrder: 1, createdAt: 1 });
    return res.json(list);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load partner brands', error: err.message });
  }
};

// POST /api/partner-brands (Admin only)
export const createPartnerBrand = async (req, res) => {
  try {
    const { name, websiteUrl, displayOrder, status, logoUrl } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Brand Name is required' });
    }

    let logoAsset = { url: logoUrl || '', publicId: '' };
    if (req.file) {
      logoAsset = await uploadImageAsset(req.file, 'partners', 'partner');
    }

    if (!logoAsset.url) {
      return res.status(400).json({ message: 'Brand Logo is required' });
    }

    const payload = {
      name: name.trim(),
      logo: logoAsset,
      websiteUrl: (websiteUrl || '').trim(),
      displayOrder: Number(displayOrder) || 1,
      status: status === 'inactive' ? 'inactive' : 'active',
    };

    const created = await Partner.create(payload);
    return res.status(201).json(created);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create partner brand', error: err.message });
  }
};

// PUT /api/partner-brands/:id (Admin only)
export const updatePartnerBrand = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await Partner.findById(id);

    if (!existing) {
      return res.status(404).json({ message: 'Partner brand not found' });
    }

    const { name, websiteUrl, displayOrder, status, logoUrl } = req.body;
    let logoAsset = existing.logo;

    if (req.file) {
      const uploaded = await uploadImageAsset(req.file, 'partners', 'partner');
      await deleteImageAsset(existing.logo);
      logoAsset = uploaded;
    } else if (logoUrl !== undefined && logoUrl !== existing.logo?.url) {
      logoAsset = { url: logoUrl, publicId: '' };
    }

    const updates = {
      ...(name !== undefined ? { name: name.trim() } : {}),
      ...(websiteUrl !== undefined ? { websiteUrl: websiteUrl.trim() } : {}),
      ...(displayOrder !== undefined ? { displayOrder: Number(displayOrder) } : {}),
      ...(status !== undefined ? { status: status === 'inactive' ? 'inactive' : 'active' } : {}),
      logo: logoAsset,
    };

    const updated = await Partner.findByIdAndUpdate(id, updates, { new: true });
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update partner brand', error: err.message });
  }
};

// PATCH /api/partner-brands/:id/status (Admin only)
export const changePartnerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!['active', 'inactive'].includes(status)) {
      return res.status(400).json({ message: 'Status must be active or inactive' });
    }

    const updated = await Partner.findByIdAndUpdate(id, { status }, { new: true });
    if (!updated) return res.status(404).json({ message: 'Partner brand not found' });
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update status', error: err.message });
  }
};

// PATCH /api/partner-brands/reorder (Admin only)
export const reorderPartnerBrands = async (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return res.status(400).json({ message: 'orderedIds array is required' });
    }

    await Promise.all(
      orderedIds.map((partnerId, index) =>
        Partner.findByIdAndUpdate(partnerId, { displayOrder: index + 1 })
      )
    );
    return res.json({ message: 'Partner brands reordered' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to reorder partner brands', error: err.message });
  }
};

// DELETE /api/partner-brands/:id (Admin only)
export const deletePartnerBrand = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Partner.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Partner brand not found' });
    await deleteImageAsset(deleted.logo);
    return res.json({ message: 'Partner brand deleted' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete partner brand', error: err.message });
  }
};
