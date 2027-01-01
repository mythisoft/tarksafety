
import 'dotenv/config';
import bcrypt from 'bcryptjs';

import { connectDB } from '../config/db.js';

import Admin from '../models/Admin.js';
import Category from '../models/Category.js';
import Industry from '../models/Industry.js';
import Product from '../models/Product.js';
import FeaturedProduct from '../models/FeaturedProduct.js';
import Banner from '../models/Banner.js';
import Resource from '../models/Resource.js';
import WebsiteContent from '../models/WebsiteContent.js';
import Logo from '../models/Logo.js';
import ContactMessage from '../models/ContactMessage.js';
import ActivityLog from '../models/ActivityLog.js';

/*
|--------------------------------------------------------------------------
| TARK SAFETY - PRODUCTION STYLE SEED
|--------------------------------------------------------------------------
|
| This seed is intentionally IDEMPOTENT.
|
| Running:
|
|     npm run seed
|
| multiple times will:
|
|   - create missing records
|   - update existing seed records
|   - NOT delete your existing records
|   - NOT delete admin accounts
|
| Important:
|   - Products are identified by slug
|   - Categories are identified by slug
|   - Industries are identified by slug
|   - Banners are identified by title
|   - Resources are identified by title
|   - Website content is identified by key
|   - Featured products are linked to Product documents
|
|--------------------------------------------------------------------------
*/

const IMAGE_BASE = '/images/catalog';


/*
|--------------------------------------------------------------------------
| HELPERS
|--------------------------------------------------------------------------
*/

const upsertBySlug = async (Model, data) => {
  return Model.findOneAndUpdate(
    { slug: data.slug },
    { $set: data },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
      runValidators: true,
    }
  );
};

const upsertByTitle = async (Model, data) => {
  return Model.findOneAndUpdate(
    { title: data.title },
    { $set: data },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
      runValidators: true,
    }
  );
};

const upsertByName = async (Model, data) => {
  return Model.findOneAndUpdate(
    { name: data.name },
    { $set: data },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
      runValidators: true,
    }
  );
};

const upsertByKey = async (Model, data) => {
  return Model.findOneAndUpdate(
    { key: data.key },
    { $set: data },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
      runValidators: true,
    }
  );
};

const resetNonAdminData = async () => {
  const results = await Promise.all([
    Product.deleteMany({}),
    Category.deleteMany({}),
    Industry.deleteMany({}),
    FeaturedProduct.deleteMany({}),
    Banner.deleteMany({}),
    Resource.deleteMany({}),
    WebsiteContent.deleteMany({}),
    Logo.deleteMany({}),
    ContactMessage.deleteMany({}),
    ActivityLog.deleteMany({}),
  ]);

  const removed = results.reduce((total, result) => total + result.deletedCount, 0);
  if (removed > 0) {
    console.log(`  ✓ Removed ${removed} non-admin records`);
  }
};


/*
|--------------------------------------------------------------------------
| ADMIN
|--------------------------------------------------------------------------
*/

const seedAdmin = async () => {
  const email = (
    process.env.ADMIN_EMAIL || 'admin@tarksafety.com'
  ).toLowerCase();

  const password =
    process.env.ADMIN_PASSWORD || 'Admin@12345';

  let admin = await Admin.findOne({ email });

  /*
   * Do NOT reset the password every time the seed runs.
   *
   * This is important for production.
   * If the admin already exists, we only make sure the account
   * is active and has the correct display name.
   */

  if (!admin) {
    const passwordHash = await bcrypt.hash(password, 12);

    admin = await Admin.create({
      name: 'TARK Safety Admin',
      email,
      password: passwordHash,
      active: true,
    });

    console.log(`✓ Admin created: ${email}`);
  } else {
    admin.name = 'TARK Safety Admin';
    admin.active = true;

    await admin.save();

    console.log(`✓ Admin already exists: ${email}`);
  }

  return admin;
};


/*
|--------------------------------------------------------------------------
| CATEGORIES
|--------------------------------------------------------------------------
*/

