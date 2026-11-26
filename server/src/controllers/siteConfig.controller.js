import {
  getAdminSiteSettings,
  getPublicSiteConfig,
  updateAdminSiteSettings
} from '../services/siteConfig.service.js';
import { siteSettingsUpdateSchema } from '../validations/siteConfig.validation.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/response.js';

export const publicConfig = asyncHandler(async (_req, res) => {
  res.set('Cache-Control', 'public, max-age=60');
  const data = await getPublicSiteConfig();
  return sendResponse(res, 200, true, 'Public site configuration.', data);
});

export const getSiteSettings = asyncHandler(async (_req, res) => {
  const data = await getAdminSiteSettings();
  return sendResponse(res, 200, true, 'Site settings loaded.', data);
});

export const saveSiteSettings = asyncHandler(async (req, res) => {
  const parsed = siteSettingsUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendResponse(res, 400, false, 'Invalid site settings.', parsed.error.flatten());
  }
  const data = await updateAdminSiteSettings(parsed.data, req.user?.id);
  return sendResponse(res, 200, true, 'Footer contact and social settings saved.', data);
});
