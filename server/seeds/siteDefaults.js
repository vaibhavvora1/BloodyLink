import SiteSettings from '../src/models/SiteSettings.js';
import { env } from '../src/config/env.js';
import { DEFAULT_SETTINGS } from '../src/services/siteSettings.service.js';
import { invalidateSiteConfigCache } from '../src/services/siteConfig.service.js';

const navLinkDefaults = [
  ['Home', '/', 'link'],
  ['About', '/about', 'link'],
  ['How It Works', '/how-it-works', 'link'],
  ['Find Donors', '/donors', 'link'],
  ['Request Blood', '/patient/request', 'link', true, ['patient']],
  ['Donate Blood', '/register', 'button'],
  ['FAQ', '/faq', 'link'],
  ['Contact', '/contact', 'link'],
  ['Login', '/login', 'button'],
  ['Register', '/register', 'button']
].map(([label, path, type, requiresAuth = false, roles = []], order) => ({
  label, path, type, requiresAuth, roles, order, isVisible: true, openInNewTab: false
}));

const sectionDefaults = [
  { sectionId: 'quick-links', title: 'Quick Links', order: 0 },
  { sectionId: 'for-donors', title: 'For Donors', order: 1 },
  { sectionId: 'for-patients', title: 'For Patients', order: 2 },
  { sectionId: 'legal', title: 'Legal', order: 3 },
  { sectionId: 'contact', title: 'Contact', order: 4 }
].map((section) => ({ ...section, isVisible: true }));

const footerLinkDefaults = [
  ['quick-links', 'Home', '/'],
  ['quick-links', 'About', '/about'],
  ['quick-links', 'How It Works', '/how-it-works'],
  ['quick-links', 'FAQ', '/faq'],
  ['for-donors', 'Become a Donor', '/register?role=donor'],
  ['for-donors', 'Donor Login', '/login?role=donor'],
  ['for-donors', 'Eligibility', '/how-it-works'],
  ['for-patients', 'Request Blood', '/patient/request'],
  ['for-patients', 'Patient Login', '/login?role=patient'],
  ['for-patients', 'Find Donors', '/donors'],
  ['legal', 'Privacy Policy', '/privacy-policy'],
  ['legal', 'Terms of Service', '/terms'],
  ['legal', 'Cookie Policy', '/cookie-policy'],
  ['contact', env.SITE_CONTACT_EMAIL ? 'Email' : 'Email (add in site settings)', env.SITE_CONTACT_EMAIL ? `mailto:${env.SITE_CONTACT_EMAIL}` : '/contact'],
  ['contact', env.SITE_CONTACT_PHONE ? 'Phone' : 'Phone (add in site settings)', env.SITE_CONTACT_PHONE ? `tel:${env.SITE_CONTACT_PHONE}` : '/contact'],
  ['contact', env.SITE_ADDRESS ? 'Address' : 'Address (add in site settings)', '/contact']
].map(([sectionId, label, path], order) => ({
  sectionId, label, path, order, isVisible: true, openInNewTab: false
}));

export const SITE_CONFIG_DEFAULTS = Object.freeze({
  navLinks: navLinkDefaults,
  footerSections: sectionDefaults,
  footerLinks: footerLinkDefaults,
  siteConfig: {
    logoUrl: '/logo.svg',
    siteName: 'Bloodlink',
    tagline: 'share life, give blood',
    contactEmail: env.SITE_CONTACT_EMAIL,
    contactPhone: env.SITE_CONTACT_PHONE,
    address: env.SITE_ADDRESS,
    copyrightText: '© {year} Bloodlink. All rights reserved.',
    socialLinks: []
  }
});

const seedDocument = () => ({
  _id: 'site-settings',
  ...DEFAULT_SETTINGS,
  ...SITE_CONFIG_DEFAULTS,
  siteDefaultsSeeded: true
});

export async function seedSiteDefaults({ reset = false } = {}) {
  let document = await SiteSettings.findById('site-settings').select('+siteDefaultsSeeded');
  if (!document) {
    document = await SiteSettings.create(seedDocument());
  } else if (reset) {
    Object.assign(document, SITE_CONFIG_DEFAULTS, { siteDefaultsSeeded: true });
    await document.save();
  } else if (!document.siteDefaultsSeeded) {
    const updates = {};
    for (const field of ['navLinks', 'footerSections', 'footerLinks']) {
      if (!document[field]?.length) updates[field] = SITE_CONFIG_DEFAULTS[field];
    }
    if (!document.siteConfig) updates.siteConfig = SITE_CONFIG_DEFAULTS.siteConfig;
    else {
      const current = document.siteConfig.toObject();
      const missing = Object.fromEntries(Object.entries(SITE_CONFIG_DEFAULTS.siteConfig)
        .filter(([key, value]) => current[key] === undefined || current[key] === null
          || (['contactEmail', 'contactPhone', 'address'].includes(key) && !current[key] && value)));
      if (Object.keys(missing).length) updates.siteConfig = { ...current, ...missing };
    }
    Object.assign(document, updates, { siteDefaultsSeeded: true });
    await document.save();
  }
  invalidateSiteConfigCache();
  return document;
}
