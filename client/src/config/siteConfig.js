export const DEFAULT_WHATSAPP_NUMBER =
  import.meta.env.VITE_WHATSAPP_NUMBER || '919999999999';

export const DEFAULT_WHATSAPP_GREETING =
  import.meta.env.VITE_WHATSAPP_GREETING ||
  'Hello TARK SAFETY! I would like to enquire about your industrial safety products.';

export const buildWhatsAppUrl = (number, message) => {
  const cleanNumber = String(number || DEFAULT_WHATSAPP_NUMBER).replace(/[^\d]/g, '');
  const text = encodeURIComponent(message || DEFAULT_WHATSAPP_GREETING);
  return `https://wa.me/${cleanNumber}?text=${text}`;
};

export const FALLBACK_CATEGORIES = [
  {
    _id: 'cat-1',
    name: 'Head Protection',
    slug: 'head-protection',
    description: 'High-impact industrial safety helmets and hard hats engineered for demanding worksites.',
    image: '/images/cat-head.jpg',
    order: 1,
  },
  {
    _id: 'cat-2',
    name: 'Eye & Face Protection',
    slug: 'eye-face-protection',
    description: 'Anti-fog polycarbonate safety goggles and shields guarding against impact and splash.',
    image: '/images/cat-eye.jpg',
    order: 2,
  },
  {
    _id: 'cat-3',
    name: 'Respiratory Protection',
    slug: 'respiratory-protection',
    description: 'Dual-cartridge respirators and particulate masks for clean breathing in hazardous zones.',
    image: '/images/cat-respiratory.jpg',
    order: 3,
  },
  {
    _id: 'cat-4',
    name: 'Hearing Protection',
    slug: 'hearing-protection',
    description: 'High-NRR industrial earmuffs and ergonomic ear protection for loud environments.',
    image: '/images/cat-hearing.jpg',
    order: 4,
  },
  {
    _id: 'cat-5',
    name: 'Hand Protection',
    slug: 'hand-protection',
    description: 'Cut-resistant and heavy-duty impact gloves built for superior grip and durability.',
    image: '/images/cat-hand.jpg',
    order: 5,
  },
  {
    _id: 'cat-6',
    name: 'High Visibility Protection',
    slug: 'high-visibility-protection',
    description: 'Certified reflective safety vests and workwear ensuring 360-degree worker visibility.',
    image: '/images/cat-hivis.svg',
    order: 6,
  },
];

export const FALLBACK_TESTIMONIALS = [
  {
    _id: 'test-1',
    quote:
      'TARK SAFETY provides excellent quality and reliable safety gear. Their commitment to workplace protection and timely delivery is truly commendable.',
    authorName: 'Rajesh Sharma',
    authorRole: 'HSE Manager, Apex Infrastructure',
    rating: 5,
  },
  {
    _id: 'test-2',
    quote:
      'Switching to TARK SAFETY helmets and cut-resistant gloves significantly improved worker compliance across our manufacturing floor.',
    authorName: 'Anita Deshmukh',
    authorRole: 'Plant Safety Officer, Horizon Steelworks',
    rating: 5,
  },
  {
    _id: 'test-3',
    quote:
      'Consistent quality standards, durable PPE, and responsive support whenever our offshore operations need specialized gear.',
    authorName: 'Vikram Patel',
    authorRole: 'Operations Lead, PetroCore Engineering',
    rating: 5,
  },
];

export const FALLBACK_BANNERS = [
  {
    _id: 'banner-default-1',
    title: 'Safety',
    highlightTitle: 'Comes First',
    subtitle: 'Work Safe. Live Better.',
    description:
      'Reliable safety solutions designed to protect people and create safer workplaces.',
    desktopImage: { url: '/images/hero-ppe.jpg', publicId: '' },
    mobileImage: { url: '/images/hero-ppe.jpg', publicId: '' },
    buttonText: 'Browse Catalogue',
    buttonUrl: '/catalogue',
    displayOrder: 1,
    status: 'active',
  },
];

export const FALLBACK_PARTNERS = [];

