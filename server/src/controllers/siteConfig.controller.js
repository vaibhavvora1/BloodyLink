import { randomBytes } from 'node:crypto';
import SiteSettings from '../models/SiteSettings.js';
import { seedSiteDefaults } from '../../seeds/siteDefaults.js';
import { getAdminSiteConfig, getPublicSiteConfig, saveSiteConfig } from '../services/siteConfig.service.js';
import { siteConfigSchemas } from '../validations/siteConfig.validation.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/response.js';

const invalid = (res, result) => sendResponse(res, 400, false, 'Invalid site configuration.', result.error.flatten());
const findDocument = async () => SiteSettings.findById('site-settings').select('+siteDefaultsSeeded');
const withDocument = (handler) => asyncHandler(async (req, res) => {
  const document = await findDocument();
  if (!document) return sendResponse(res, 404, false, 'Site configuration not found.');
  return handler(req, res, document);
});
const saveAndRespond = async (document, res, message, status = 200) => {
  const config = await saveSiteConfig(document);
  return sendResponse(res, status, true, message, config);
};
const findSubdocument = (items, id) => items.id(id);

export const publicConfig = asyncHandler(async (_req, res) => {
  res.set('Cache-Control', 'public, max-age=60');
  return sendResponse(res, 200, true, 'Public site configuration.', await getPublicSiteConfig());
});

export const adminConfig = asyncHandler(async (_req, res) => (
  sendResponse(res, 200, true, 'Site configuration.', await getAdminSiteConfig())
));

export const createNavLink = withDocument(async (req, res, document) => {
  if (document.navLinks.length >= 100) return sendResponse(res, 400, false, 'The navbar link limit has been reached.');
  const parsed = siteConfigSchemas.navLink.safeParse(req.body);
  if (!parsed.success) return invalid(res, parsed);
  document.navLinks.push(parsed.data);
  return saveAndRespond(document, res, 'Navigation link added.', 201);
});

export const updateNavLink = withDocument(async (req, res, document) => {
  const parsed = siteConfigSchemas.navLink.safeParse(req.body);
  if (!parsed.success) return invalid(res, parsed);
  const link = findSubdocument(document.navLinks, req.params.id);
  if (!link) return sendResponse(res, 404, false, 'Navigation link not found.');
  link.set(parsed.data);
  return saveAndRespond(document, res, 'Navigation link updated.');
});

export const deleteNavLink = withDocument(async (req, res, document) => {
  if (!siteConfigSchemas.id.safeParse(req.params.id).success) return sendResponse(res, 400, false, 'Invalid navigation link ID.');
  const link = findSubdocument(document.navLinks, req.params.id);
  if (!link) return sendResponse(res, 404, false, 'Navigation link not found.');
  link.deleteOne();
  return saveAndRespond(document, res, 'Navigation link deleted.');
});

export const createFooterSection = withDocument(async (req, res, document) => {
  if (document.footerSections.length >= 30) return sendResponse(res, 400, false, 'The footer section limit has been reached.');
  const sectionId = randomBytes(12).toString('hex');
  const parsed = siteConfigSchemas.footerSection.safeParse({ ...req.body, sectionId });
  if (!parsed.success) return invalid(res, parsed);
  document.footerSections.push(parsed.data);
  return saveAndRespond(document, res, 'Footer section added.', 201);
});

export const updateFooterSection = withDocument(async (req, res, document) => {
  const parsed = siteConfigSchemas.footerSection.safeParse(req.body);
  if (!parsed.success) return invalid(res, parsed);
  if (parsed.data.sectionId !== req.params.id) return sendResponse(res, 400, false, 'A footer section ID cannot be changed.');
  const section = document.footerSections.find((item) => item.sectionId === req.params.id);
  if (!section) return sendResponse(res, 404, false, 'Footer section not found.');
  Object.assign(section, parsed.data);
  return saveAndRespond(document, res, 'Footer section updated.');
});

export const deleteFooterSection = withDocument(async (req, res, document) => {
  const sectionIndex = document.footerSections.findIndex((item) => item.sectionId === req.params.id);
  if (sectionIndex < 0) return sendResponse(res, 404, false, 'Footer section not found.');
  document.footerSections.splice(sectionIndex, 1);
  document.footerLinks = document.footerLinks.filter((link) => link.sectionId !== req.params.id);
  return saveAndRespond(document, res, 'Footer section and its links deleted.');
});

export const createFooterLink = withDocument(async (req, res, document) => {
  if (document.footerLinks.length >= 100) return sendResponse(res, 400, false, 'The footer link limit has been reached.');
  const parsed = siteConfigSchemas.footerLink.safeParse(req.body);
  if (!parsed.success) return invalid(res, parsed);
  if (!document.footerSections.some((section) => section.sectionId === parsed.data.sectionId)) {
    return sendResponse(res, 400, false, 'Choose an existing footer section.');
  }
  document.footerLinks.push(parsed.data);
  return saveAndRespond(document, res, 'Footer link added.', 201);
});

export const updateFooterLink = withDocument(async (req, res, document) => {
  const parsed = siteConfigSchemas.footerLink.safeParse(req.body);
  if (!parsed.success) return invalid(res, parsed);
  if (!document.footerSections.some((section) => section.sectionId === parsed.data.sectionId)) {
    return sendResponse(res, 400, false, 'Choose an existing footer section.');
  }
  const link = findSubdocument(document.footerLinks, req.params.id);
  if (!link) return sendResponse(res, 404, false, 'Footer link not found.');
  link.set(parsed.data);
  return saveAndRespond(document, res, 'Footer link updated.');
});

export const deleteFooterLink = withDocument(async (req, res, document) => {
  if (!siteConfigSchemas.id.safeParse(req.params.id).success) return sendResponse(res, 400, false, 'Invalid footer link ID.');
  const link = findSubdocument(document.footerLinks, req.params.id);
  if (!link) return sendResponse(res, 404, false, 'Footer link not found.');
  link.deleteOne();
  return saveAndRespond(document, res, 'Footer link deleted.');
});

export const updateSiteSettings = withDocument(async (req, res, document) => {
  const parsed = siteConfigSchemas.settings.safeParse(req.body);
  if (!parsed.success) return invalid(res, parsed);
  document.siteConfig = parsed.data;
  return saveAndRespond(document, res, 'Site settings updated.');
});

export const reorderItems = withDocument(async (req, res, document) => {
  const parsed = siteConfigSchemas.reorder.safeParse(req.body);
  if (!parsed.success) return invalid(res, parsed);
  const { kind, ids } = parsed.data;
  const items = kind === 'navbar' ? document.navLinks
    : kind === 'footerSections' ? document.footerSections
      : document.footerLinks.filter((item) => item.sectionId === parsed.data.sectionId);
  const getId = (item) => kind === 'footerSections' ? item.sectionId : String(item._id);
  if (new Set(ids).size !== ids.length || ids.length !== items.length || ids.some((id) => !items.some((item) => getId(item) === id))) {
    return sendResponse(res, 400, false, 'Provide every item ID exactly once to reorder.');
  }
  ids.forEach((id, order) => { items.find((item) => getId(item) === id).order = order; });
  return saveAndRespond(document, res, 'Site items reordered.');
});

export const resetSiteConfig = asyncHandler(async (req, res) => {
  if (req.body?.confirm !== true || Object.keys(req.body).some((key) => key !== 'confirm')) {
    return sendResponse(res, 400, false, 'Confirm the reset to defaults.');
  }
  await seedSiteDefaults({ reset: true });
  return sendResponse(res, 200, true, 'Site configuration reset to defaults.', await getAdminSiteConfig());
});
