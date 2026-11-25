import SiteSettings from '../models/SiteSettings.js';
import SettingsAuditLog from '../models/SettingsAuditLog.js';

export const DEFAULT_SETTINGS = Object.freeze({
  branding: { siteName: 'Bloodlink', tagline: 'Share life, give blood', logoLight: '/logo.svg', favicon: '/favicon.ico', footerLogo: '/logo.svg' },
  contact: { email: '', phone: '', whatsappNumber: '', address: '', mapsUrl: '', workingHours: '', emergencyHelpline: '' },
  socials: {
    instagram: { label: 'Instagram', url: '', icon: 'instagram', enabled: false, visible: true, order: 0 },
    facebook: { label: 'Facebook', url: '', icon: 'facebook', enabled: false, visible: true, order: 1 },
    x: { label: 'X', url: '', icon: 'twitter-x', enabled: false, visible: true, order: 2 },
    linkedin: { label: 'LinkedIn', url: '', icon: 'linkedin', enabled: false, visible: true, order: 3 },
    youtube: { label: 'YouTube', url: '', icon: 'youtube', enabled: false, visible: true, order: 4 },
    whatsappChannel: { label: 'WhatsApp', url: '', icon: 'whatsapp', enabled: false, visible: true, order: 5 },
    telegram: { label: 'Telegram', url: '', icon: 'telegram', enabled: false, visible: true, order: 6 }
  },
  customLinks: [],
  navbar: {
    items: [
      { label: 'Home', path: '/', visible: true, order: 0, showWhen: 'always', roles: [] },
      { label: 'Blood Availability', path: '/availability', visible: true, order: 1, showWhen: 'always', roles: [] },
      { label: 'Find Donors', path: '/donors', visible: true, order: 2, showWhen: 'logged-out', roles: [] },
      { label: 'Donor Dashboard', path: '/donor/dashboard', visible: true, order: 3, showWhen: 'logged-in', roles: ['donor'] },
      { label: 'Donor Requests', path: '/donor/requests', visible: true, order: 4, showWhen: 'logged-in', roles: ['donor'] },
      { label: 'Donor Profile', path: '/donor/profile', visible: true, order: 5, showWhen: 'logged-in', roles: ['donor'] },
      { label: 'Patient Dashboard', path: '/patient/dashboard', visible: true, order: 6, showWhen: 'logged-in', roles: ['patient'] },
      { label: 'Create Request', path: '/patient/request', visible: true, order: 7, showWhen: 'logged-in', roles: ['patient'] },
      { label: 'Patient Profile', path: '/patient/profile', visible: true, order: 8, showWhen: 'logged-in', roles: ['patient'] },
      { label: 'Admin Dashboard', path: '/admin/dashboard', visible: true, order: 9, showWhen: 'logged-in', roles: ['admin'] },
      { label: 'Blood Stock', path: '/admin/blood-stock', visible: true, order: 10, showWhen: 'logged-in', roles: ['admin'] },
      { label: 'Users', path: '/admin/users', visible: true, order: 11, showWhen: 'logged-in', roles: ['admin'] },
      { label: 'Activity', path: '/admin/activity', visible: true, order: 12, showWhen: 'logged-in', roles: ['admin'] },
      { label: 'Analytics', path: '/admin/analytics', visible: true, order: 13, showWhen: 'logged-in', roles: ['admin'] },
      { label: 'Site Settings', path: '/admin/settings', visible: true, order: 14, showWhen: 'logged-in', roles: ['admin'] }
    ],
    ctaText: 'Request Blood',
    ctaLink: '/patient/request'
  },
  footer: {
    columns: [
      { title: 'Quick Links', visible: true, order: 0, links: [
        { label: 'Home', url: '/', icon: '', enabled: true, visible: true, order: 0 },
        { label: 'About Us', url: '/about', icon: '', enabled: true, visible: true, order: 1 },
        { label: 'How It Works', url: '/how-it-works', icon: '', enabled: true, visible: true, order: 2 },
        { label: 'Find Donors', url: '/donors', icon: '', enabled: true, visible: true, order: 3 },
        { label: 'Request Blood', url: '/patient/request', icon: '', enabled: true, visible: true, order: 4 },
        { label: 'Live Blood Stock', url: '/availability', icon: '', enabled: true, visible: true, order: 5 }
      ] },
      { title: 'Help & Support', visible: true, order: 1, links: [
        { label: 'FAQ', url: '/faq', icon: '', enabled: true, visible: true, order: 0 },
        { label: 'Contact Us', url: '/contact', icon: '', enabled: true, visible: true, order: 1 },
        { label: 'Eligibility Guide', url: '/how-it-works', icon: '', enabled: true, visible: true, order: 2 }
      ] },
      { title: 'Legal & Compliance', visible: true, order: 2, links: [
        { label: 'Privacy Policy', url: '/privacy-policy', icon: '', enabled: true, visible: true, order: 0 },
        { label: 'Terms of Service', url: '/terms', icon: '', enabled: true, visible: true, order: 1 },
        { label: 'Cookie Policy', url: '/cookie-policy', icon: '', enabled: true, visible: true, order: 2 },
        { label: 'Medical Disclaimer', url: '/medical-disclaimer', icon: '', enabled: true, visible: true, order: 3 }
      ] }
    ],
    about: 'Connecting voluntary blood donors with patients across India.',
    copyright: 'All rights reserved.',
    urgentHelp: 'Need blood urgently? Find help from verified donors.',
    newsletterEnabled: false
  },
  seo: { title: 'Bloodlink', description: 'Connect with voluntary blood donors and patients across India.', shareImage: '' },
  maintenance: { enabled: false, message: 'We are performing scheduled maintenance. Please check back soon.' }
});

