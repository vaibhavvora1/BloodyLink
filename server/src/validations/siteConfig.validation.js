import { z } from 'zod';
import { SOCIAL_PLATFORMS } from '../models/SiteSettings.js';

const sanitizeText = (value) =>
  String(value)
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim();

const httpsSocialUrl = z
  .string()
  .max(2048)
  .transform(sanitizeText)
  .refine((value) => {
    if (!value) return false;
    if (/^(javascript|data|vbscript):/i.test(value)) return false;
    if (/[<>"'\s]/.test(value)) return false;
    try {
      const parsed = new URL(value);
      return (
        parsed.protocol === 'https:' &&
        Boolean(parsed.hostname) &&
        !parsed.username &&
        !parsed.password
      );
    } catch {
      return false;
    }
  }, 'Social URL must be a valid https:// URL.');

const contactEmailSchema = z
  .string()
  .max(254)
  .transform(sanitizeText)
  .refine(
    (val) => val === '' || z.string().email().safeParse(val).success,
    'Enter a valid contact email address.'
  );

const contactPhoneSchema = z
  .string()
  .max(30)
  .transform(sanitizeText)
  .refine((val) => {
    if (val === '') return true;
    if (!/^\+?[0-9 -]+$/.test(val)) return false;
    const digits = val.replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  }, 'Phone may contain digits, spaces, dashes, and an optional leading + (7-15 digits).');

const socialLinkSchema = z
  .object({
    platform: z
      .string()
      .transform((val) => sanitizeText(val).toLowerCase())
      .pipe(z.enum(SOCIAL_PLATFORMS)),
    url: httpsSocialUrl,
    isVisible: z.boolean().default(true)
  })
  .strict();

export const siteSettingsUpdateSchema = z
  .object({
    contactEmail: contactEmailSchema,
    contactPhone: contactPhoneSchema,
    socialLinks: z.array(socialLinkSchema).max(20)
  })
  .strict();
