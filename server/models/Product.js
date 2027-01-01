import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    categorySlug: { type: String, required: true, lowercase: true, trim: true },
    categoryName: { type: String, default: '', trim: true },
    shortDescription: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    standards: [{ type: String, trim: true }],
    specs: [
      {
        label: { type: String, trim: true },
        value: { type: String, trim: true },
      },
    ],
    image: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