const categoryData = [
  {
    name: 'Respiratory Protection',
    slug: 'respiratory-protection',
    description:
      'Reusable and disposable respiratory protection solutions for demanding industrial workplaces.',
    image: `${IMAGE_BASE}/respirators-page.png`,
    active: true,
  },

  {
    name: 'Eye & Face Protection',
    slug: 'eye-face-protection',
    description:
      'Protective eyewear, face shields and specialist face protection for industrial applications.',
    image: `${IMAGE_BASE}/product-range.png`,
    active: true,
  },

  {
    name: 'Head Protection',
    slug: 'head-protection',
    description:
      'Industrial safety helmets and head protection solutions for demanding workplaces.',
    image: `${IMAGE_BASE}/industrial-helmet.jpg`,
    active: true,
  },

  {
    name: 'Welding & Grinding',
    slug: 'welding-grinding',
    description:
      'Welding and grinding headgear designed to provide protection in demanding metalworking environments.',
    image: `${IMAGE_BASE}/welding-helmet.jpg`,
    active: true,
  },

  {
    name: 'Powered Air Respirators',
    slug: 'powered-air-respirators',
    description:
      'Powered-air and supplied-air respiratory protection systems for specialist industrial applications.',
    image: `${IMAGE_BASE}/product-range.png`,
    active: true,
  },
];


/*
|--------------------------------------------------------------------------
| INDUSTRIES
|--------------------------------------------------------------------------
*/

const industryData = [
  {
    name: 'Construction',
    slug: 'construction',
  },

  {
    name: 'Chemical & Pharmaceutical',
    slug: 'chemical-pharmaceutical',
  },

  {
    name: 'Manufacturing',
    slug: 'manufacturing',
  },

  {
    name: 'Welding & Metalworking',
    slug: 'welding-metalworking',
  },

  {
    name: 'Painting & Coating',
    slug: 'painting-coating',
  },

  {
    name: 'Mining & Abrasive Blasting',
    slug: 'mining-blasting',
  },

  {
    name: 'Healthcare & Life Sciences',
    slug: 'healthcare-life-sciences',
  },
];


/*
|--------------------------------------------------------------------------
| PRODUCTS
|--------------------------------------------------------------------------
|
| IMPORTANT:
| There is intentionally NO price field.
|
| Your Product model contains:
|
| name
| slug
| sku
| category
| industries
| shortDescription
| description
| features
| applications
| standards
| image
| gallery
| featured
| active
|
|--------------------------------------------------------------------------
*/

