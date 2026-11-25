import { z } from 'zod';

const sanitizeText = (value) => value.replace(/<[^>]*>/g, '').replace(/[\u0000-\u001f\u007f]/g, '').trim();
const text = (max, min = 0) => z.string().max(max).transform(sanitizeText).pipe(z.string().min(min).max(max));
const safeUrl = z.string().trim().max(2048).refine((value) => {
  if (/[<>"'\u0000-\u001f]/.test(value)) return false;
  if (/^\/(?!\/|\\)/.test(value)) return !/[<>"'\\\u0000-\u001f]/.test(value);
  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      return ['http:', 'https:'].includes(url.protocol) && !!url.hostname && !url.username && !url.password;
    } catch { return false; }
  }
  if (/^mailto:/i.test(value)) return /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+(?:\?.*)?$/i.test(value);
  if (/^tel:/i.test(value)) return /^tel:\+?[0-9][0-9(). -]{5,24}$/.test(value);
  return false;
}, 'Use an internal path or a valid HTTP(S), mailto, or tel URL.')
  .transform(sanitizeText);
const imageUrl = safeUrl.refine((value) => /^\/(?!\/)/.test(value) || /^https?:\/\//i.test(value), 'Use a site path or HTTP(S) image URL.');

const navLinkSchema = z.object({
  label: text(60, 1),
  path: safeUrl,
  order: z.number().int().min(0).max(1000),
  isVisible: z.boolean(),
  openInNewTab: z.boolean(),
  type: z.enum(['link', 'button']),
  requiresAuth: z.boolean().optional(),
  roles: z.array(z.enum(['donor', 'patient', 'admin'])).max(3).optional()
}).strict();

const footerSectionSchema = z.object({
  sectionId: z.string().regex(/^[a-z0-9-]{1,60}$/),
  title: text(80, 1),
  order: z.number().int().min(0).max(1000),
  isVisible: z.boolean()
}).strict();

const footerLinkSchema = z.object({
  sectionId: z.string().regex(/^[a-z0-9-]{1,60}$/),
  label: text(60, 1),
  path: safeUrl,
  order: z.number().int().min(0).max(1000),
  isVisible: z.boolean(),
  openInNewTab: z.boolean()
}).strict();

const settingsSchema = z.object({
  logoUrl: imageUrl,
  siteName: text(80, 1),
  tagline: text(160),
  contactEmail: z.string().trim().max(254).email().or(z.literal('')),
  contactPhone: z.string().trim().max(30).regex(/^\+?[0-9 ()-]*$/),
  address: text(300),
  copyrightText: text(200),
  socialLinks: z.array(z.object({
    platform: text(40, 1),
    url: safeUrl,
    isVisible: z.boolean()
  }).strict()).max(20)
}).strict();

const id = z.string().regex(/^[a-f\d]{24}$/i);
const reorderSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('navbar'), ids: z.array(id).max(100) }).strict(),
  z.object({ kind: z.literal('footerSections'), ids: z.array(z.string().regex(/^[a-z0-9-]{1,60}$/)).max(30) }).strict(),
  z.object({
    kind: z.literal('footerLinks'),
    sectionId: z.string().regex(/^[a-z0-9-]{1,60}$/),
    ids: z.array(id).max(100)
  }).strict()
]);

export const siteConfigSchemas = {
  navLink: navLinkSchema,
  footerSection: footerSectionSchema,
  footerLink: footerLinkSchema,
  settings: settingsSchema,
  reorder: reorderSchema,
  id
};
