import test from 'node:test';
import assert from 'node:assert/strict';
import SiteSettings from '../src/models/SiteSettings.js';
import { DEFAULT_SETTINGS, safeSettings } from '../src/services/siteSettings.service.js';
import { SITE_CONFIG_DEFAULTS } from '../seeds/siteDefaults.js';
import { toPublicSiteConfig } from '../src/services/siteConfig.service.js';
import { siteConfigSchemas } from '../src/validations/siteConfig.validation.js';
import { settingsSchema } from '../src/validations/settings.validation.js';

const copyDefaults = () => JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

test('default MongoDB settings document validates with blank optional social URLs', () => {
  const document = new SiteSettings({
    _id: 'site-settings',
    ...copyDefaults(),
    ...SITE_CONFIG_DEFAULTS,
    siteDefaultsSeeded: true
  });
  assert.equal(document.validateSync(), undefined);
});

test('default navigation, footer, and site settings pass site-config validation', () => {
  for (const link of SITE_CONFIG_DEFAULTS.navLinks) {
    assert.equal(siteConfigSchemas.navLink.safeParse(link).success, true);
  }
  for (const section of SITE_CONFIG_DEFAULTS.footerSections) {
    assert.equal(siteConfigSchemas.footerSection.safeParse(section).success, true);
  }
  for (const link of SITE_CONFIG_DEFAULTS.footerLinks) {
    assert.equal(siteConfigSchemas.footerLink.safeParse(link).success, true);
  }
  assert.equal(siteConfigSchemas.settings.safeParse(SITE_CONFIG_DEFAULTS.siteConfig).success, true);
});

test('site link validation permits supported URL schemes but rejects script and data URLs', () => {
  const valid = { label: 'Contact', path: 'mailto:help@example.com', order: 0, isVisible: true, openInNewTab: false, type: 'link' };
  assert.equal(siteConfigSchemas.navLink.safeParse(valid).success, true);
  for (const path of ['javascript:alert(1)', 'data:text/html,hi', '//evil.example']) {
    assert.equal(siteConfigSchemas.navLink.safeParse({ ...valid, path }).success, false);
  }
});

test('site link labels are sanitized before storage', () => {
  const parsed = siteConfigSchemas.navLink.safeParse({
    label: '<b>About</b>',
    path: '/about',
    order: 0,
    isVisible: true,
    openInNewTab: false,
    type: 'link'
  });
  assert.equal(parsed.success, true);
  assert.equal(parsed.data.label, 'About');
});

test('public site config omits hidden navigation, footer sections, links, and socials', () => {
  const config = toPublicSiteConfig({
    navLinks: [
      { id: 'hidden', label: 'Hidden', order: 0, isVisible: false },
      { id: 'shown', label: 'Shown', order: 1, isVisible: true }
    ],
    footerSections: [
      { sectionId: 'hidden', title: 'Hidden', order: 0, isVisible: false },
      { sectionId: 'shown', title: 'Shown', order: 1, isVisible: true }
    ],
    footerLinks: [
      { id: 'hidden-link', sectionId: 'shown', label: 'Hidden link', order: 0, isVisible: false },
      { id: 'shown-link', sectionId: 'shown', label: 'Shown link', order: 1, isVisible: true }
    ],
    settings: { socialLinks: [
      { platform: 'Instagram', url: 'https://instagram.com/example', isVisible: true },
      { platform: 'Facebook', url: 'https://facebook.com/example', isVisible: false },
      { platform: 'X', url: '', isVisible: true }
    ] }
  });
  assert.deepEqual(config.navbar.map((link) => link.label), ['Shown']);
  assert.deepEqual(config.footer.map((section) => section.title), ['Shown']);
  assert.deepEqual(config.footer[0].links.map((link) => link.label), ['Shown link']);
  assert.deepEqual(config.settings.socialLinks.map((link) => link.platform), ['Instagram']);
});

test('settings accept an HTTPS Telegram channel URL on t.me', () => {
  const settings = copyDefaults();
  settings.socials.telegram.url = 'https://t.me/bloodlink';
  settings.socials.telegram.enabled = true;
  assert.equal(settingsSchema.safeParse(settings).success, true);
});

test('settings reject social URLs outside the configured platform domain', () => {
  const settings = copyDefaults();
  settings.socials.instagram.url = 'https://example.com/bloodlink';
  settings.socials.instagram.enabled = true;
  assert.equal(settingsSchema.safeParse(settings).success, false);
});

test('settings reject phone values without a valid digit count', () => {
  const settings = copyDefaults();
  settings.contact.phone = '----------';
  assert.equal(settingsSchema.safeParse(settings).success, false);
});

test('settings reject unknown fields and serialize without persistence metadata', () => {
  const settings = copyDefaults();
  settings.unrecognized = true;
  assert.equal(settingsSchema.safeParse(settings).success, false);

  const safe = safeSettings({
    _id: 'site-settings',
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-02-01T00:00:00.000Z'),
    updatedBy: 'admin-id',
    branding: { siteName: 'Bloodlink', _id: 'nested-id' }
  });
  assert.equal(safe.createdAt, undefined);
  assert.equal(safe.updatedBy, undefined);
  assert.equal(safe.branding._id, undefined);
  assert.ok(safe.updatedAt);
});
