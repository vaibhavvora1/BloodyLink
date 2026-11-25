import { Router } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import Admin from '../models/Admin.js';
import Donor from '../models/Donor.js';
import Patient from '../models/Patient.js';
import BloodRequest from '../models/BloodRequest.js';
import DonationRequest from '../models/DonationRequest.js';
import DonationOffer from '../models/DonationOffer.js';
import DonationMatch from '../models/DonationMatch.js';
import ActivityLog from '../models/ActivityLog.js';
import PasswordResetToken from '../models/PasswordResetToken.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/response.js';
import { issuePasswordReset } from '../services/passwordReset.service.js';

const router = Router();
const accountModels = { donor: Donor, patient: Patient };
const groups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  role: z.enum(['donor', 'patient']).optional(),
  status: z.enum(['active', 'suspended', 'deleted']).optional(),
  bloodGroup: z.enum(groups).optional(),
  city: z.string().trim().max(100).optional(),
  joinedAfter: z.string().date().optional(),
  joinedBefore: z.string().date().optional(),
  sort: z.enum(['name', 'createdAt', 'lastLoginAt', 'role']).default('createdAt'),
  direction: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20)
}).strict();
const editSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().max(20).refine((value) => {
    const digits = value.replace(/\D/g, '');
    return /^\+?[0-9][0-9 ()-]*$/.test(value) && digits.length >= 7 && digits.length <= 15;
  }, 'Enter a valid phone number.').optional(),
  city: z.string().trim().min(2).max(100).optional(),
  bloodGroup: z.enum(groups).optional(),
  hospital: z.string().trim().min(2).max(150).optional()
}).strict().refine((value) => Object.keys(value).length > 0, 'Provide at least one field.');
const statusSchema = z.object({ action: z.enum(['suspend', 'reactivate']) }).strict();
const verifySchema = z.object({ verified: z.boolean() }).strict();
const deleteSchema = z.object({ adminPassword: z.string().min(1).max(128) }).strict();
const validId = (id) => /^[a-f\d]{24}$/i.test(id);
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const maskPhone = (phone = '') => phone ? `***${phone.replace(/\D/g, '').slice(-4)}` : '';

router.use(authenticate, authorize('admin'));

function makeFilter(filters) {
  const filter = {};
  if (filters.bloodGroup) filter.bloodGroup = filters.bloodGroup;
  if (filters.city) filter.city = { $regex: escapeRegex(filters.city), $options: 'i' };
  if (filters.status === 'deleted') filter.deletedAt = { $ne: null };
  else {
    filter.deletedAt = null;
    if (filters.status === 'active') {
      filter.isActive = { $ne: false };
      filter.isBlocked = { $ne: true };
    } else if (filters.status === 'suspended') {
      filter.$or = [{ isActive: false }, { isBlocked: true }];
    }
  }
  if (filters.joinedAfter || filters.joinedBefore) {
    filter.createdAt = {};
    if (filters.joinedAfter) filter.createdAt.$gte = new Date(`${filters.joinedAfter}T00:00:00.000Z`);
    if (filters.joinedBefore) filter.createdAt.$lte = new Date(`${filters.joinedBefore}T23:59:59.999Z`);
  }
  const clauses = [];
  if (filters.q) clauses.push({ $or: ['name', 'email', 'phone'].map((field) => ({ [field]: { $regex: escapeRegex(filters.q), $options: 'i' } })) });
  if (filter.$or) clauses.push({ $or: filter.$or }), delete filter.$or;
  if (clauses.length) filter.$and = clauses;
  return filter;
}

const userProjection = (role) => ({
  _id: 1, name: 1, email: 1, phone: 1, bloodGroup: 1, city: 1, isVerified: 1,
  isActive: 1, isBlocked: 1, deletedAt: 1, lastLoginAt: 1, createdAt: 1,
  role: { $literal: role },
  status: { $cond: [{ $ne: [{ $ifNull: ['$deletedAt', null] }, null] }, 'deleted', { $cond: [{ $or: [{ $eq: ['$isActive', false] }, { $eq: ['$isBlocked', true] }] }, 'suspended', 'active'] }] }
});

