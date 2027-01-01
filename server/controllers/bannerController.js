import Banner, { BANNER_PAGES } from '../models/Banner.js';
import { isDbConnected } from '../config/db.js';
import { fallbackStore } from '../utils/fallbackStore.js';
import { deleteBannerImage, uploadBannerImage } from '../config/cloudinary.js';

const parseDateOrNull = (val) => {
  if (!val || val === 'null' || val === '') return null;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? null : d;
};

const isWithinSchedule = (banner, now) => {
  const startOk = !banner.startDate || new Date(banner.startDate) <= now;
  const endOk = !banner.endDate || new Date(banner.endDate) >= now;
  return startOk && endOk;
};

const computeBannerStats = (banners, now = new Date()) => {
  let active = 0;
  let inactive = 0;
  let scheduled = 0;

  for (const b of banners) {
    if (b.status !== 'active') {
      inactive += 1;
    } else if (b.startDate && new Date(b.startDate) > now) {
      scheduled += 1;
    } else if (b.endDate && new Date(b.endDate) < now) {
      inactive += 1;
    } else {
      active += 1;
    }
  }

  return {
    total: banners.length,
    active,
    inactive,
    scheduled,
  };
};

// GET /api/banners?page=home|catalogue|about|contact (Public active & scheduled banners)
export const getActiveBanners = async (req, res) => {
  try {
    const { page } = req.query;
    const now = new Date();

    if (page && !BANNER_PAGES.includes(page)) {
      return res.status(400).json({ message: 'Invalid page parameter' });
    }

    if (isDbConnected()) {
      const query = {
        status: 'active',
        ...(page ? { page } : {}),
        $and: [
          { $or: [{ startDate: null }, { startDate: { $lte: now } }] },
          { $or: [{ endDate: null }, { endDate: { $gte: now } }] },
        ],
      };
      const banners = await Banner.find(query).sort({ displayOrder: 1, createdAt: 1 });
      return res.json(banners);
    }

    const active = fallbackStore.banners
      .filter(
        (b) =>
          b.status === 'active' &&
          (!page || b.page === page) &&
          isWithinSchedule(b, now)
      )
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    return res.json(active);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load active banners', error: err.message });
  }
};

