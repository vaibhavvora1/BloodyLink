import SiteSettings from '../models/SiteSettings.js';

const CACHE_TTL_MS = 60_000;
let publicConfigCache = null;
let publicConfigExpiresAt = 0;

const emptyConfig = () => ({
  contactEmail: '',
  contactPhone: '',
  socialLinks: []
});

export function invalidateSiteConfigCache() {
  publicConfigCache = null;
  publicConfigExpiresAt = 0;
}

function formatAdminSettings(doc) {
  if (!doc) return emptyConfig();
  return {
    contactEmail: doc.contactEmail || '',
    contactPhone: doc.contactPhone || '',
    socialLinks: (doc.socialLinks || []).map(({ platform, url, isVisible }) => ({
      platform,
      url,
      isVisible: Boolean(isVisible)
    }))
  };
}

export function toPublicSiteConfig(doc) {
  const formatted = formatAdminSettings(doc);
  return {
    contactEmail: formatted.contactEmail,
    contactPhone: formatted.contactPhone,
    socialLinks: formatted.socialLinks.filter(
      (item) => item.isVisible && item.url && item.url.startsWith('https://')
    )
  };
}

export async function getAdminSiteSettings() {
  const doc = await SiteSettings.findById('site-settings').lean();
  return formatAdminSettings(doc);
}

export async function getPublicSiteConfig() {
  if (publicConfigCache && publicConfigExpiresAt > Date.now()) {
    return publicConfigCache;
  }
  const doc = await SiteSettings.findById('site-settings').lean();
  publicConfigCache = toPublicSiteConfig(doc);
  publicConfigExpiresAt = Date.now() + CACHE_TTL_MS;
  return publicConfigCache;
}

export async function updateAdminSiteSettings(payload, adminId) {
  const updated = await SiteSettings.findByIdAndUpdate(
    'site-settings',
    {
      $set: {
        contactEmail: payload.contactEmail,
        contactPhone: payload.contactPhone,
        socialLinks: payload.socialLinks,
        updatedBy: adminId || null
      }
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  ).lean();

  invalidateSiteConfigCache();
  return formatAdminSettings(updated);
}
