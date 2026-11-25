import mongoose from 'mongoose';

const linkSchema = new mongoose.Schema({
  label: { type: String, trim: true, maxlength: 60, required: true },
  url: { type: String, trim: true, maxlength: 2048, default: '' },
  icon: { type: String, trim: true, maxlength: 40, default: 'link-45deg' },
  enabled: { type: Boolean, default: true },
  visible: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
}, { _id: true, strict: 'throw' });

const navLinkSchema = new mongoose.Schema({
  label: { type: String, required: true, trim: true, maxlength: 60 },
  path: { type: String, required: true, trim: true, maxlength: 2048 },
  order: { type: Number, min: 0, max: 1000, default: 0 },
  isVisible: { type: Boolean, default: true },
  openInNewTab: { type: Boolean, default: false },
  type: { type: String, enum: ['link', 'button'], default: 'link' },
  requiresAuth: { type: Boolean, default: false },
  roles: { type: [String], enum: ['donor', 'patient', 'admin'], default: [] }
}, { strict: 'throw' });

const footerSectionSchema = new mongoose.Schema({
  sectionId: { type: String, required: true, match: /^[a-z0-9-]{1,60}$/ },
  title: { type: String, required: true, trim: true, maxlength: 80 },
  order: { type: Number, min: 0, max: 1000, default: 0 },
  isVisible: { type: Boolean, default: true }
}, { _id: false, strict: 'throw' });

const footerLinkSchema = new mongoose.Schema({
  sectionId: { type: String, required: true, match: /^[a-z0-9-]{1,60}$/ },
  label: { type: String, required: true, trim: true, maxlength: 60 },
  path: { type: String, required: true, trim: true, maxlength: 2048 },
  order: { type: Number, min: 0, max: 1000, default: 0 },
  isVisible: { type: Boolean, default: true },
  openInNewTab: { type: Boolean, default: false }
}, { strict: 'throw' });

const socialLinkSchema = new mongoose.Schema({
  platform: { type: String, required: true, trim: true, maxlength: 40 },
  url: { type: String, required: true, trim: true, maxlength: 2048 },
  isVisible: { type: Boolean, default: false }
}, { strict: 'throw' });

const siteConfigSchema = new mongoose.Schema({
  logoUrl: { type: String, default: '/logo.svg', maxlength: 2048 },
  siteName: { type: String, default: 'Bloodlink', maxlength: 80 },
  tagline: { type: String, default: 'share life, give blood', maxlength: 160 },
  contactEmail: { type: String, default: '', maxlength: 254 },
  contactPhone: { type: String, default: '', maxlength: 30 },
  address: { type: String, default: '', maxlength: 300 },
  copyrightText: { type: String, default: '© {year} Bloodlink. All rights reserved.', maxlength: 200 },
  socialLinks: { type: [socialLinkSchema], default: [] }
}, { _id: false, strict: 'throw' });

const settingsSchema = new mongoose.Schema({
  _id: { type: String, default: 'site-settings' },
  siteDefaultsSeeded: { type: Boolean, default: false, select: false },
  navLinks: { type: [navLinkSchema], default: [] },
  footerSections: { type: [footerSectionSchema], default: [] },
  footerLinks: { type: [footerLinkSchema], default: [] },
  siteConfig: { type: siteConfigSchema, default: () => ({}) },
  branding: {
    siteName: { type: String, default: 'Bloodlink', maxlength: 80 },
    tagline: { type: String, default: 'Share life, give blood', maxlength: 160 },
    logoLight: { type: String, default: '/logo.svg', maxlength: 2048 },
    favicon: { type: String, default: '/favicon.ico', maxlength: 2048 },
    footerLogo: { type: String, default: '/logo.svg', maxlength: 2048 }
  },
  contact: {
    email: { type: String, default: '', maxlength: 254 },
    phone: { type: String, default: '', maxlength: 20 },
    whatsappNumber: { type: String, default: '', maxlength: 20 },
    address: { type: String, default: '', maxlength: 300 },
    mapsUrl: { type: String, default: '', maxlength: 2048 },
    workingHours: { type: String, default: '', maxlength: 160 },
    emergencyHelpline: { type: String, default: '', maxlength: 160 }
  },
  socials: {
    instagram: { type: linkSchema, default: () => ({ label: 'Instagram', icon: 'instagram', url: '', enabled: false }) },
    facebook: { type: linkSchema, default: () => ({ label: 'Facebook', icon: 'facebook', url: '', enabled: false }) },
    x: { type: linkSchema, default: () => ({ label: 'X', icon: 'twitter-x', url: '', enabled: false }) },
    linkedin: { type: linkSchema, default: () => ({ label: 'LinkedIn', icon: 'linkedin', url: '', enabled: false }) },
    youtube: { type: linkSchema, default: () => ({ label: 'YouTube', icon: 'youtube', url: '', enabled: false }) },
    whatsappChannel: { type: linkSchema, default: () => ({ label: 'WhatsApp', icon: 'whatsapp', url: '', enabled: false }) },
    telegram: { type: linkSchema, default: () => ({ label: 'Telegram', icon: 'telegram', url: '', enabled: false }) }
  },
  customLinks: { type: [linkSchema], default: [] },
  navbar: {
    items: { type: [new mongoose.Schema({
      label: { type: String, required: true, trim: true, maxlength: 60 },
      path: { type: String, required: true, trim: true, maxlength: 2048 },
      visible: { type: Boolean, default: true },
      order: { type: Number, default: 0 },
      showWhen: { type: String, enum: ['always', 'logged-in', 'logged-out'], default: 'always' },
      roles: { type: [String], enum: ['donor', 'patient', 'admin'], default: [] }
    }, { _id: true, strict: 'throw' })], default: [] },
    ctaText: { type: String, default: 'Request Blood', maxlength: 50 },
    ctaLink: { type: String, default: '/patient/request', maxlength: 2048 }
  },
  footer: {
    columns: { type: [new mongoose.Schema({
      title: { type: String, required: true, trim: true, maxlength: 80 },
      visible: { type: Boolean, default: true },
      order: { type: Number, default: 0 },
      links: { type: [linkSchema], default: [] }
    }, { _id: true, strict: 'throw' })], default: [] },
    about: { type: String, default: '', maxlength: 1000 },
    copyright: { type: String, default: '', maxlength: 200 },
    urgentHelp: { type: String, default: '', maxlength: 240 },
    newsletterEnabled: { type: Boolean, default: false }
  },
  seo: {
    title: { type: String, default: 'Bloodlink', maxlength: 100 },
    description: { type: String, default: '', maxlength: 300 },
    shareImage: { type: String, default: '', maxlength: 2048 }
  },
  maintenance: {
    enabled: { type: Boolean, default: false },
    message: { type: String, default: 'We are performing scheduled maintenance. Please check back soon.', maxlength: 300 }
  },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null }
}, { timestamps: true, strict: 'throw', minimize: false });

export default mongoose.model('SiteSettings', settingsSchema);
