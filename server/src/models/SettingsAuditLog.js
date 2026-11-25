import mongoose from 'mongoose';

const settingsAuditLogSchema = new mongoose.Schema({
  actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
  action: { type: String, enum: ['settings.updated', 'settings.reset', 'settings.uploaded'], required: true },
  changes: [{
    field: { type: String, required: true, maxlength: 120 },
    oldValue: { type: mongoose.Schema.Types.Mixed },
    newValue: { type: mongoose.Schema.Types.Mixed }
  }],
  ip: { type: String, maxlength: 64, default: '' }
}, { timestamps: true, strict: 'throw' });

settingsAuditLogSchema.index({ createdAt: -1 });
export default mongoose.model('SettingsAuditLog', settingsAuditLogSchema);
