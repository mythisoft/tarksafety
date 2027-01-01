import mongoose from 'mongoose';

const certificationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    logoUrl: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    reference: { type: String, default: '', trim: true },
  },
  { _id: true }
);

const aboutIndustrySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    image: { type: String, default: '', trim: true },
    tagline: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    recommendedGear: [{ type: String, trim: true }],
    keyRisks: [{ type: String, trim: true }],
  },
  { _id: true }
);

const whyCardSchema = new mongoose.Schema(
  {
    icon: { type: String, default: 'ShieldCheck', trim: true },
    title: { type: String, default: '', trim: true },
    sub: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const aboutContentSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    heroTitle: { type: String, default: '', trim: true },
    heroSubtitle: { type: String, default: '', trim: true },
    heroImage: { type: String, default: '', trim: true },
    storyTitle: { type: String, default: '', trim: true },
    storyImage: { type: String, default: '', trim: true },
    storyParagraph1: { type: String, default: '', trim: true },
    storyParagraph2: { type: String, default: '', trim: true },
    missionTitle: { type: String, default: 'Our Mission', trim: true },
    mission: { type: String, default: '', trim: true },
    visionTitle: { type: String, default: 'Our Vision', trim: true },
    vision: { type: String, default: '', trim: true },
    valuesTitle: { type: String, default: 'Our Values', trim: true },
    values: [{ type: String, trim: true }],
    whyChooseTitle: { type: String, default: '', trim: true },
    whyChooseDescription: { type: String, default: '', trim: true },
    whyChooseButtonText: { type: String, default: '', trim: true },
    whyChooseButtonLink: { type: String, default: '/catalogue', trim: true },
    whyChooseCards: [whyCardSchema],
    industriesTitle: { type: String, default: 'Our Industries', trim: true },
    industries: [aboutIndustrySchema],
    standardsTitle: { type: String, default: 'Quality & Safety Standards', trim: true },
    standardsEmptyTitle: { type: String, default: '', trim: true },
    standardsEmptyDescription: { type: String, default: '', trim: true },
    certifications: [certificationSchema],
    ctaTitle: { type: String, default: '', trim: true },
    ctaSubtitle: { type: String, default: '', trim: true },
    ctaPrimaryText: { type: String, default: '', trim: true },
    ctaPrimaryLink: { type: String, default: '/contact', trim: true },
    ctaSecondaryText: { type: String, default: '', trim: true },
    ctaSecondaryLink: { type: String, default: '/catalogue', trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('AboutContent', aboutContentSchema);