// GET /api/banners/admin?page=&status=&search= (Admin only)
export const getAdminBanners = async (req, res) => {
  try {
    const { page, status, search } = req.query;
    const now = new Date();

    let allBanners;
    if (isDbConnected()) {
      const baseQuery = page && BANNER_PAGES.includes(page) ? { page } : {};
      allBanners = await Banner.find(baseQuery).sort({ displayOrder: 1, createdAt: 1 });
    } else {
      allBanners = [...fallbackStore.banners]
        .filter((b) => !page || !BANNER_PAGES.includes(page) || b.page === page)
        .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    }

    const stats = computeBannerStats(allBanners, now);

    let filtered = allBanners;
    if (status === 'active') {
      filtered = filtered.filter((b) => b.status === 'active' && isWithinSchedule(b, now));
    } else if (status === 'inactive') {
      filtered = filtered.filter(
        (b) => b.status === 'inactive' || (b.endDate && new Date(b.endDate) < now)
      );
    } else if (status === 'scheduled') {
      filtered = filtered.filter(
        (b) => b.status === 'active' && b.startDate && new Date(b.startDate) > now
      );
    }

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter(
        (b) =>
          (b.name || '').toLowerCase().includes(q) ||
          (b.heading || '').toLowerCase().includes(q) ||
          (b.subtitle || '').toLowerCase().includes(q)
      );
    }

    return res.json({
      banners: filtered,
      stats,
      serverTime: now.toISOString(),
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load banners', error: err.message });
  }
};

// POST /api/banners (Admin only)
export const createBanner = async (req, res) => {
  try {
    const {
      name,
      page,
      heading,
      highlightedHeading,
      subtitle,
      description,
      buttonEnabled,
      buttonText,
      buttonUrl,
      buttonStyle,
      textAlignment,
      textColor,
      overlayOpacity,
      desktopPosition,
      mobilePosition,
      displayOrder,
      slideDurationSeconds,
      status,
      startDate,
      endDate,
      desktopImageUrl,
      mobileImageUrl,
    } = req.body;

    if (!heading || !heading.trim()) {
      return res.status(400).json({ message: 'Main heading is required' });
    }

    const targetPage = BANNER_PAGES.includes(page) ? page : 'home';
    const parsedStart = parseDateOrNull(startDate);
    const parsedEnd = parseDateOrNull(endDate);
    if (parsedStart && parsedEnd && parsedEnd <= parsedStart) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    const desktopFile = req.files?.desktopImage?.[0];
    const mobileFile = req.files?.mobileImage?.[0];

    let desktopAsset = desktopImageUrl?.trim() ? { url: desktopImageUrl.trim(), publicId: '' } : null;
    let mobileAsset = mobileImageUrl?.trim()
      ? { url: mobileImageUrl.trim(), publicId: '' }
      : { url: '', publicId: '' };

    if (desktopFile) desktopAsset = await uploadBannerImage(desktopFile, 'desktop');
    if (mobileFile) mobileAsset = await uploadBannerImage(mobileFile, 'mobile');

    if (!desktopAsset?.url) {
      return res.status(400).json({ message: 'Desktop banner image (Cloudinary upload or URL) is required' });
    }

    const payload = {
      name: (name || heading).trim(),
      page: targetPage,
      heading: heading.trim(),
      highlightedHeading: (highlightedHeading || '').trim(),
      subtitle: (subtitle || '').trim(),
      description: (description || '').trim(),
      desktopImage: desktopAsset,
      mobileImage: mobileAsset,
      buttonEnabled: buttonEnabled === undefined ? true : String(buttonEnabled) !== 'false',
      buttonText: (buttonText || 'Browse Catalogue').trim(),
      buttonUrl: (buttonUrl || '/catalogue').trim(),
      buttonStyle: ['yellow', 'green', 'outline'].includes(buttonStyle) ? buttonStyle : 'yellow',
      textAlignment: ['left', 'center', 'right'].includes(textAlignment) ? textAlignment : 'left',
      textColor: (textColor || '#FFFFFF').trim(),
      overlayOpacity: Math.min(95, Math.max(0, Number(overlayOpacity ?? 75))),
      desktopPosition: (desktopPosition || 'center right').trim(),
      mobilePosition: (mobilePosition || 'center center').trim(),
      displayOrder: Number(displayOrder) || 1,
      slideDurationSeconds: Math.min(60, Math.max(1, Number(slideDurationSeconds) || 5)),
      status: status === 'inactive' ? 'inactive' : 'active',
      startDate: parsedStart,
      endDate: parsedEnd,
    };

    if (isDbConnected()) {
      const created = await Banner.create(payload);
      return res.status(201).json(created);
    }

    const created = {
      _id: `banner-${Date.now()}`,
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    fallbackStore.banners.push(created);
    return res.status(201).json(created);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create banner', error: err.message });
  }
};

// PUT /api/banners/:id (Admin only)
export const updateBanner = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = isDbConnected()
      ? await Banner.findById(id)
      : fallbackStore.banners.find((b) => b._id === id);

    if (!existing) {
      return res.status(404).json({ message: 'Banner not found' });
    }

    const {
      name,
      page,
      heading,
      highlightedHeading,
      subtitle,
      description,
      buttonEnabled,
      buttonText,
      buttonUrl,
      buttonStyle,
      textAlignment,
      textColor,
      overlayOpacity,
      desktopPosition,
      mobilePosition,
      displayOrder,
      slideDurationSeconds,
      status,
      startDate,
      endDate,
      desktopImageUrl,
      mobileImageUrl,
    } = req.body;

    const parsedStart = startDate !== undefined ? parseDateOrNull(startDate) : existing.startDate;
    const parsedEnd = endDate !== undefined ? parseDateOrNull(endDate) : existing.endDate;
    if (parsedStart && parsedEnd && new Date(parsedEnd) <= new Date(parsedStart)) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    const desktopFile = req.files?.desktopImage?.[0];
    const mobileFile = req.files?.mobileImage?.[0];

    let desktopAsset = existing.desktopImage;
    let mobileAsset = existing.mobileImage;

    if (desktopFile) {
      const uploaded = await uploadBannerImage(desktopFile, 'desktop');
      await deleteBannerImage(existing.desktopImage);
      desktopAsset = uploaded;
    } else if (desktopImageUrl !== undefined && desktopImageUrl !== existing.desktopImage?.url) {
      desktopAsset = { url: desktopImageUrl, publicId: '' };
    }

    if (mobileFile) {
      const uploaded = await uploadBannerImage(mobileFile, 'mobile');
      await deleteBannerImage(existing.mobileImage);
      mobileAsset = uploaded;
    } else if (mobileImageUrl !== undefined && mobileImageUrl !== existing.mobileImage?.url) {
      mobileAsset = { url: mobileImageUrl, publicId: '' };
    }

    const updates = {
      ...(name !== undefined ? { name: name.trim() } : {}),
      ...(page && BANNER_PAGES.includes(page) ? { page } : {}),
      ...(heading !== undefined ? { heading: heading.trim() } : {}),
      ...(highlightedHeading !== undefined
        ? { highlightedHeading: highlightedHeading.trim() }
        : {}),
      ...(subtitle !== undefined ? { subtitle: subtitle.trim() } : {}),
      ...(description !== undefined ? { description: description.trim() } : {}),
      ...(buttonEnabled !== undefined
        ? { buttonEnabled: String(buttonEnabled) !== 'false' }
        : {}),
      ...(buttonText !== undefined ? { buttonText: buttonText.trim() } : {}),
      ...(buttonUrl !== undefined ? { buttonUrl: buttonUrl.trim() } : {}),
      ...(buttonStyle && ['yellow', 'green', 'outline'].includes(buttonStyle)
        ? { buttonStyle }
        : {}),
      ...(textAlignment && ['left', 'center', 'right'].includes(textAlignment)
        ? { textAlignment }
        : {}),
      ...(textColor !== undefined ? { textColor: textColor.trim() } : {}),
      ...(overlayOpacity !== undefined
        ? { overlayOpacity: Math.min(95, Math.max(0, Number(overlayOpacity))) }
        : {}),
      ...(desktopPosition !== undefined ? { desktopPosition: desktopPosition.trim() } : {}),
      ...(mobilePosition !== undefined ? { mobilePosition: mobilePosition.trim() } : {}),
      ...(displayOrder !== undefined ? { displayOrder: Number(displayOrder) } : {}),
      ...(slideDurationSeconds !== undefined
        ? { slideDurationSeconds: Math.min(60, Math.max(1, Number(slideDurationSeconds) || 5)) }
        : {}),
      ...(status !== undefined ? { status: status === 'inactive' ? 'inactive' : 'active' } : {}),
      startDate: parsedStart,
      endDate: parsedEnd,
      desktopImage: desktopAsset,
      mobileImage: mobileAsset,
    };

    if (isDbConnected()) {
      const updated = await Banner.findByIdAndUpdate(id, updates, { new: true });
      return res.json(updated);
    }

    const idx = fallbackStore.banners.findIndex((b) => b._id === id);
    fallbackStore.banners[idx] = {
      ...fallbackStore.banners[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return res.json(fallbackStore.banners[idx]);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update banner', error: err.message });
  }
};

// PATCH /api/banners/:id/status (Admin only)
export const changeBannerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!['active', 'inactive'].includes(status)) {
      return res.status(400).json({ message: 'Status must be active or inactive' });
    }

    if (isDbConnected()) {
      const updated = await Banner.findByIdAndUpdate(id, { status }, { new: true });
      if (!updated) return res.status(404).json({ message: 'Banner not found' });
      return res.json(updated);
    }

    const idx = fallbackStore.banners.findIndex((b) => b._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Banner not found' });
    fallbackStore.banners[idx].status = status;
    fallbackStore.banners[idx].updatedAt = new Date().toISOString();
    return res.json(fallbackStore.banners[idx]);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to change banner status', error: err.message });
  }
};

