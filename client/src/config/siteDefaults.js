const link = (label, path, type = 'link', requiresAuth = false, roles = []) => ({
  id: `nav-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  label, path, type, requiresAuth, roles, isVisible: true, openInNewTab: false
});

export const SITE_CONFIG_DEFAULTS = {
  navbar: [
    link('Home', '/'),
    link('About', '/about'),
    link('How It Works', '/how-it-works'),
    link('Find Donors', '/donors'),
    link('Request Blood', '/patient/request', 'link', true, ['patient']),
    link('Donate Blood', '/register', 'button'),
    link('FAQ', '/faq'),
    link('Contact', '/contact'),
    link('Login', '/login', 'button'),
    link('Register', '/register', 'button')
  ].map((item, order) => ({ ...item, order })),
  footer: [
    { sectionId: 'quick-links', title: 'Quick Links', order: 0, isVisible: true, links: [
      ['Home', '/'], ['About', '/about'], ['How It Works', '/how-it-works'], ['FAQ', '/faq']
    ] },
    { sectionId: 'for-donors', title: 'For Donors', order: 1, isVisible: true, links: [
      ['Become a Donor', '/register?role=donor'], ['Donor Login', '/login?role=donor'], ['Eligibility', '/how-it-works']
    ] },
    { sectionId: 'for-patients', title: 'For Patients', order: 2, isVisible: true, links: [
      ['Request Blood', '/patient/request'], ['Patient Login', '/login?role=patient'], ['Find Donors', '/donors']
    ] },
    { sectionId: 'legal', title: 'Legal', order: 3, isVisible: true, links: [
      ['Privacy Policy', '/privacy-policy'], ['Terms of Service', '/terms'], ['Cookie Policy', '/cookie-policy']
    ] },
    { sectionId: 'contact', title: 'Contact', order: 4, isVisible: true, links: [
      ['Email (add in site settings)', '/contact'],
      ['Phone (add in site settings)', '/contact'],
      ['Address (add in site settings)', '/contact']
    ] }
  ].map((section) => ({ ...section, links: section.links.map(([label, path], order) => ({
    id: `${section.sectionId}-${order}`, sectionId: section.sectionId, label, path, order, isVisible: true, openInNewTab: false
  })) })),
  settings: {
    logoUrl: '/logo.svg',
    siteName: 'Bloodlink',
    tagline: 'share life, give blood',
    contactEmail: '',
    contactPhone: '',
    address: '',
    copyrightText: '© {year} Bloodlink. All rights reserved.',
    socialLinks: []
  }
};

export function withSiteConfigFallback(config = {}) {
  return {
    navbar: Array.isArray(config.navbar) && config.navbar.length ? config.navbar : SITE_CONFIG_DEFAULTS.navbar,
    footer: Array.isArray(config.footer) && config.footer.length ? config.footer : SITE_CONFIG_DEFAULTS.footer,
    settings: { ...SITE_CONFIG_DEFAULTS.settings, ...(config.settings || {}) }
  };
}
