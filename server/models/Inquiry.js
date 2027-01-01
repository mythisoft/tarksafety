import mongoose from 'mongoose';

export const INQUIRY_STATUSES = ['New', 'Pending', 'In Progress', 'Responded', 'Closed'];

const inquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    companyName: { type: String, default: '', trim: true },
    category: { type: String, default: 'General Safety Enquiry', trim: true },
    productName: { type: String, default: '', trim: true },
    subject: { type: String, default: '', trim: true },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: INQUIRY_STATUSES,
      default: 'New',
    },
    notes: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('Inquiry', inquirySchema);