// PATCH /api/banners/reorder (Admin only)
export const reorderBanners = async (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return res.status(400).json({ message: 'orderedIds array is required' });
    }

    if (isDbConnected()) {
      await Promise.all(
        orderedIds.map((bannerId, index) =>
          Banner.findByIdAndUpdate(bannerId, { displayOrder: index + 1 })
        )
      );
      return res.json({ message: 'Banners reordered' });
    }

    orderedIds.forEach((bannerId, index) => {
      const target = fallbackStore.banners.find((b) => b._id === bannerId);
      if (target) target.displayOrder = index + 1;
    });
    return res.json({ message: 'Banners reordered' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to reorder banners', error: err.message });
  }
};

// POST /api/banners/:id/duplicate (Admin only)
export const duplicateBanner = async (req, res) => {
  try {
    const { id } = req.params;
    const source = isDbConnected()
      ? await Banner.findById(id)
      : fallbackStore.banners.find((b) => b._id === id);

    if (!source) return res.status(404).json({ message: 'Banner not found' });

    const baseCopy = {
      name: `${source.name || source.heading} (Copy)`,
      page: source.page || 'home',
      heading: source.heading,
      highlightedHeading: source.highlightedHeading || '',
      subtitle: source.subtitle || '',
      description: source.description || '',
      desktopImage: { url: source.desktopImage?.url || '', publicId: '' },
      mobileImage: { url: source.mobileImage?.url || '', publicId: '' },
      buttonEnabled: source.buttonEnabled !== false,
      buttonText: source.buttonText || 'Browse Catalogue',
      buttonUrl: source.buttonUrl || '/catalogue',
      buttonStyle: source.buttonStyle || 'yellow',
      textAlignment: source.textAlignment || 'left',
      textColor: source.textColor || '#FFFFFF',
      overlayOpacity: source.overlayOpacity ?? 75,
      desktopPosition: source.desktopPosition || 'center right',
      mobilePosition: source.mobilePosition || 'center center',
      status: 'inactive',
      startDate: source.startDate,
      endDate: source.endDate,
    };

    if (isDbConnected()) {
      const count = await Banner.countDocuments({ page: baseCopy.page });
      const copy = await Banner.create({ ...baseCopy, displayOrder: count + 1 });
      return res.status(201).json(copy);
    }

    const copy = {
      _id: `banner-${Date.now()}`,
      ...baseCopy,
      displayOrder: fallbackStore.banners.filter((b) => b.page === baseCopy.page).length + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    fallbackStore.banners.push(copy);
    return res.status(201).json(copy);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to duplicate banner', error: err.message });
  }
};

// DELETE /api/banners/:id (Admin only)
export const deleteBanner = async (req, res) => {
  try {
    const { id } = req.params;

    if (isDbConnected()) {
      const deleted = await Banner.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ message: 'Banner not found' });
      await deleteBannerImage(deleted.desktopImage);
      await deleteBannerImage(deleted.mobileImage);
      return res.json({ message: 'Banner deleted' });
    }

    const idx = fallbackStore.banners.findIndex((b) => b._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Banner not found' });
    const [removed] = fallbackStore.banners.splice(idx, 1);
    await deleteBannerImage(removed.desktopImage);
    await deleteBannerImage(removed.mobileImage);
    return res.json({ message: 'Banner deleted' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete banner', error: err.message });
  }
};
