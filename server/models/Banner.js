import mongoose from 'mongoose';

const imageAssetSchema = new mongoose.Schema(
  {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' },
  },
  { _id: false }
);

export const BANNER_PAGES = ['home', 'catalogue', 'about', 'contact'];

const bannerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    page: {
      type: String,
      enum: BANNER_PAGES,
      default: 'home',
      required: true,
    },
    heading: { type: String, required: true, trim: true },
    highlightedHeading: { type: String, default: '', trim: true },
    subtitle: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    desktopImage: {
      type: imageAssetSchema,
      default: () => ({ url: '/images/hero-ppe.jpg', publicId: '' }),
    },
    mobileImage: {
      type: imageAssetSchema,
      default: () => ({ url: '', publicId: '' }),
    },
    buttonEnabled: { type: Boolean, default: true },
    buttonText: { type: String, default: 'Browse Catalogue', trim: true },
    buttonUrl: { type: String, default: '/catalogue', trim: true },
    buttonStyle: {
      type: String,
      enum: ['yellow', 'green', 'outline'],
      default: 'yellow',
    },
    textAlignment: {
      type: String,
      enum: ['left', 'center', 'right'],
      default: 'left',
    },
    textColor: { type: String, default: '#FFFFFF', trim: true },
    overlayOpacity: { type: Number, min: 0, max: 95, default: 75 },
    desktopPosition: { type: String, default: 'center right', trim: true },
    mobilePosition: { type: String, default: 'center center', trim: true },
    displayOrder: { type: Number, default: 1 },
    slideDurationSeconds: { type: Number, min: 1, max: 60, default: 5 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
  },
  { timestamps: true }
);

bannerSchema.index({ page: 1, status: 1, displayOrder: 1 });

export default mongoose.model('Banner', bannerSchema);
