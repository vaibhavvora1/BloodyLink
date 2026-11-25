import { Router } from 'express';
import { createHmac } from 'node:crypto';
import { z } from 'zod';
import PageView from '../models/PageView.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/response.js';

const router = Router();
const pageViewSchema = z.object({
  path: z.string().min(1).max(200).refine((value) => value.startsWith('/') && !value.startsWith('//') && !/[?#]/.test(value)),
  visitorId: z.string().uuid()
}).strict();
const safePath = (value) => value.split('/').map((part) => /^[a-f\d]{24}$/i.test(part) || /^\d{5,}$/.test(part) ? ':id' : part).join('/');
const deviceType = (agent) => /tablet|ipad/i.test(agent) ? 'tablet' : /mobile|android|iphone/i.test(agent) ? 'mobile' : agent ? 'desktop' : 'unknown';

router.post('/page-view', asyncHandler(async (req, res) => {
  if (req.body?.consent !== true) return sendResponse(res, 200, true, 'No analytics consent');
  const parsed = pageViewSchema.safeParse({ path: req.body.path, visitorId: req.body.visitorId });
  if (!parsed.success) return sendResponse(res, 400, false, 'Invalid page-view data.');
  const date = new Date().toISOString().slice(0, 10);
  const visitorHash = createHmac('sha256', env.ACCESS_TOKEN_SECRET).update(`${date}:${parsed.data.visitorId}`).digest('hex');
  let referrer = '';
  try { referrer = new URL(req.get('referer') || '').hostname.slice(0, 200); } catch {}
  const agent = req.get('user-agent') || '';
  await PageView.create({
    pagePath: safePath(parsed.data.path),
    date,
    visitorHash,
    referrer,
    deviceType: deviceType(agent),
    expireAt: new Date(Date.now() + PageView.retentionDays * 86400000)
  });
  return sendResponse(res, 201, true, 'Page view recorded');
}));

export default router;