export const FALLBACK_FEATURED_PRODUCTS = [
  {
    _id: 'prod-1',
    name: 'TARK Pro-Shield Ratchet Safety Helmet',
    slug: 'tark-pro-shield-ratchet-safety-helmet',
    categorySlug: 'head-protection',
    categoryName: 'Head Protection',
    shortDescription:
      'Ventilated HDPE shell with 6-point suspension and precision ratchet adjustment for all-day comfort.',
    standards: ['EN 397', 'ANSI/ISEA Z89.1', 'IS 2925'],
    image: '/images/cat-head.jpg',
    isFeatured: true,
    isActive: true,
  },
  {
    _id: 'prod-3',
    name: 'TARK ClearVision Anti-Fog Safety Goggles',
    slug: 'tark-clearvision-anti-fog-goggles',
    categorySlug: 'eye-face-protection',
    categoryName: 'Eye & Face Protection',
    shortDescription:
      'Optical-grade polycarbonate wraparound goggles with indirect ventilation and anti-scratch coating.',
    standards: ['EN 166', 'ANSI Z87.1+'],
    image: '/images/cat-eye.jpg',
    isFeatured: true,
    isActive: true,
  },
  {
    _id: 'prod-4',
    name: 'TARK Dual-Filter Half-Face Respirator',
    slug: 'tark-dual-filter-half-face-respirator',
    categorySlug: 'respiratory-protection',
    categoryName: 'Respiratory Protection',
    shortDescription:
      'Soft silicone facepiece with twin bayonet particulate and organic vapor cartridges.',
    standards: ['EN 140', 'NIOSH Approved'],
    image: '/images/cat-respiratory.jpg',
    isFeatured: true,
    isActive: true,
  },
  {
    _id: 'prod-5',
    name: 'TARK CutGuard Level-5 Work Gloves',
    slug: 'tark-cutguard-level-5-work-gloves',
    categorySlug: 'hand-protection',
    categoryName: 'Hand Protection',
    shortDescription:
      'HPPE cut-resistant liner with micro-foam nitrile palm grip for precision handling.',
    standards: ['EN 388', 'ANSI A5'],
    image: '/images/cat-hand.jpg',
    isFeatured: true,
    isActive: true,
  },
];

export const INDUSTRIES_LIST = [
  { name: 'Construction', image: '/images/ind-construction.jpg', tag: 'Site & Structural Safety' },
  { name: 'Oil & Gas', image: '/images/ind-oilgas.jpg', tag: 'Refinery & Offshore PPE' },
  { name: 'Manufacturing', image: '/images/ind-manufacturing.jpg', tag: 'Plant Floor Protection' },
  { name: 'Warehousing', image: '/images/ind-warehousing.jpg', tag: 'Logistics & Material Handling' },
  { name: 'Engineering', image: '/images/ind-engineering.jpg', tag: 'Field & Technical Teams' },
  { name: 'Industrial Operations', image: '/images/ind-industrial.jpg', tag: 'Heavy Facility Compliance' },
];

export const DEFAULT_NAV_LINKS = [
  { id: 'nav-home', label: 'Home', path: '/', order: 1, isActive: true, isDropdown: false, showInNavbar: true, showInFooter: true },
  { id: 'nav-catalogue', label: 'Catalogue', path: '/catalogue', order: 2, isActive: true, isDropdown: true, showInNavbar: true, showInFooter: true },
  { id: 'nav-about', label: 'About', path: '/about', order: 3, isActive: true, isDropdown: false, showInNavbar: true, showInFooter: true },
  { id: 'nav-contact', label: 'Contact', path: '/contact', order: 4, isActive: true, isDropdown: false, showInNavbar: true, showInFooter: true },
];

export const DEFAULT_FOOTER_CONTENT = {
  description:
    'Dedicated to protecting workforces across construction, oil & gas, manufacturing, and heavy industry with certified, reliable personal protective equipment.',
  commitmentTitle: 'Our Commitment',
  commitmentItems: [
    'Quality Products',
    'Workplace Protection',
    'Customer Satisfaction',
    'A Safer Tomorrow',
  ],
  copyrightText: '© 2026 TARK SAFETY. All Rights Reserved.',
  tagline: 'Safety Comes First.',
  developedByText: 'Developed by Mythisoft Innovation Pvt Ltd',
  developedByUrl: 'https://mythisoft.com',
};

