import mongoose from 'mongoose';

const siteSettingSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    whatsappNumber: { type: String, default: '919999999999' },
    callmebotApiKey: { type: String, default: '' },
    whatsappGreeting: {
      type: String,
      default: 'Hello TARK SAFETY! I would like to enquire about your industrial safety products.',
    },
    instagramUrl: { type: String, default: 'https://instagram.com' },
    facebookUrl: { type: String, default: 'https://facebook.com' },
    companyEmail: { type: String, default: 'info@tarksafety.com' },
    companyPhone: { type: String, default: '+91 99999 99999' },
    companyAddress: { type: String, default: 'Industrial Safety Park, Sector 18' },
    businessHours: { type: String, default: 'Mon – Sat: 9:00 AM – 6:00 PM' },
    googleMapsEmbedUrl: { type: String, default: '' },
    googleMapsDirectionsUrl: { type: String, default: '' },
    bannerIntervalSeconds: { type: Number, default: 5 },
    bannerTransition: { type: String, default: 'cube' },
    bannerShowArrows: { type: Boolean, default: true },
    bannerShowDots: { type: Boolean, default: true },
    navLinks: {
      type: [
        {
          id: { type: String, required: true },
          label: { type: String, required: true },
          path: { type: String, required: true },
          order: { type: Number, default: 0 },
          isActive: { type: Boolean, default: true },
          isDropdown: { type: Boolean, default: false },
          showInNavbar: { type: Boolean, default: true },
          showInFooter: { type: Boolean, default: true },
        },
      ],
      default: undefined,
    },
    footerContent: { type: mongoose.Schema.Types.Mixed, default: undefined },
    homeContent: { type: mongoose.Schema.Types.Mixed, default: undefined },
    contactContent: { type: mongoose.Schema.Types.Mixed, default: undefined },
    catalogueContent: { type: mongoose.Schema.Types.Mixed, default: undefined },
    brandSettings: { type: mongoose.Schema.Types.Mixed, default: undefined },
  },
  { timestamps: true }
);

export default mongoose.model('SiteSetting', siteSettingSchema);
