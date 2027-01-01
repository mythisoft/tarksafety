import User from '../models/User.js';

export const seedDatabase = async () => {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    await User.create({
      name: 'TARK Super Admin',
      email: 'superadmin@mythisoft.com',
      password: process.env.SUPERADMIN_PASSWORD || 'Admin@321',
      role: 'superadmin',
      department: 'Management',
    });
    console.log('Created default Super Admin user (superadmin@mythisoft.com)');
  }
};
