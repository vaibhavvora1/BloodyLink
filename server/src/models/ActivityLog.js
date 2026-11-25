import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, default: null, index: true },
  role: { type: String, enum: ['donor', 'patient', 'admin'], required: true },
  action: { type: String, required: true, maxlength: 80, index: true },
  ip: { type: String, maxlength: 64, default: '' },
  userAgent: { type: String, maxlength: 300, default: '' }
}, { timestamps: { createdAt: true, updatedAt: false }, strict: 'throw' });

// Security events retain actor, role, action, IP, user agent, and timestamp for 180 days.
activityLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 180 * 24 * 60 * 60 });
activityLogSchema.index({ userId: 1, createdAt: -1 });
export default mongoose.model('ActivityLog', activityLogSchema);
