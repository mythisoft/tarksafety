import { Router } from 'express';
import Product from '../models/Product.js';
import {
  listProducts,
  adminListProducts,
  getProduct,
  createProduct,
  updateProduct,
} from '../controllers/productController.js';
import { remove } from '../controllers/crudController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const r = Router();
r.get('/', listProducts);
r.get('/admin/all', protect, adminListProducts);
r.get('/:id', getProduct);

const productUpload = upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'gallery', maxCount: 10 },
]);

r.post('/', protect, productUpload, createProduct);
r.put('/:id', protect, productUpload, updateProduct);
r.delete('/:id', protect, remove(Product));

export default r;