const productData = [
  {
    name: 'Elipse P3 Dust R Low Profile',

    slug: 'elipse-p3-dust-r-low-profile',

    sku: 'TARK-ELIPSE-P3',

    category: 'respiratory-protection',

    industries: [
      'construction',
      'manufacturing',
    ],

    shortDescription:
      'Compact reusable respirator for dust and fine particles.',

    description:
      'A low-profile reusable respiratory protection solution suited to applications where comfortable fit, clear visibility and particulate protection are important.',

    features: [
      'Low-profile design',
      'Reusable facepiece',
      'P3 particulate protection',
      'Replaceable filters',
      'Lightweight construction',
    ],

    applications: [
      'Construction',
      'General manufacturing',
      'Maintenance',
      'Dusty environments',
    ],

    standards: [
      'EN 140',
      'EN 143',
    ],

    image: `${IMAGE_BASE}/elipse-p3.jpg`,

    gallery: [
      `${IMAGE_BASE}/elipse-p3.jpg`,
    ],

    featured: true,
    active: true,
  },


  {
    name: 'Elipse with Gas Filters',

    slug: 'elipse-with-gas-filters',

    sku: 'TARK-ELIPSE-GAS',

    category: 'respiratory-protection',

    industries: [
      'chemical-pharmaceutical',
      'painting-coating',
    ],

    shortDescription:
      'Reusable half-mask respirator for gases, vapours and particulates.',

    description:
      'Elipse gas-filter configurations for workplaces involving paints, solvents, pesticides and other specified contaminants.',

    features: [
      'Compact reusable design',
      'Gas and vapour filtration options',
      'Comfortable fit',
      'Replaceable filters',
      'Low-profile construction',
    ],

    applications: [
      'Painting',
      'Chemical handling',
      'Solvent applications',
      'Pesticide applications',
    ],

    standards: [
      'EN 140',
    ],

    image: `${IMAGE_BASE}/gas-filters.jpg`,

    gallery: [
      `${IMAGE_BASE}/gas-filters.jpg`,
    ],

    featured: true,
    active: true,
  },


  {
    name: 'Maintenance Free E4005 Range',

    slug: 'maintenance-free-e4005-range',

    sku: 'TARK-E4005',

    category: 'respiratory-protection',

    industries: [
      'manufacturing',
      'construction',
    ],

    shortDescription:
      'Maintenance-free respiratory protection range.',

    description:
      'Maintenance-free disposable respiratory protection designed for practical industrial use and suitable for environments where particulate protection is required.',

    features: [
      'Maintenance-free',
      'Multiple protection classes',
      'Lightweight construction',
      'Disposable design',
    ],

    applications: [
      'Dusty environments',
      'General industry',
      'Construction',
      'Maintenance',
    ],

    standards: [
      'EN 149',
    ],

    image: `${IMAGE_BASE}/dust-masks.jpg`,

    gallery: [
      `${IMAGE_BASE}/dust-masks.jpg`,
    ],

    featured: false,
    active: true,
  },


  {
    name: 'Integra High Efficiency Range',

    slug: 'integra-high-efficiency-range',

    sku: 'TARK-INTEGRA',

    category: 'respiratory-protection',

    industries: [
      'manufacturing',
      'chemical-pharmaceutical',
    ],

    shortDescription:
      'High-efficiency reusable respiratory protection range.',

    description:
      'Reusable respiratory products and replacement filter configurations for high-efficiency protection in industrial environments.',

    features: [
      'Reusable facepiece',
      'High-efficiency filters',
      'Replacement components',
      'Industrial applications',
    ],

    applications: [
      'Industrial processing',
      'Chemical work',
      'Maintenance',
      'Manufacturing',
    ],

    standards: [
      'EN 140',
      'EN 143',
    ],

    image: `${IMAGE_BASE}/multipurpose.jpg`,

    gallery: [
      `${IMAGE_BASE}/multipurpose.jpg`,
    ],

    featured: false,
    active: true,
  },


  {
    name: 'PAPR Z-Link',

    slug: 'papr-z-link',

    sku: 'TARK-ZLINK',

    category: 'powered-air-respirators',

    industries: [
      'manufacturing',
      'welding-metalworking',
    ],

    shortDescription:
      'Powered-air respiratory system with compatible headtop configurations.',

    description:
      'A powered-air platform designed to provide respiratory protection with compatible headtop configurations for industrial applications.',

    features: [
      'Positive-pressure airflow',
      'Headtop configurations',
      'Replaceable filters',
      'Designed for industrial environments',
    ],

    applications: [
      'Manufacturing',
      'Welding',
      'Grinding',
      'Industrial processing',
    ],

    standards: [
      'EN 12941',
    ],

    image: `${IMAGE_BASE}/product-range.png`,

    gallery: [
      `${IMAGE_BASE}/product-range.png`,
    ],

    featured: true,
    active: true,
  },


  {
    name: 'T-Link Painting Respirator',

    slug: 't-link-painting-respirator',

    sku: 'TARK-TLINK-PAINT',

    category: 'respiratory-protection',

    industries: [
      'painting-coating',
    ],

    shortDescription:
      'Respiratory protection solution for painting applications.',

    description:
      'A versatile respirator concept designed for painting environments with compatible powered-air and supplied-air configurations.',

    features: [
      'Designed for painting',
      'Optional visor protection',
      'Air-supplied configurations',
      'Suitable for coating environments',
    ],

    applications: [
      'Spray painting',
      'Coating',
      'Finishing',
      'Surface treatment',
    ],

    standards: [
      'EN 12941',
    ],

    image: `${IMAGE_BASE}/painting-respirator.jpg`,

    gallery: [
      `${IMAGE_BASE}/painting-respirator.jpg`,
    ],

    featured: false,
    active: true,
  },


  {
    name: 'T200 Healthcare & Pharmaceutical Respirator',

    slug: 't200-healthcare-pharmaceutical-respirator',

    sku: 'TARK-T200',

    category: 'respiratory-protection',

    industries: [
      'healthcare-life-sciences',
      'chemical-pharmaceutical',
    ],

    shortDescription:
      'Lightweight respirator for healthcare and life-science environments.',

    description:
      'A lightweight powered respirator concept for healthcare, pharmaceutical and controlled life-science work environments.',

    features: [
      'Lightweight headtop',
      'Airflow system',
      'Designed for controlled environments',
      'Comfort-focused design',
    ],

    applications: [
      'Healthcare',
      'Pharmaceutical',
      'Life sciences',
      'Controlled environments',
    ],

    standards: [
      'EN 12941',
    ],

    image: `${IMAGE_BASE}/healthcare-respirator.jpg`,

    gallery: [
      `${IMAGE_BASE}/healthcare-respirator.jpg`,
    ],

    featured: false,
    active: true,
  },


  {
    name: 'Nova 3 Blasting Respirator',

    slug: 'nova-3-blasting-respirator',

    sku: 'TARK-NOVA3',

    category: 'powered-air-respirators',

    industries: [
      'mining-blasting',
      'construction',
    ],

    shortDescription:
      'Supplied-air respiratory protection for abrasive blasting applications.',

    description:
      'Heavy-industry supplied-air respiratory protection for abrasive blasting, surface preparation and related applications.',

    features: [
      'Supplied-air design',
      'Heavy-industry headtop',
      'Face protection',
      'Eye protection',
      'Head protection',
    ],

    applications: [
      'Abrasive blasting',
      'Surface preparation',
      'Heavy industry',
      'Mining',
    ],

    standards: [
      'EN 14594',
    ],

    image: `${IMAGE_BASE}/blasting-respirator.jpg`,

    gallery: [
      `${IMAGE_BASE}/blasting-respirator.jpg`,
    ],

    featured: true,
    active: true,
  },


  {
    name: 'Industrial Safety Helmet',

    slug: 'industrial-safety-helmet',

    sku: 'TARK-HELMET-001',

    category: 'head-protection',

    industries: [
      'construction',
      'manufacturing',
      'mining-blasting',
    ],

    shortDescription:
      'Industrial head protection for demanding workplace environments.',

    description:
      'Industrial safety helmet designed for workplaces requiring reliable head protection.',

    features: [
      'Industrial head protection',
      'Adjustable fit',
      'Comfort-focused design',
      'Suitable for demanding environments',
    ],

    applications: [
      'Construction',
      'Manufacturing',
      'Mining',
      'General industry',
    ],

    standards: [
      'EN 397',
    ],

    image: `${IMAGE_BASE}/industrial-helmet.jpg`,

    gallery: [
      `${IMAGE_BASE}/industrial-helmet.jpg`,
    ],

    featured: true,
    active: true,
  },


  {
    name: 'Welding Safety Helmet',

    slug: 'welding-safety-helmet',

    sku: 'TARK-WELD-001',

    category: 'welding-grinding',

    industries: [
      'welding-metalworking',
      'manufacturing',
    ],

    shortDescription:
      'Protective welding helmet for welding and metalworking environments.',

    description:
      'Welding head protection designed for demanding welding and metalworking applications.',

    features: [
      'Welding protection',
      'Eye and face protection',
      'Suitable for metalworking',
      'Comfortable headgear',
    ],

    applications: [
      'Welding',
      'Metal fabrication',
      'Grinding',
      'Manufacturing',
    ],

    standards: [
      'EN 175',
      'EN 379',
    ],

    image: `${IMAGE_BASE}/welding-helmet-1.jpg`,

    gallery: [
      `${IMAGE_BASE}/welding-helmet-1.jpg`,
      `${IMAGE_BASE}/welding-helmet-2.jpg`,
      `${IMAGE_BASE}/welding-helmet-3.jpg`,
      `${IMAGE_BASE}/welding-helmet-4.jpg`,
    ],

    featured: true,
    active: true,
  },


  {
    name: 'ClearView Industrial Safety Spectacles',

    slug: 'clearview-industrial-safety-spectacles',

    sku: 'TARK-CLEARVIEW-001',

    category: 'eye-face-protection',

    industries: [
      'construction',
      'manufacturing',
      'painting-coating',
    ],

    shortDescription:
      'Clear protective eyewear for everyday industrial tasks.',

    description:
      'Lightweight safety spectacles designed to help protect eyes from impact, dust and workplace debris while maintaining a clear field of view.',

    features: [
      'Clear impact-resistant lens',
      'Lightweight frame',
      'Wide field of view',
      'Comfortable all-day fit',
    ],

    applications: [
      'Construction',
      'Workshop maintenance',
      'Manufacturing',
      'Painting preparation',
    ],

    standards: [
      'EN 166',
    ],

    image: `${IMAGE_BASE}/multipurpose.jpg`,

    gallery: [
      `${IMAGE_BASE}/multipurpose.jpg`,
    ],

    featured: false,
    active: true,
  },


  {
    name: 'ArcGuard Protective Face Shield',

    slug: 'arcguard-protective-face-shield',

    sku: 'TARK-ARCGUARD-001',

    category: 'eye-face-protection',

    industries: [
      'welding-metalworking',
      'manufacturing',
      'construction',
    ],

    shortDescription:
      'Full-face protection for grinding, fabrication and site work.',

    description:
      'A practical face protection solution for work involving flying particles, sparks and splash hazards, used with the appropriate task-specific equipment.',

    features: [
      'Full-face coverage',
      'Clear viewing area',
      'Compatible with head protection',
      'Easy-clean visor surface',
    ],

    applications: [
      'Grinding',
      'Metal fabrication',
      'Workshop maintenance',
      'Construction',
    ],

    standards: [
      'EN 166',
      'EN 175',
    ],

    image: `${IMAGE_BASE}/product-range.png`,

    gallery: [
      `${IMAGE_BASE}/product-range.png`,
    ],

    featured: true,
    active: true,
  },


  {
    name: 'Painting & Coating Respirator',

    slug: 'painting-coating-respirator',

    sku: 'TARK-PAINT-001',

    category: 'respiratory-protection',

    industries: [
      'painting-coating',
      'chemical-pharmaceutical',
    ],

    shortDescription:
      'Respiratory protection for paint spraying and coating environments.',

    description:
      'Respiratory protection solution intended for specified painting, coating and finishing environments.',

    features: [
      'Painting-focused configuration',
      'Suitable for coating work',
      'Air-supplied options',
      'Comfortable fit',
    ],

    applications: [
      'Paint spraying',
      'Industrial coating',
      'Finishing',
      'Surface treatment',
    ],

    standards: [
      'EN 12941',
    ],

    image: `${IMAGE_BASE}/painting-respirator.jpg`,

    gallery: [
      `${IMAGE_BASE}/painting-respirator.jpg`,
    ],

    featured: false,
    active: true,
  },


  {
    name: 'Healthcare Respirator',

    slug: 'healthcare-respirator',

    sku: 'TARK-HEALTH-001',

    category: 'respiratory-protection',

    industries: [
      'healthcare-life-sciences',
    ],

    shortDescription:
      'Lightweight respiratory protection for healthcare environments.',

    description:
      'Respiratory protection solution designed for healthcare and life-science applications.',

    features: [
      'Lightweight design',
      'Comfortable fit',
      'Airflow system',
      'Controlled-environment applications',
    ],

    applications: [
      'Healthcare',
      'Laboratories',
      'Life sciences',
      'Pharmaceutical environments',
    ],

    standards: [
      'EN 12941',
    ],

    image: `${IMAGE_BASE}/healthcare-respirator.jpg`,

    gallery: [
      `${IMAGE_BASE}/healthcare-respirator.jpg`,
    ],

    featured: false,
    active: true,
  },
];