let publicCache = null;
let cacheExpiresAt = 0;

const stripIdentifiers = (value) => {
  if (Array.isArray(value)) return value.map(stripIdentifiers);
  if (!value || typeof value !== 'object' || value instanceof Date) return value;
  return Object.fromEntries(Object.entries(value)
    .filter(([key]) => !['_id', '__v', 'createdAt', 'updatedBy', 'navLinks', 'footerSections', 'footerLinks', 'siteConfig', 'siteDefaultsSeeded'].includes(key))
    .map(([key, child]) => [key, stripIdentifiers(child)]));
};

export const safeSettings = (settings) => ({
  ...stripIdentifiers(settings),
  ...(settings.updatedAt ? { updatedAt: settings.updatedAt } : {})
});

export const getSettings = async () => {
  let settings = await SiteSettings.findById('site-settings').lean();
  if (!settings) {
    try { settings = await SiteSettings.create({ _id: 'site-settings', ...DEFAULT_SETTINGS }).then((doc) => doc.toObject()); }
    catch (error) {
      if (error.code !== 11000) throw error;
      settings = await SiteSettings.findById('site-settings').lean();
    }
  }
  settings.socials = { ...DEFAULT_SETTINGS.socials, ...settings.socials };
  return settings;
};

export const getPublicSettings = async () => {
  if (publicCache && cacheExpiresAt > Date.now()) return publicCache;
  publicCache = safeSettings(await getSettings());
  cacheExpiresAt = Date.now() + 60_000;
  return publicCache;
};

export const invalidatePublicSettings = () => {
  publicCache = null;
  cacheExpiresAt = 0;
};

const diffValues = (previous, next, prefix = '') => {
  const changes = [];
  for (const key of Object.keys(next)) {
    const path = prefix ? `${prefix}.${key}` : key;
    const before = previous?.[key];
    const after = next[key];
    if (JSON.stringify(before) === JSON.stringify(after)) continue;
    if (before && after && typeof before === 'object' && typeof after === 'object' && !Array.isArray(before) && !Array.isArray(after)) {
      changes.push(...diffValues(before, after, path));
    } else {
      changes.push({ field: path, oldValue: before ?? null, newValue: after ?? null });
    }
  }
  return changes;
};

export const saveSettings = async ({ data, actorId, ip, action = 'settings.updated' }) => {
  const current = await getSettings();
  const changes = diffValues(current, data);
  const saved = await SiteSettings.findByIdAndUpdate(
    'site-settings',
    { $set: { ...data, updatedBy: actorId } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  ).lean();
  try {
    if (changes.length || action !== 'settings.updated') {
      await SettingsAuditLog.create({ actorId, action, changes, ip: String(ip || '').slice(0, 64) });
    }
  } finally {
    invalidatePublicSettings();
  }
  return saved;
};