export const DEFAULT_HOME_CONTENT = {
  categoriesHeading: 'Our Product Categories',
  featuredEyebrow: 'Admin Spotlight',
  featuredHeading: 'Featured Safety Products',
  whyHeading: 'Why Choose TARK Safety?',
  whyDescription:
    'We are committed to providing reliable and high-quality safety solutions that protect what matters most — your people.',
  whyButtonText: 'Learn More',
  whyBadgeText: 'Trusted PPE Partner',
  whyCards: [
    { icon: 'ShieldCheck', title: 'Premium Quality', subtitle: 'Durable & Reliable Products' },
    { icon: 'HeartHandshake', title: 'Expert Support', subtitle: 'Guidance When You Need It' },
    { icon: 'Zap', title: 'Fast & Reliable Delivery', subtitle: 'On Time, Every Time' },
  ],
  aboutEyebrow: 'Our Story',
  aboutHeading: 'About TARK Safety',
  aboutParagraph1:
    'We are committed to providing high-quality personal protective equipment (PPE) and industrial safety solutions. Our mission is to create safer workplaces and support industries across the region.',
  aboutParagraph2:
    'Our focus is on quality, workplace protection and building a safer tomorrow.',
  aboutImage: '/images/about-worker.jpg',
  aboutImageBadge: 'Safety Comes First • Built to Protect',
  aboutButtonText: 'Discover Our Story',
  aboutHighlights: [
    { icon: 'CheckCircle2', label: 'EN & ANSI Certified' },
    { icon: 'ShieldCheck', label: 'Bulk Industrial Supply' },
  ],
  industriesHeading: 'Industries We Serve',
  partnersEyebrow: 'Trusted Collaborations',
  partnersHeading: 'Our Trusted Partners',
  commitmentEyebrow: 'Your Safety. Our Priority.',
  commitmentHeading: 'Our Commitment',
  commitmentCards: [
    { icon: 'CheckCircle2', title: 'Quality Products', desc: 'Built to Last' },
    { icon: 'ShieldCheck', title: 'Workplace Safety', desc: 'Safety First' },
    { icon: 'Wrench', title: 'Reliable Solutions', desc: 'Always Ready' },
    { icon: 'HeartHandshake', title: 'Customer Satisfaction', desc: 'Guaranteed' },
  ],
  expertHeading: 'Expert Assistance',
  expertIcon: 'Headphones',
  expertDescription:
    'Get professional guidance to select the right PPE products for your workplace safety requirements.',
  expertButtonText: 'Talk to Our Experts',
  expertButtonUrl: '/contact',
  expertHighlights: [
    { icon: 'PackageCheck', title: 'Product Guidance', desc: 'Find the right safety equipment for your needs.' },
    { icon: 'Building2', title: 'Industry Solutions', desc: 'Recommendations tailored to your industry.' },
    { icon: 'ShieldCheck', title: 'Safety Recommendations', desc: 'Choose suitable protection for workplace hazards.' },
    { icon: 'HeartHandshake', title: 'Dedicated Support', desc: 'Assistance throughout your purchasing journey.' },
  ],
  testimonialsHeading: 'What Our Customers Say',
  ctaEyebrow: 'Safety Consultation',
  ctaHeading: 'Ready to Enhance Workplace Safety?',
  ctaDescription: 'Get in touch with our team for expert advice and bulk orders.',
  ctaButtonText: 'Contact Us',
  metrics: [
    { id: 'm-1', icon: 'Layers', label: 'Safety Categories', sub: 'Head-to-toe PPE lines' },
    { id: 'm-2', icon: 'ShieldCheck', label: 'Quality PPE Gear', sub: 'Industrial-grade protection' },
    { id: 'm-3', icon: 'Factory', label: 'Industries Served', sub: 'Across heavy & light sectors' },
    { id: 'm-4', icon: 'Building2', label: 'Trusted Collaborations', sub: 'Reliable safety partnerships' },
  ],
};