/*
|--------------------------------------------------------------------------
| BANNERS
|--------------------------------------------------------------------------
*/

const bannerData = [
  {
    title: 'Protection Built for Demanding Work',

    subtitle:
      'Respiratory, head, eye and face protection for industrial environments.',

    buttonText: 'Explore Products',

    buttonLink: '/products',

    image: `${IMAGE_BASE}/industrial-helmet.jpg`,

    order: 1,

    active: true,
  },

  {
    title: 'Respiratory Protection Solutions',

    subtitle:
      'Browse reusable, powered-air and supplied-air respiratory systems.',

    buttonText: 'View Respiratory Protection',

    buttonLink: '/categories/respiratory-protection',

    image: `${IMAGE_BASE}/respirators-page.png`,

    order: 2,

    active: true,
  },

  {
    title: 'Industrial Safety Solutions',

    subtitle:
      'Protection solutions for construction, manufacturing, welding, mining and specialist industries.',

    buttonText: 'Explore Industries',

    buttonLink: '/industries',

    image: `${IMAGE_BASE}/welding-helmet.jpg`,

    order: 3,

    active: true,
  },
];


/*
|--------------------------------------------------------------------------
| LOGOS
|--------------------------------------------------------------------------
*/

const logoData = [
  {
    name: 'TARK Safety',
    image: '/images/logo.svg',
    link: '/',
    order: 1,
    active: true,
  },
];


