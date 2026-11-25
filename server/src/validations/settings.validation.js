import { z } from 'zod';

const plainText = (max, min = 0) => z.string().trim().min(min).max(max)
  .refine((value) => !/<\/?[a-z][^>]*>/i.test(value), 'HTML is not allowed.');
const secureUrl = z.string().trim().max(2048).refine((value) => {
  if (!value) return true;
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
}, 'Use a valid HTTPS URL.');
const pathOrUrl = z.string().trim().max(2048).refine((value) => {
  if (!value) return true;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
}, 'Use a site path or a valid HTTPS URL.');
const phone = z.string().trim().max(20).refine((value) => {
  if (!value) return true;
  const digits = value.replace(/\D/g, '');
  return /^\+?[0-9][0-9 ()-]*$/.test(value) && digits.length >= 7 && digits.length <= 15;
}, 'Enter a valid phone number.');
const email = z.string().trim().max(254).email().or(z.literal(''));
const icon = z.string().trim().max(40).regex(/^[a-z0-9-]*$/i);

const platformLink = (domain, label, iconName) => z.object({
  label: plainText(60, 1).default(label),
  url: secureUrl.refine((value) => {
    if (!value) return true;
    try {
      const host = new URL(value).hostname.toLowerCase();
      return host === domain || host.endsWith(`.${domain}`);
    } catch { return false; }
  }, `URL must use ${domain}.`),
  icon: icon.default(iconName),
  enabled: z.boolean(),
  visible: z.boolean().default(true),
  order: z.number().int().min(0).max(1000).default(0)
}).strict();

const customLink = z.object({
  label: plainText(60, 1),
  url: secureUrl,
  icon,
  enabled: z.boolean(),
  visible: z.boolean(),
  order: z.number().int().min(0).max(1000)
}).strict();

const menuItem = z.object({
  label: plainText(60, 1),
  path: pathOrUrl,
  visible: z.boolean(),
  order: z.number().int().min(0).max(1000),
  showWhen: z.enum(['always', 'logged-in', 'logged-out']),
  roles: z.array(z.enum(['donor', 'patient', 'admin'])).max(3)
}).strict();

const footerLink = z.object({
  label: plainText(60, 1),
  url: pathOrUrl,
  icon,
  enabled: z.boolean(),
  visible: z.boolean(),
  order: z.number().int().min(0).max(1000)
}).strict();

const footerColumn = z.object({
  title: plainText(80, 1),
  visible: z.boolean(),
  order: z.number().int().min(0).max(1000),
  links: z.array(footerLink).max(30)
}).strict();

export const settingsSchema = z.object({
  branding: z.object({
    siteName: plainText(80, 1),
    tagline: plainText(160),
    logoLight: pathOrUrl,
    favicon: pathOrUrl,
    footerLogo: pathOrUrl
  }).strict(),
  contact: z.object({
    email,
    phone,
    whatsappNumber: phone,
    address: plainText(300),
    mapsUrl: secureUrl,
    workingHours: plainText(160),
    emergencyHelpline: plainText(160)
  }).strict(),
  socials: z.object({
    instagram: platformLink('instagram.com', 'Instagram', 'instagram'),
    facebook: platformLink('facebook.com', 'Facebook', 'facebook'),
    x: platformLink('x.com', 'X', 'twitter-x'),
    linkedin: platformLink('linkedin.com', 'LinkedIn', 'linkedin'),
    youtube: platformLink('youtube.com', 'YouTube', 'youtube'),
    whatsappChannel: platformLink('whatsapp.com', 'WhatsApp', 'whatsapp'),
    telegram: platformLink('t.me', 'Telegram', 'telegram')
  }).strict(),
  customLinks: z.array(customLink).max(20),
  navbar: z.object({
    items: z.array(menuItem).max(30),
    ctaText: plainText(50),
    ctaLink: pathOrUrl
  }).strict(),
  footer: z.object({
    columns: z.array(footerColumn).max(10),
    about: plainText(1000),
    copyright: plainText(200),
    urgentHelp: plainText(240),
    newsletterEnabled: z.boolean()
  }).strict(),
  seo: z.object({
    title: plainText(100),
    description: plainText(300),
    shareImage: pathOrUrl
  }).strict(),
  maintenance: z.object({
    enabled: z.boolean(),
    message: plainText(300, 1)
  }).strict()
}).strict();

export const settingsUploadSchema = z.object({
  field: z.enum(['logoLight', 'favicon', 'footerLogo'])
}).strict();
