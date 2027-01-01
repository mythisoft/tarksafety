import mongoose from 'mongoose';

const partnerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    logo: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    websiteUrl: { type: String, default: '', trim: true },
    displayOrder: { type: Number, default: 1 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true }
);

partnerSchema.index({ status: 1, displayOrder: 1 });

export default mongoose.model('Partner', partnerSchema);