export const DEFAULT_CATALOGUE_CONTENT = {
  sidebarTitle: 'Categories',
  showcaseHeading: 'Safety Product Categories',
  showcaseSubtitle: 'Select a category or browse our full range of certified PPE below.',
  promoTitleLine1: 'Work Safe.',
  promoTitleLine2: 'Live Better.',
  promoButtonText: 'Enquire Now',
};

export const DEFAULT_CONTACT_CONTENT = {
  callTitle: 'Call Us',
  emailTitle: 'Email Us',
  emailSubtitle: 'We reply within 24 hours',
  officeTitle: 'Our Office',
  whatsappTitle: 'Chat on WhatsApp',
  whatsappSubtitle: 'Instant customer support',
  formHeading: 'Send Us a Message',
  socialHeading: 'Follow Us on Social Media',
  socialSubtitle: 'Stay connected for the latest updates and safety tips.',
  catalogueCtaText: 'Explore Our Catalogue',
};

export const DEFAULT_BRAND_SETTINGS = {
  logoUrl: '/images/tark-logo.jpg',
  logoBgColor: '#063D20',
  logoPadding: 3,
  logoFit: 'contain',
  brandName: 'TARK SAFETY',
  brandTagline: 'SAFETY COMES FIRST',
  fontSize: 22,
  fontStyle: 'modern',
  fontWeight: 'extrabold',
  taglineFontSize: 11,
  taglineFontStyle: 'modern',
  taglineFontWeight: 'bold',
};

export const BRAND_FONT_STYLES = {
  modern: {
    label: 'Modern Sans',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontStyle: 'normal',
    letterSpacing: '-0.02em',
  },
  industrial: {
    label: 'Industrial Wide',
    fontFamily: '"Arial Black", "Segoe UI", system-ui, sans-serif',
    fontStyle: 'normal',
    letterSpacing: '0.06em',
  },
  classic: {
    label: 'Classic Serif',
    fontFamily: 'Georgia, Cambria, "Times New Roman", serif',
    fontStyle: 'normal',
    letterSpacing: '0.01em',
  },
  mono: {
    label: 'Technical Mono',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    fontStyle: 'normal',
    letterSpacing: '0.03em',
  },
  italic: {
    label: 'Dynamic Italic',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontStyle: 'italic',
    letterSpacing: '-0.01em',
  },
};

export function getBrandTextStyle(brand = {}) {
  const merged = { ...DEFAULT_BRAND_SETTINGS, ...(brand || {}) };
  const stylePreset = BRAND_FONT_STYLES[merged.fontStyle] || BRAND_FONT_STYLES.modern;
  const numericSize = Math.min(34, Math.max(14, Number(merged.fontSize) || 22));
  const weightMap = {
    semibold: 600,
    bold: 700,
    extrabold: 800,
    black: 900,
  };
  return {
    fontSize: `${numericSize}px`,
    fontFamily: stylePreset.fontFamily,
    fontStyle: stylePreset.fontStyle,
    letterSpacing: stylePreset.letterSpacing,
    fontWeight: weightMap[merged.fontWeight] || 800,
    lineHeight: 1.05,
  };
}

export function getTaglineTextStyle(brand = {}) {
  const merged = { ...DEFAULT_BRAND_SETTINGS, ...(brand || {}) };
  const stylePreset = BRAND_FONT_STYLES[merged.taglineFontStyle] || BRAND_FONT_STYLES.modern;
  const numericSize = Math.min(20, Math.max(8, Number(merged.taglineFontSize) || 11));
  const weightMap = {
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
  };
  return {
    fontSize: `${numericSize}px`,
    fontFamily: stylePreset.fontFamily,
    fontStyle: stylePreset.fontStyle,
    letterSpacing: merged.taglineFontStyle === 'industrial' ? '0.2em' : '0.16em',
    fontWeight: weightMap[merged.taglineFontWeight] || 700,
    lineHeight: 1.2,
  };
}
