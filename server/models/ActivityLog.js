import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  admin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    required: true
  },
  action: {
    type: String,
    required: true,
    enum: ['create', 'update', 'delete', 'login', 'logout', 'view', 'export', 'import', 'archive', 'restore']
  },
  entity: {
    type: String,
    required: true,
    enum: ['product', 'category', 'industry', 'banner', 'contact', 'content', 'resource', 'admin', 'log']
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId
  },
  description: {
    type: String,
    required: true
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  ipAddress: String,
  userAgent: String,
  status: {
    type: String,
    enum: ['success', 'failed', 'pending'],
    default: 'success'
  }
}, {
  timestamps: true
});

// Index for efficient queries
schema.index({ admin: 1, createdAt: -1 });
schema.index({ action: 1, createdAt: -1 });
schema.index({ entity: 1, createdAt: -1 });

export default mongoose.model('ActivityLog', schema);