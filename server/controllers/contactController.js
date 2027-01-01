import ContactMessage from '../models/ContactMessage.js';

export async function createContact(req, res, next) {
  try {
    const m = await ContactMessage.create(req.body);
    res.status(201).json({ message: 'Thanks. Your message has been received.', id: m._id });
  } catch (e) {
    next(e);
  }
}

export async function listContacts(req, res, next) {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (e) {
    next(e);
  }
}

export async function updateContact(req, res, next) {
  try {
    const m = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!m) return res.status(404).json({ message: 'Message not found' });
    res.json(m);
  } catch (e) {
    next(e);
  }
}

export async function deleteContact(req, res, next) {
  try {
    const m = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!m) return res.status(404).json({ message: 'Message not found' });
    res.json({ message: 'Deleted successfully' });
  } catch (e) {
    next(e);
  }
}