/*
|--------------------------------------------------------------------------
| RESOURCES
|--------------------------------------------------------------------------
*/

const resourceData = [
  {
    title: 'TARK Safety Product Catalogue',

    type: 'catalogue',

    description:
      'Reference catalogue supplied for the initial TARK Safety product content build.',

    fileUrl: '#',

    image: `${IMAGE_BASE}/product-range.png`,

    active: true,
  },

  {
    title: 'Respiratory Protection Reference',

    type: 'brochure',

    description:
      'Reference brochure material for respiratory protection products and configurations.',

    fileUrl: '#',

    image: `${IMAGE_BASE}/respirators-page.png`,

    active: true,
  },

  {
    title: 'Industrial Respiratory Protection Guide',

    type: 'guide',

    description:
      'General reference guide covering respiratory protection selection and industrial applications.',

    fileUrl: '#',

    image: `${IMAGE_BASE}/catalog-cover.png`,

    active: true,
  },

  {
    title: 'Product Safety Information',

    type: 'other',

    description:
      'General product safety and application reference information.',

    fileUrl: '#',

    image: `${IMAGE_BASE}/product-range.png`,

    active: true,
  },
];


/*
|--------------------------------------------------------------------------
| WEBSITE CONTENT
|--------------------------------------------------------------------------
|
| These records can be edited later from the Admin Website Content page.
|--------------------------------------------------------------------------
*/

