import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    key: { type: String, unique: true, required: true },
    title: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    eyebrow: { type: String, default: '' },
    lead: { type: String, default: '' },
    body: { type: String, default: '' },
    image: { type: String, default: '' },
    items: { type: [String], default: [] },
    // Contact Info specific fields
    email: { type: String, default: '' },
    secondaryEmail: { type: String, default: '' },
    phone: { type: String, default: '' },
    secondaryPhone: { type: String, default: '' },
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    country: { type: String, default: '' },
    hours: { type: String, default: '' },
    mapUrl: { type: String, default: '' },
    // About Us specific fields
    pillars: [
      {
        title: { type: String, default: '' },
        description: { type: String, default: '' },
        icon: { type: String, default: 'ShieldCheck' },
      },
    ],
    focusTitle: { type: String, default: '' },
    focusBody: { type: String, default: '' },
    extra: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, strict: false }
);

export default mongoose.model('WebsiteContent', schema);

