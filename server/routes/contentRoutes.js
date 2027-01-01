import { Router } from 'express';
import {
  getContent,
  listContent,
  upsertContent,
  deleteContent,
} from '../controllers/contentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const r = Router();
const aboutUpload = (req, res, next) => {
  req.params.folder = 'about';
  upload.single('image')(req, res, next);
};

r.get('/', listContent);
r.get('/:key', getContent);
r.put('/about', protect, aboutUpload, upsertContent);
r.post('/', protect, upsertContent);
r.put('/', protect, upsertContent);
r.put('/:key', protect, upsertContent);
r.delete('/:key', protect, deleteContent);

export default r;

