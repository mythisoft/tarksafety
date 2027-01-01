import { Router } from 'express';
import {
  createContact,
  listContacts,
  updateContact,
  deleteContact,
} from '../controllers/contactController.js';
import { protect } from '../middleware/authMiddleware.js';

const r = Router();
r.post('/', createContact);
r.get('/', protect, listContacts);
r.patch('/:id', protect, updateContact);
r.delete('/:id', protect, deleteContact);

export default r;
