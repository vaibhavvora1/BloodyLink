import SiteSettings from '../models/SiteSettings.js';

let publicConfigCache = null;
let publicConfigExpiresAt = 0;

const byOrder = (left, right) => left.order - right.order;
const publicLink = ({ _id, ...item }) => ({ ...item, id: String(_id) });
const sectionLink = ({ _id, ...item }) => ({ ...item, id: String(_id) });

export function invalidateSiteConfigCache() {
  publicConfigCache = null;
  publicConfigExpiresAt = 0;
}

export async function getAdminSiteConfig() {
  const settings = await SiteSettings.findById('site-settings').select('+siteDefaultsSeeded').lean();
  if (!settings) throw new Error('Site configuration has not been seeded.');
  return {
    navLinks: (settings.navLinks || []).map(publicLink).sort(byOrder),
    footerSections: (settings.footerSections || []).sort(byOrder),
    footerLinks: (settings.footerLinks || []).map(sectionLink).sort(byOrder),
    settings: {
      ...settings.siteConfig,
      socialLinks: (settings.siteConfig?.socialLinks || []).map(({ _id, ...link }) => link)
    }
  };
}

export function toPublicSiteConfig(adminConfig) {
  return {
    navbar: adminConfig.navLinks.filter((item) => item.isVisible).sort(byOrder),
    footer: adminConfig.footerSections.filter((section) => section.isVisible).sort(byOrder).map((section) => ({
      ...section,
      links: adminConfig.footerLinks.filter((link) => link.sectionId === section.sectionId && link.isVisible).sort(byOrder)
    })),
    settings: {
      ...adminConfig.settings,
      socialLinks: (adminConfig.settings?.socialLinks || []).filter((link) => link.isVisible && link.url)
    }
  };
}

export async function getPublicSiteConfig() {
  if (publicConfigCache && publicConfigExpiresAt > Date.now()) return publicConfigCache;
  const adminConfig = await getAdminSiteConfig();
  publicConfigCache = toPublicSiteConfig(adminConfig);
  publicConfigExpiresAt = Date.now() + 60_000;
  return publicConfigCache;
}

export async function saveSiteConfig(document) {
  await document.save();
  invalidateSiteConfigCache();
  return getAdminSiteConfig();
}
