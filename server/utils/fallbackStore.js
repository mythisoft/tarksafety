import bcrypt from 'bcryptjs';
import {
  DEFAULT_SETTINGS,
  DEFAULT_ABOUT,
} from '../seed/defaultData.js';

const adminHash = bcrypt.hashSync('Admin@123', 10);
const staffHash = bcrypt.hashSync('Staff@123', 10);

export const fallbackStore = {
  banners: [],
  partners: [],
  about: structuredClone(DEFAULT_ABOUT),
  categories: [],
  products: [],
  testimonials: [],
  inquiries: [],
  users: [
    {
      _id: 'user-admin-1',
      name: 'TARK Administrator',
      email: 'admin@tarksafety.com',
      password: adminHash,
      role: 'admin',
      department: 'Management',
      isActive: true,
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'user-staff-1',
      name: 'TARK Safety Staff',
      email: 'staff@tarksafety.com',
      password: staffHash,
      role: 'staff',
      department: 'Customer Support',
      isActive: true,
      createdAt: new Date().toISOString(),
    },
  ],
  settings: structuredClone(DEFAULT_SETTINGS),
};

export const slugify = (text = '') =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
