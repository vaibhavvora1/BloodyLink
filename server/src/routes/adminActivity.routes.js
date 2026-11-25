import { Router } from 'express';
import { z } from 'zod';
import ActivityLog from '../models/ActivityLog.js';
import PageView from '../models/PageView.js';
import BloodRequest from '../models/BloodRequest.js';
import Donor from '../models/Donor.js';
import Patient from '../models/Patient.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/response.js';

const router = Router();
const validId = (id) => /^[a-f\d]{24}$/i.test(id);
const activityQuerySchema = z.object({
  role: z.enum(['donor', 'patient', 'admin']).optional(),
  action: z.string().trim().max(80).optional(),
  userId: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  from: z.string().date().optional(),
  to: z.string().date().optional(),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50)
}).strict();
const exportQuerySchema = activityQuerySchema.extend({ limit: z.coerce.number().int().min(1).max(5000).default(5000) });

router.use(authenticate, authorize('admin'));

function makeActivityFilter({ role, action, userId, from, to }) {
  const filter = {};
  if (role) filter.role = role;
  if (action) filter.action = action;
  if (userId) filter.userId = userId;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(`${from}T00:00:00.000Z`);
    if (to) filter.createdAt.$lte = new Date(`${to}T23:59:59.999Z`);
  }
  return filter;
}

router.get('/activity/export', asyncHandler(async (req, res) => {
  const parsed = exportQuerySchema.safeParse(req.query);
  if (!parsed.success) return sendResponse(res, 400, false, 'Invalid activity filters.', parsed.error.flatten());
  const { page, limit } = parsed.data;
  const filter = makeActivityFilter(parsed.data);
  const [items, total] = await Promise.all([
    ActivityLog.find(filter).select('userId role action ip userAgent createdAt').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit + 1).lean(),
    ActivityLog.countDocuments(filter)
  ]);
  return sendResponse(res, 200, true, 'Activity export', { items: items.slice(0, limit), total, truncated: (page - 1) * limit + limit < total });
}));

router.get('/activity', asyncHandler(async (req, res) => {
  const parsed = activityQuerySchema.safeParse(req.query);
  if (!parsed.success) return sendResponse(res, 400, false, 'Invalid activity filters.', parsed.error.flatten());
  const { role, action, userId, from, to, page, limit } = parsed.data;
  const filter = makeActivityFilter(parsed.data);
  const [items, total] = await Promise.all([
    ActivityLog.find(filter).select('userId role action ip userAgent createdAt').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    ActivityLog.countDocuments(filter)
  ]);
  return sendResponse(res, 200, true, 'Activity log', { items, total, page, limit, pages: Math.ceil(total / limit) });
}));

router.get('/analytics', asyncHandler(async (_req, res) => {
  const since = new Date(Date.now() - 29 * 86400000);
  const weekSince = new Date(Date.now() - 7 * 86400000);
  const daySince = new Date(Date.now() - 86400000);
  const groupUsers = async (Model) => Model.aggregate([
    { $match: { createdAt: { $gte: since }, deletedAt: null } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);
  const [donorCounts, patientCounts, donorTotal, patientTotal, dailyActive, weeklyActive, requests, cities, pageViews] = await Promise.all([
    groupUsers(Donor), groupUsers(Patient),
    Donor.countDocuments({ deletedAt: null }), Patient.countDocuments({ deletedAt: null }),
    ActivityLog.distinct('userId', { createdAt: { $gte: daySince }, userId: { $ne: null } }),
    ActivityLog.distinct('userId', { createdAt: { $gte: weekSince }, userId: { $ne: null } }),
    BloodRequest.aggregate([{ $group: { _id: { status: '$status', bloodGroup: '$bloodGroup' }, count: { $sum: 1 } } }, { $sort: { '_id.status': 1, '_id.bloodGroup': 1 } }]),
    Donor.aggregate([
      { $match: { deletedAt: null } },
      { $project: { city: 1, role: { $literal: 'donor' } } },
      { $unionWith: { coll: Patient.collection.name, pipeline: [{ $match: { deletedAt: null } }, { $project: { city: 1 } }] } },
      { $group: { _id: '$city', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]),
    PageView.aggregate([
      { $match: { date: { $gte: since.toISOString().slice(0, 10) } } },
      { $group: { _id: '$pagePath', views: { $sum: 1 }, visitors: { $addToSet: '$visitorHash' } } },
      { $project: { path: '$_id', views: 1, visitors: { $size: '$visitors' } } },
      { $sort: { views: -1 } },
      { $limit: 20 }
    ])
  ]);
  const mergeDaily = (role, rows) => rows.map((row) => ({ date: row._id, role, count: row.count }));
  return sendResponse(res, 200, true, 'Admin analytics', {
    newUsersPerDay: [...mergeDaily('donor', donorCounts), ...mergeDaily('patient', patientCounts)].sort((a, b) => a.date.localeCompare(b.date)),
    registrationsByRole: [{ role: 'donor', count: donorTotal }, { role: 'patient', count: patientTotal }],
    activeUsers: { daily: dailyActive.length, weekly: weeklyActive.length },
    requestsByStatusAndBloodGroup: requests.map((row) => ({ status: row._id.status, bloodGroup: row._id.bloodGroup, count: row.count })),
    topCities: cities.map(({ _id, count }) => ({ city: _id, count })),
    pageViews
  });
}));

router.get('/users/:userId/activity', asyncHandler(async (req, res) => {
  if (!validId(req.params.userId)) return sendResponse(res, 400, false, 'Invalid user ID.');
  const items = await ActivityLog.find({ userId: req.params.userId }).select('userId role action ip userAgent createdAt').sort({ createdAt: -1 }).limit(200).lean();
  return sendResponse(res, 200, true, 'User activity timeline', items);
}));

export default router;
