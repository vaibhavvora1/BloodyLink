import mongoose from 'mongoose';
import { env } from '../config/env.js';

const retentionDays = env.PAGE_VIEW_RETENTION_DAYS;
const pageViewSchema = new mongoose.Schema({
  pagePath: { type: String, required: true, maxlength: 200 },
  date: { type: String, required: true, index: true },
  deviceType: { type: String, enum: ['mobile', 'tablet', 'desktop', 'unknown'], default: 'unknown' },
  referrer: { type: String, maxlength: 200, default: '' },
  visitorHash: { type: String, required: true, maxlength: 64 },
  expireAt: { type: Date, required: true }
}, { timestamps: { createdAt: true, updatedAt: false }, strict: 'throw' });

// Consented page-view events expire according to PAGE_VIEW_RETENTION_DAYS (90 by default).
pageViewSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });
pageViewSchema.index({ date: -1, pagePath: 1 });
pageViewSchema.statics.retentionDays = retentionDays;
export default mongoose.model('PageView', pageViewSchema);