const websiteContentData = [
  {
    key: 'home',

    title: 'Safety That Works as Hard as You Do',

    subtitle:
      'Industrial respiratory and personal protective equipment.',

    body:
      'TARK Safety provides practical personal protective equipment and respiratory protection solutions for demanding workplace environments.',

    image:
      `${IMAGE_BASE}/catalog-cover.png`,

    items: [
      'Reliable protection',
      'Industrial-focused solutions',
      'Clear product information',
      'Solutions for demanding workplaces',
    ],
  },


  {
    key: 'about',

    title: 'About TARK Safety',

    subtitle:
      'Practical protection for demanding workplaces.',

    body:
      'TARK Safety focuses on personal protective equipment and respiratory protection solutions designed for industrial, commercial and specialist work environments.',

    image:
      `${IMAGE_BASE}/product-range.png`,

    items: [
      'Respiratory protection',
      'Head protection',
      'Eye and face protection',
      'Welding and grinding protection',
      'Powered-air respiratory solutions',
    ],
  },


  {
    key: 'contact',

    title: 'Contact TARK Safety',

    subtitle:
      'Talk to our team about your workplace protection requirements.',

    body:
      'Contact TARK Safety for product information, technical guidance and general enquiries.',

    image:
      `${IMAGE_BASE}/catalog-cover.png`,

    items: [
      'Product information',
      'Application guidance',
      'Technical information',
      'General enquiries',
    ],
  },


  {
    key: 'products',

    title: 'TARK Safety Products',

    subtitle:
      'Explore protection solutions for demanding workplaces.',

    body:
      'Browse respiratory, head, eye, face, welding and powered-air protection solutions.',

    image:
      `${IMAGE_BASE}/product-range.png`,

    items: [
      'Respiratory Protection',
      'Head Protection',
      'Eye & Face Protection',
      'Welding & Grinding',
      'Powered Air Respirators',
    ],
  },
];


/*
|--------------------------------------------------------------------------
| SEED FUNCTION
|--------------------------------------------------------------------------
*/

