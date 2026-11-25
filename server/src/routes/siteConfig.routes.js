import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import {
  adminConfig, createFooterLink, createFooterSection, createNavLink, deleteFooterLink,
  deleteFooterSection, deleteNavLink, publicConfig, reorderItems, resetSiteConfig,
  updateFooterLink, updateFooterSection, updateNavLink, updateSiteSettings
} from '../controllers/siteConfig.controller.js';

const router = Router();

router.get('/site/config', publicConfig);
router.use('/admin/site', authenticate, authorize('admin'));
router.get('/admin/site/config', adminConfig);
router.post('/admin/site/nav-links', createNavLink);
router.put('/admin/site/nav-links/:id', updateNavLink);
router.delete('/admin/site/nav-links/:id', deleteNavLink);
router.post('/admin/site/footer-sections', createFooterSection);
router.put('/admin/site/footer-sections/:id', updateFooterSection);
router.delete('/admin/site/footer-sections/:id', deleteFooterSection);
router.post('/admin/site/footer-links', createFooterLink);
router.put('/admin/site/footer-links/:id', updateFooterLink);
router.delete('/admin/site/footer-links/:id', deleteFooterLink);
router.put('/admin/site/settings', updateSiteSettings);
router.put('/admin/site/reorder', reorderItems);
router.post('/admin/site/reset', resetSiteConfig);

export default router;