router.get('/users', asyncHandler(async (req, res) => {
  const parsed = listQuerySchema.safeParse(req.query);
  if (!parsed.success) return sendResponse(res, 400, false, 'Invalid user filters.', parsed.error.flatten());
  const filters = parsed.data;
  const filter = makeFilter(filters);
  const firstModel = filters.role === 'patient' ? Patient : Donor;
  const pipeline = [{ $match: filter }, { $project: userProjection(filters.role || 'donor') }];
  if (!filters.role) pipeline.push({ $unionWith: { coll: Patient.collection.name, pipeline: [{ $match: filter }, { $project: userProjection('patient') }] } });
  const direction = filters.direction === 'asc' ? 1 : -1;
  pipeline.push({ $sort: { [filters.sort]: direction, _id: 1 } }, { $facet: {
    items: [{ $skip: (filters.page - 1) * filters.limit }, { $limit: filters.limit }],
    total: [{ $count: 'count' }]
  } });
  const [result] = await firstModel.aggregate(pipeline);
  const items = (result?.items || []).map(({ isVerified, phone, ...user }) => ({ ...user, phone: maskPhone(phone), verified: isVerified }));
  const total = result?.total?.[0]?.count || 0;
  return sendResponse(res, 200, true, 'Users', { items, total, page: filters.page, limit: filters.limit, pages: Math.ceil(total / filters.limit) });
}));

function accountFor(role) { return accountModels[role] || null; }
async function findUser(role, id, fields) {
  const Model = accountFor(role);
  if (!Model || !validId(id)) return null;
  return Model.findById(id).select(fields).lean();
}

router.get('/users/:role/:id/activity', asyncHandler(async (req, res) => {
  const user = await findUser(req.params.role, req.params.id, '_id');
  if (!user) return sendResponse(res, 404, false, 'User not found');
  const ActivityLog = (await import('../models/ActivityLog.js')).default;
  const entries = await ActivityLog.find({ userId: user._id }).select('role action ip userAgent createdAt').sort({ createdAt: -1 }).limit(200).lean();
  return sendResponse(res, 200, true, 'User activity timeline', entries);
}));

router.get('/users/:role/:id/export', asyncHandler(async (req, res) => {
  const fields = req.params.role === 'donor'
    ? 'name email phone bloodGroup age gender city address medicalNotes lastDonationDate isAvailable isVerified isActive createdAt updatedAt'
    : 'name email phone bloodGroup age gender city address medicalNotes hospital emergencyContact isVerified isActive createdAt updatedAt';
  const user = await findUser(req.params.role, req.params.id, fields);
  if (!user) return sendResponse(res, 404, false, 'User not found');
  const related = req.params.role === 'donor'
    ? await DonationRequest.find({ donor: user._id }).select('bloodGroup units preferredDate center status createdAt').lean()
    : await BloodRequest.find({ patientId: user._id }).select('bloodGroup units hospital city urgency requiredDate status createdAt').lean();
  return sendResponse(res, 200, true, 'User data export', { profile: user, donationOrRequestHistory: related });
}));

router.get('/users/:role/:id', asyncHandler(async (req, res) => {
  const fields = 'name email phone bloodGroup age gender city address hospital lastDonationDate isAvailable isVerified isActive isBlocked deletedAt lastLoginAt createdAt updatedAt';
  const user = await findUser(req.params.role, req.params.id, fields);
  if (!user) return sendResponse(res, 404, false, 'User not found');
  return sendResponse(res, 200, true, 'User details', user);
}));

router.put('/users/:role/:id', asyncHandler(async (req, res) => {
  const parsed = editSchema.safeParse(req.body);
  if (!parsed.success) return sendResponse(res, 400, false, 'Invalid user details.', parsed.error.flatten());
  if (req.params.role === 'donor' && parsed.data.hospital) return sendResponse(res, 400, false, 'Hospital is only editable for patients.');
  const Model = accountFor(req.params.role);
  if (!Model || !validId(req.params.id)) return sendResponse(res, 404, false, 'User not found');
  const user = await Model.findOneAndUpdate({ _id: req.params.id, deletedAt: null }, { $set: parsed.data }, { new: true, runValidators: true }).select('name email phone bloodGroup city hospital').lean();
  if (!user) return sendResponse(res, 404, false, 'User not found');
  return sendResponse(res, 200, true, 'User updated', user);
}));

router.patch('/users/:role/:id/verify', asyncHandler(async (req, res) => {
  const parsed = verifySchema.safeParse(req.body);
  if (!parsed.success) return sendResponse(res, 400, false, 'verified must be true or false.');
  const Model = accountFor(req.params.role);
  if (!Model || !validId(req.params.id)) return sendResponse(res, 404, false, 'User not found');
  const user = await Model.findOneAndUpdate({ _id: req.params.id, deletedAt: null }, { $set: { isVerified: parsed.data.verified } }, { new: true }).select('name isVerified').lean();
  if (!user) return sendResponse(res, 404, false, 'User not found');
  return sendResponse(res, 200, true, parsed.data.verified ? 'User verified' : 'Verification removed', user);
}));

