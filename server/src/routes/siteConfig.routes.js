import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { adminRateLimiter } from '../middlewares/rateLimiter.middleware.js';
import {
  getSiteSettings,
  publicConfig,
  saveSiteSettings
} from '../controllers/siteConfig.controller.js';

const router = Router();

router.get('/site/config', publicConfig);

router.get('/admin/site-settings', adminRateLimiter, authenticate, authorize('admin'), getSiteSettings);
router.put('/admin/site-settings', adminRateLimiter, authenticate, authorize('admin'), saveSiteSettings);

export default router;
