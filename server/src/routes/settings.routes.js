import { Router } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import multer from 'multer';
import { env } from '../config/env.js';
import SettingsAuditLog from '../models/SettingsAuditLog.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/response.js';
import { DEFAULT_SETTINGS, getPublicSettings, getSettings, safeSettings, saveSettings } from '../services/siteSettings.service.js';
import { settingsSchema } from '../validations/settings.validation.js';

const router = Router();
const uploadDirectory = path.resolve(env.SETTINGS_UPLOAD_DIR || path.resolve(process.cwd(), 'var/site-settings'));
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 1024 * 1024, files: 1 } });
const handleUpload = (req, res, next) => upload.single('file')(req, res, (error) => {
  if (!error) return next();
  if (error instanceof multer.MulterError) {
    const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return sendResponse(res, status, false, status === 413 ? 'Image exceeds the 1 MB upload limit.' : 'Invalid upload request.');
  }
  return next(error);
});
const acceptedTypes = [
  { mime: 'image/png', extension: 'png', matches: (bytes) => bytes.length > 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) },
  { mime: 'image/jpeg', extension: 'jpg', matches: (bytes) => bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff },
  { mime: 'image/webp', extension: 'webp', matches: (bytes) => bytes.length > 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP' }
];

router.get('/public', asyncHandler(async (_req, res) => {
  res.set('Cache-Control', 'public, max-age=60');
  return sendResponse(res, 200, true, 'Public site settings', await getPublicSettings());
}));

router.get('/uploads/:filename', asyncHandler(async (req, res) => {
  if (!/^[a-f0-9]{32}\.(png|jpg|webp)$/.test(req.params.filename)) return sendResponse(res, 404, false, 'Upload not found');
  const filePath = path.join(uploadDirectory, req.params.filename);
  let contents;
  try { contents = await fs.readFile(filePath); } catch (error) {
    if (error.code === 'ENOENT') return sendResponse(res, 404, false, 'Upload not found');
    throw error;
  }
  const extension = path.extname(req.params.filename);
  const mime = extension === '.png' ? 'image/png' : extension === '.jpg' ? 'image/jpeg' : 'image/webp';
  res.set({
    'Content-Type': mime,
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; img-src 'self'; sandbox",
    'Cross-Origin-Resource-Policy': 'cross-origin',
    'Cache-Control': 'public, max-age=31536000, immutable'
  });
  return res.send(contents);
}));

router.use('/admin/settings', authenticate, authorize('admin'));

router.get('/admin/settings', asyncHandler(async (_req, res) => {
  const settings = await getSettings();
  return sendResponse(res, 200, true, 'Site settings', safeSettings(settings));
}));

router.put('/admin/settings', asyncHandler(async (req, res) => {
  const parsed = settingsSchema.safeParse(req.body);
  if (!parsed.success) return sendResponse(res, 400, false, 'Invalid site settings', parsed.error.flatten());
  const settings = await saveSettings({ data: parsed.data, actorId: req.user.id, ip: req.ip });
  return sendResponse(res, 200, true, 'Site settings saved', safeSettings(settings));
}));

router.post('/admin/settings/reset', asyncHandler(async (req, res) => {
  if (req.body?.confirm !== true || Object.keys(req.body).some((key) => key !== 'confirm')) {
    return sendResponse(res, 400, false, 'Confirm the reset to defaults.');
  }
  const settings = await saveSettings({ data: DEFAULT_SETTINGS, actorId: req.user.id, ip: req.ip, action: 'settings.reset' });
  return sendResponse(res, 200, true, 'Site settings reset to defaults', safeSettings(settings));
}));

router.post('/admin/settings/upload', handleUpload, asyncHandler(async (req, res) => {
  const field = req.body?.field;
  if (!['logoLight', 'favicon', 'footerLogo'].includes(field)) return sendResponse(res, 400, false, 'Choose a valid branding image field.');
  if (!req.file) return sendResponse(res, 400, false, 'Choose an image to upload.');
  const detected = acceptedTypes.find((type) => type.matches(req.file.buffer));
  if (!detected) {
    const isSvg = /<svg[\s>]/i.test(req.file.buffer.toString('utf8', 0, Math.min(req.file.size, 512)));
    return sendResponse(res, 415, false, isSvg ? 'SVG uploads are disabled because server-side SVG sanitization is unavailable.' : 'Only PNG, JPG, and WEBP files with valid image signatures are accepted.');
  }
  await fs.mkdir(uploadDirectory, { recursive: true });
  const filename = `${randomBytes(16).toString('hex')}.${detected.extension}`;
  await fs.writeFile(path.join(uploadDirectory, filename), req.file.buffer, { flag: 'wx' });
  await SettingsAuditLog.create({
    actorId: req.user.id,
    action: 'settings.uploaded',
    changes: [{ field, oldValue: null, newValue: `/api/settings/uploads/${filename}` }],
    ip: String(req.ip || '').slice(0, 64)
  });
  return sendResponse(res, 201, true, 'Image uploaded', { field, url: `/api/settings/uploads/${filename}`, contentType: detected.mime });
}));

router.get('/admin/settings/history', asyncHandler(async (_req, res) => {
  const entries = await SettingsAuditLog.find().select('actorId action changes ip createdAt').sort({ createdAt: -1 }).limit(100).lean();
  return sendResponse(res, 200, true, 'Recent settings changes', entries);
}));

export default router;
