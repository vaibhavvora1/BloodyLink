import test from 'node:test';
import assert from 'node:assert/strict';
import SiteSettings from '../src/models/SiteSettings.js';
import { toPublicSiteConfig } from '../src/services/siteConfig.service.js';
import { siteSettingsUpdateSchema } from '../src/validations/siteConfig.validation.js';

test('SiteSettings model validates reduced schema with contactEmail, contactPhone, and socialLinks', () => {
  const doc = new SiteSettings({
    _id: 'site-settings',
    contactEmail: 'support@bloodlink.org',
    contactPhone: '+91 98765-43210',
    socialLinks: [
      { platform: 'instagram', url: 'https://instagram.com/bloodlink', isVisible: true }
    ]
  });
  assert.equal(doc.validateSync(), undefined);
});

test('siteSettingsUpdateSchema accepts valid email, phone, and https social URLs', () => {
  const parsed = siteSettingsUpdateSchema.safeParse({
    contactEmail: 'hello@bloodlink.org',
    contactPhone: '+91 98765-43210',
    socialLinks: [
      { platform: 'instagram', url: 'https://instagram.com/bloodlink', isVisible: true },
      { platform: 'telegram', url: 'https://t.me/bloodlink', isVisible: false }
    ]
  });
  assert.equal(parsed.success, true);
});

test('siteSettingsUpdateSchema rejects javascript:, data:, and http:// social URLs', () => {
  for (const url of ['javascript:alert(1)', 'data:text/html,hi', 'http://instagram.com/bloodlink']) {
    const parsed = siteSettingsUpdateSchema.safeParse({
      contactEmail: '',
      contactPhone: '',
      socialLinks: [{ platform: 'instagram', url, isVisible: true }]
    });
    assert.equal(parsed.success, false);
  }
});

test('siteSettingsUpdateSchema rejects unsupported social platforms and invalid phone numbers', () => {
  const badPlatform = siteSettingsUpdateSchema.safeParse({
    contactEmail: '',
    contactPhone: '',
    socialLinks: [{ platform: 'tiktok', url: 'https://tiktok.com/@bloodlink', isVisible: true }]
  });
  assert.equal(badPlatform.success, false);

  const badPhone = siteSettingsUpdateSchema.safeParse({
    contactEmail: '',
    contactPhone: '---',
    socialLinks: []
  });
  assert.equal(badPhone.success, false);
});

test('toPublicSiteConfig omits hidden or empty social links and returns only three fields', () => {
  const result = toPublicSiteConfig({
    contactEmail: 'help@bloodlink.org',
    contactPhone: '+91 1234567890',
    socialLinks: [
      { platform: 'instagram', url: 'https://instagram.com/bloodlink', isVisible: true },
      { platform: 'facebook', url: 'https://facebook.com/bloodlink', isVisible: false },
      { platform: 'x', url: '', isVisible: true }
    ]
  });
  assert.deepEqual(Object.keys(result).sort(), ['contactEmail', 'contactPhone', 'socialLinks']);
  assert.equal(result.socialLinks.length, 1);
  assert.equal(result.socialLinks[0].platform, 'instagram');
});