router.patch('/users/:role/:id/status', asyncHandler(async (req, res) => {
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) return sendResponse(res, 400, false, 'Choose suspend or reactivate.');
  const Model = accountFor(req.params.role);
  if (!Model || !validId(req.params.id)) return sendResponse(res, 404, false, 'User not found');
  const suspended = parsed.data.action === 'suspend';
  const user = await Model.findOneAndUpdate({ _id: req.params.id, deletedAt: null }, {
    $set: { isActive: !suspended, isBlocked: suspended },
    ...(suspended ? { $unset: { refreshTokenHash: 1 } } : {})
  }, { new: true }).select('name isActive isBlocked').lean();
  if (!user) return sendResponse(res, 404, false, 'User not found');
  return sendResponse(res, 200, true, suspended ? 'User suspended' : 'User reactivated', user);
}));

router.post('/users/:role/:id/logout', asyncHandler(async (req, res) => {
  const Model = accountFor(req.params.role);
  if (!Model || !validId(req.params.id)) return sendResponse(res, 404, false, 'User not found');
  const user = await Model.findByIdAndUpdate(req.params.id, { $unset: { refreshTokenHash: 1 } }, { new: true }).select('name').lean();
  if (!user) return sendResponse(res, 404, false, 'User not found');
  return sendResponse(res, 200, true, 'All active sessions revoked', { name: user.name });
}));

router.post('/users/:role/:id/password-reset', asyncHandler(async (req, res) => {
  const user = await findUser(req.params.role, req.params.id, '_id email');
  if (!user) return sendResponse(res, 404, false, 'User not found');
  await issuePasswordReset(user, req.params.role);
  return sendResponse(res, 200, true, 'Password reset link sent to the user’s registered email.');
}));

router.delete('/users/:role/:id', asyncHandler(async (req, res) => {
  const parsed = deleteSchema.safeParse(req.body);
  if (!parsed.success) return sendResponse(res, 400, false, 'Re-enter your admin password to delete this user.');
  const admin = await Admin.findById(req.user.id).select('+passwordHash');
  if (!admin || !(await bcrypt.compare(parsed.data.adminPassword, admin.passwordHash))) return sendResponse(res, 403, false, 'Admin password is incorrect.');
  const Model = accountFor(req.params.role);
  if (!Model || !validId(req.params.id)) return sendResponse(res, 404, false, 'User not found');
  const existingUser = await Model.findById(req.params.id).select('_id deletedAt');
  if (!existingUser) return sendResponse(res, 404, false, 'User not found');
  const now = new Date();
  const setFields = {
    deletedAt: now, isActive: false, isBlocked: true,
    name: 'Deleted user', email: `deleted-${req.params.id}@redacted.invalid`,
    phone: '0000000000', city: 'Removed', address: '', medicalNotes: '',
    dateOfBirth: null, isVerified: false
  };
  const unsetFields = { passwordHash: 1, refreshTokenHash: 1, failedLoginAttempts: 1, lockUntil: 1, lastLoginAt: 1, age: 1, bloodGroup: 1, gender: 1 };
  if (req.params.role === 'donor') Object.assign(setFields, { isAvailable: false }), Object.assign(unsetFields, { weight: 1, lastDonationDate: 1 });
  else Object.assign(setFields, { hospital: 'Removed', emergencyContact: '' });
  let user = existingUser;
  if (!existingUser.deletedAt) {
    user = await Model.findOneAndUpdate({ _id: req.params.id, deletedAt: null }, {
      $set: setFields,
      $unset: unsetFields
    }, { new: true }).select('name deletedAt').lean();
    if (!user) return sendResponse(res, 404, false, 'User not found');
  }
  const userId = existingUser._id;
  await Promise.all([
    PasswordResetToken.deleteMany({ userId }),
    ActivityLog.deleteMany({ userId }),
    req.params.role === 'donor'
      ? Promise.all([
          DonationRequest.deleteMany({ donor: userId }),
          DonationOffer.deleteMany({ donorId: userId }),
          DonationMatch.deleteMany({ donorId: userId })
        ])
      : Promise.all([
          BloodRequest.deleteMany({ patientId: userId }),
          DonationMatch.deleteMany({ patientId: userId })
        ])
  ]);
  return sendResponse(res, 200, true, 'User data deleted and account deactivated', user);
}));

export default router;