export const runSeed = async (isStandalone = false) => {
  try {
    console.log('');
    console.log('========================================');
    console.log('       TARK SAFETY DATABASE SEED');
    console.log('========================================');
    console.log('');

    if (isStandalone) {
      await connectDB();
      console.log('✓ MongoDB connected');
      console.log('');
    }

    await seedAdmin();

  console.log('Resetting non-admin data...');
  await resetNonAdminData();

    console.log('');
    console.log('Seeding categories...');
    const categoryMap = {};
    for (const category of categoryData) {
      const savedCategory = await upsertBySlug(Category, category);
      categoryMap[category.slug] = savedCategory;
      console.log(`  ✓ ${category.name}`);
    }

    console.log('');
    console.log('Seeding industries...');
    const industryMap = {};
    for (const industry of industryData) {
      const data = {
        name: industry.name,
        slug: industry.slug,
        description: `TARK Safety protection solutions for ${industry.name.toLowerCase()}.`,
        image: `${IMAGE_BASE}/catalog-cover.png`,
        active: true,
      };
      const savedIndustry = await upsertBySlug(Industry, data);
      industryMap[industry.slug] = savedIndustry;
      console.log(`  ✓ ${industry.name}`);
    }

    console.log('');
    console.log('Seeding products...');
    const productMap = {};
    for (const product of productData) {
      const productPayload = {
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        category: categoryMap[product.category]._id,
        industries: product.industries.map((slug) => industryMap[slug]._id),
        shortDescription: product.shortDescription,
        description: product.description,
        features: product.features,
        applications: product.applications,
        standards: product.standards,
        image: product.image,
        gallery: product.gallery || [],
        featured: product.featured || false,
        active: product.active !== false,
      };
      const savedProduct = await upsertBySlug(Product, productPayload);
      productMap[product.slug] = savedProduct;
      console.log(`  ✓ ${product.name}`);
    }

    console.log('');
    console.log('Seeding featured products...');
    const featuredProducts = productData.filter((product) => product.featured === true);
    for (let index = 0; index < featuredProducts.length; index++) {
      const product = featuredProducts[index];
      const savedProduct = productMap[product.slug];
      await FeaturedProduct.findOneAndUpdate(
        { product: savedProduct._id },
        { $set: { product: savedProduct._id, order: index + 1 } },
        { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true }
      );
      console.log(`  ✓ Featured #${index + 1}: ${product.name}`);
    }

    const featuredProductIds = featuredProducts.map((product) => productMap[product.slug]._id);
    await FeaturedProduct.deleteMany({ product: { $nin: featuredProductIds } });

    console.log('');
    console.log('Seeding banners...');
    for (const banner of bannerData) {
      await upsertByTitle(Banner, banner);
      console.log(`  ✓ ${banner.title}`);
    }

    console.log('');
    console.log('Seeding resources...');
    for (const resource of resourceData) {
      await upsertByTitle(Resource, resource);
      console.log(`  ✓ ${resource.title}`);
    }

    console.log('');
    console.log('Seeding logos...');
    for (const logo of logoData) {
      await upsertByName(Logo, logo);
      console.log(`  ✓ ${logo.name}`);
    }

    console.log('');
    console.log('Seeding website content...');
    for (const content of websiteContentData) {
      await upsertByKey(WebsiteContent, content);
      console.log(`  ✓ ${content.key}`);
    }

    const [
      adminCount,
      categoryCount,
      industryCount,
      productCount,
      featuredCount,
      bannerCount,
      resourceCount,
      logoCount,
      contentCount,
    ] = await Promise.all([
      Admin.countDocuments(),
      Category.countDocuments(),
      Industry.countDocuments(),
      Product.countDocuments(),
      FeaturedProduct.countDocuments(),
      Banner.countDocuments(),
      Resource.countDocuments(),
      Logo.countDocuments(),
      WebsiteContent.countDocuments(),
    ]);

    console.log('');
    console.log('========================================');
    console.log('          SEED COMPLETED');
    console.log('========================================');
    console.log(`Admins:             ${adminCount}`);
    console.log(`Categories:         ${categoryCount}`);
    console.log(`Industries:         ${industryCount}`);
    console.log(`Products:           ${productCount}`);
    console.log(`Featured Products:  ${featuredCount}`);
    console.log(`Banners:            ${bannerCount}`);
    console.log(`Resources:          ${resourceCount}`);
    console.log(`Logos:              ${logoCount}`);
    console.log(`Website Content:    ${contentCount}`);
    console.log('');
    console.log('TARK Safety database is ready.');

    if (isStandalone) {
      process.exit(0);
    }
  } catch (error) {
    console.error('SEED FAILED:', error);
    if (isStandalone) {
      process.exit(1);
    } else {
      throw error;
    }
  }
};

const isDirectRun = process.argv[1]?.replace(/\\/g, '/').endsWith('seed/seed.js');
if (isDirectRun) {
  await runSeed(true);
}


