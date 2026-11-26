import mongoose from 'mongoose';

export const SOCIAL_PLATFORMS = [
  'instagram',
  'facebook',
  'x',
  'linkedin',
  'youtube',
  'whatsapp',
  'telegram'
];

const socialLinkSchema = new mongoose.Schema(
  {
    platform: {
      type: String,
      required: true,
      enum: SOCIAL_PLATFORMS,
      lowercase: true,
      trim: true
    },
    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2048
    },
    isVisible: {
      type: Boolean,
      default: true
    }
  },
  { _id: false, strict: 'throw' }
);

const siteSettingsSchema = new mongoose.Schema(
  {
    _id: { type: String, default: 'site-settings' },
    contactEmail: { type: String, default: '', trim: true, maxlength: 254 },
    contactPhone: { type: String, default: '', trim: true, maxlength: 30 },
    socialLinks: { type: [socialLinkSchema], default: [] },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null }
  },
  { timestamps: true, strict: 'throw' }
);

export default mongoose.model('SiteSettings', siteSettingsSchema);
