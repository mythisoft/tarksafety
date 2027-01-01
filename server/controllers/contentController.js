import WebsiteContent from '../models/WebsiteContent.js';

export async function getContent(req, res, next) {
  try {
    const c = await WebsiteContent.findOne({ key: req.params.key });
    if (!c) return res.status(404).json({ message: 'Content not found' });
    res.json(c);
  } catch (e) {
    next(e);
  }
}

export async function listContent(req, res, next) {
  try {
    const items = await WebsiteContent.find().sort({ key: 1 });
    res.json(items);
  } catch (e) {
    next(e);
  }
}

export async function upsertContent(req, res, next) {
  try {
    const key = req.body.key || req.params.key;
    if (!key) {
      return res.status(400).json({ message: 'Content key is required' });
    }

    const payload = { ...req.body, key };
    if (req.file) payload.image = `/uploads/about/${req.file.filename}`;
    for (const field of ['items', 'pillars']) {
      if (typeof payload[field] === 'string') {
        try {
          payload[field] = JSON.parse(payload[field]);
        } catch {
          payload[field] = [];
        }
      }
    }
    const c = await WebsiteContent.findOneAndUpdate(
      { key },
      { $set: payload },
      { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
    );
    res.json(c);
  } catch (e) {
    next(e);
  }
}

export async function deleteContent(req, res, next) {
  try {
    const key = req.params.key;
    const c = await WebsiteContent.findOneAndDelete({ key });
    if (!c) return res.status(404).json({ message: 'Content not found' });
    res.json({ message: `Content for '${key}' deleted successfully`, key });
  } catch (e) {
    next(e);
  }
}

