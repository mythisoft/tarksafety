import mongoose from 'mongoose';
import Product from '../models/Product.js';
import slugify from 'slugify';

export async function listProducts(req, res, next) {
  try {
    const { category, industry, featured, search } = req.query;
    const filter = { active: true };
    if (category) filter.category = category;
    if (industry) filter.industries = industry;
    if (featured === 'true') filter.featured = true;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { shortDescription: { $regex: search, $options: 'i' } },
      ];
    }
    const products = await Product.find(filter)
      .populate('category industries')
      .sort({ featured: -1, createdAt: -1 });
    res.json(products);
  } catch (e) {
    next(e);
  }
}

export async function adminListProducts(req, res, next) {
  try {
    const products = await Product.find()
      .populate('category industries')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (e) {
    next(e);
  }
}

export async function getProduct(req, res, next) {
  try {
    const { id } = req.params;
    const isObjectId = mongoose.Types.ObjectId.isValid(id) && id.length === 24;
    const query = isObjectId ? { $or: [{ _id: id }, { slug: id }] } : { slug: id };
    const p = await Product.findOne(query).populate('category industries');
    if (!p) return res.status(404).json({ message: 'Product not found' });
    res.json(p);
  } catch (e) {
    next(e);
  }
}

export async function createProduct(req, res, next) {
  try {
    const body = { ...req.body };
    body.slug = body.slug || slugify(body.name, { lower: true, strict: true });
    for (const k of ['features', 'applications', 'standards', 'industries', 'gallery']) {
      if (typeof body[k] === 'string') {
        try {
          body[k] = JSON.parse(body[k]);
        } catch {
          body[k] = [];
        }
      }
    }
    if (req.files?.image?.[0]) {
      body.image = `/uploads/products/${req.files.image[0].filename}`;
    } else if (req.file) {
      body.image = `/uploads/products/${req.file.filename}`;
    }

    if (req.files?.gallery?.length) {
      const uploaded = req.files.gallery.map((f) => `/uploads/products/${f.filename}`);
      const existing = Array.isArray(body.gallery) ? body.gallery : [];
      body.gallery = [...existing, ...uploaded];
    }

    const newProduct = await Product.create(body);
    res.status(201).json(newProduct);
  } catch (e) {
    next(e);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const body = { ...req.body };
    if (body.slug === undefined && body.name) {
      body.slug = slugify(body.name, { lower: true, strict: true });
    }
    for (const k of ['features', 'applications', 'standards', 'industries', 'gallery']) {
      if (typeof body[k] === 'string') {
        try {
          body[k] = JSON.parse(body[k]);
        } catch {
          body[k] = [];
        }
      }
    }
    if (req.files?.image?.[0]) {
      body.image = `/uploads/products/${req.files.image[0].filename}`;
    } else if (req.file) {
      body.image = `/uploads/products/${req.file.filename}`;
    }

    if (req.files?.gallery?.length) {
      const uploaded = req.files.gallery.map((f) => `/uploads/products/${f.filename}`);
      const existing = Array.isArray(body.gallery) ? body.gallery : [];
      body.gallery = [...existing, ...uploaded];
    }

    const p = await Product.findByIdAndUpdate(req.params.id, body, {
      new: true,
      runValidators: true,
    });
    if (!p) return res.status(404).json({ message: 'Product not found' });
    res.json(p);
  } catch (e) {
    next(e);
  }
}
