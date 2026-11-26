import mongoose from 'mongoose';
import BloodRequest from '../models/BloodRequest.js';
import Donor from '../models/Donor.js';
import DonationMatch from '../models/DonationMatch.js';
import { MIN_DONATION_INTERVAL_DAYS } from '../config/donationPolicy.js';
import {
  donorDonationsQuerySchema,
  donorRequestsQuerySchema,
  escapeSearchRegex,
  patientRequestsQuerySchema
} from '../validations/dashboardSearch.validation.js';
import { sendResponse } from '../utils/response.js';

const invalidQuery = (res, result) => sendResponse(res, 400, false, result.error.issues[0]?.message || 'Invalid search filters.');
const pagination = ({ page, limit, total }) => ({ page, limit, total, pages: Math.ceil(total / limit) });

export async function getPatientRequests(req, res) {
  const parsed = patientRequestsQuerySchema.safeParse(req.query);
  if (!parsed.success) return invalidQuery(res, parsed);
  const { search, page, limit } = parsed.data;
  const filter = { patientId: req.user.id };
  if (search) {
    const regex = new RegExp(escapeSearchRegex(search), 'i');
    filter.$or = [
      { bloodGroup: regex }, { hospital: regex }, { city: regex }, { status: regex },
      { $expr: { $regexMatch: { input: { $toString: '$_id' }, regex: escapeSearchRegex(search), options: 'i' } } }
    ];
  }
  const [data, total, counts, openGroups] = await Promise.all([
    BloodRequest.find(filter).select('bloodGroup units hospital city urgency requiredDate contactPhone status createdAt')
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    BloodRequest.countDocuments(filter),
    BloodRequest.aggregate([
      { $match: { patientId: new mongoose.Types.ObjectId(req.user.id) } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    BloodRequest.distinct('bloodGroup', { patientId: req.user.id, status: 'Requested' })
  ]);
  const byStatus = Object.fromEntries(counts.map(({ _id, count }) => [_id, count]));
  const summary = {
    total: counts.reduce((sum, item) => sum + item.count, 0),
    pending: (byStatus.Requested || 0) + (byStatus['Pending Admin Approval'] || 0),
    fulfilled: (byStatus.Fulfilled || 0) + (byStatus.Completed || 0),
    openBloodGroups: openGroups
  };
  return sendResponse(res, 200, true, 'Your blood requests', { data, ...pagination({ page, limit, total }), summary });
}

export async function getDonorRequests(req, res) {
  const parsed = donorRequestsQuerySchema.safeParse(req.query);
  if (!parsed.success) return invalidQuery(res, parsed);
  const { search, bloodGroup, urgency, page, limit } = parsed.data;
  const filter = { status: 'Requested' };
  if (bloodGroup) filter.bloodGroup = bloodGroup;
  if (urgency) filter.urgency = urgency === 'Critical' ? 'Immediate' : urgency;
  if (search) {
    const regex = new RegExp(escapeSearchRegex(search), 'i');
    filter.$or = [{ bloodGroup: regex }, { city: regex }, { hospital: regex }, { urgency: regex }];
    if (search.toLowerCase().includes('critical')) filter.$or.push({ urgency: 'Immediate' });
    if (search.toLowerCase().includes('immediate')) filter.$or.push({ urgency: 'Immediate' });
  }
  const [data, total] = await Promise.all([
    BloodRequest.find(filter).select('bloodGroup units hospital city urgency requiredDate status createdAt')
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    BloodRequest.countDocuments(filter)
  ]);
  return sendResponse(res, 200, true, 'Open blood requests', { data, ...pagination({ page, limit, total }) });
}

const statusNames = {
  'Pending Admin Approval': 'pending',
  Approved: 'confirmed',
  Scheduled: 'confirmed',
  Completed: 'completed',
  Rejected: 'cancelled',
  Cancelled: 'cancelled'
};
const matchStatuses = {
  pending: ['Pending Admin Approval'],
  confirmed: ['Approved', 'Scheduled'],
  completed: ['Completed'],
  cancelled: ['Rejected', 'Cancelled']
};
const dateFilters = ({ from, to }) => {
  if (!from && !to) return [];
  const range = {};
  if (from) range.$gte = new Date(`${from}T00:00:00.000Z`);
  if (to) range.$lte = new Date(`${to}T23:59:59.999Z`);
  return [{ donationDate: range }];
};
const searchFilters = (search) => {
  if (!search) return [];
  const regex = escapeSearchRegex(search);
  return [{
    $or: [
      { bloodGroup: { $regex: regex, $options: 'i' } },
      { city: { $regex: regex, $options: 'i' } },
      { 'request.hospital': { $regex: regex, $options: 'i' } },
      { 'appointment.hospital': { $regex: regex, $options: 'i' } },
      { 'appointment.place': { $regex: regex, $options: 'i' } },
      { status: { $regex: regex, $options: 'i' } },
      { $expr: { $regexMatch: { input: { $toString: { $ifNull: ['$requestId', ''] } }, regex, options: 'i' } } }
    ]
  }];
};
const filteredStages = ({ search, status, from, to }) => {
  const conditions = [...searchFilters(search), ...dateFilters({ from, to })];
  if (status) conditions.push({ status: { $in: matchStatuses[status] } });
  return conditions.length ? [{ $match: { $and: conditions } }] : [];
};

export async function getDonorDonations(req, res) {
  const parsed = donorDonationsQuerySchema.safeParse(req.query);
  if (!parsed.success) return invalidQuery(res, parsed);
  const { search, status, from, to, page, limit } = parsed.data;
  const filters = filteredStages({ search, status, from, to });
  const [result, donor] = await Promise.all([DonationMatch.aggregate([
    { $match: { donorId: new mongoose.Types.ObjectId(req.user.id) } },
    { $lookup: {
      from: BloodRequest.collection.name,
      let: { requestId: '$requestId' },
      pipeline: [
        { $match: { $expr: { $eq: ['$_id', '$$requestId'] } } },
        { $project: { _id: 1, hospital: 1, city: 1, units: 1 } }
      ],
      as: 'request'
    } },
    { $unwind: { path: '$request', preserveNullAndEmptyArrays: true } },
    { $addFields: { donationDate: { $ifNull: ['$appointment.date', '$createdAt'] } } },
    { $facet: {
      data: [...filters, { $sort: { donationDate: -1 } }, { $skip: (page - 1) * limit }, { $limit: limit }, {
        $project: {
          _id: 1,
          requestId: { $toString: { $ifNull: ['$requestId', ''] } },
          bloodGroup: 1,
          units: { $ifNull: ['$request.units', 0] },
          hospital: { $ifNull: ['$appointment.hospital', { $ifNull: ['$request.hospital', '$city'] }] },
          city: 1,
          date: '$donationDate',
          status: 1
        }
      }],
      total: [...filters, { $count: 'count' }],
      summary: [{ $group: {
        _id: null,
        totalRecords: { $sum: 1 },
        totalDonations: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
        totalUnits: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, { $ifNull: ['$request.units', 0] }, 0] } },
        lastDonationDate: { $max: { $cond: [{ $eq: ['$status', 'Completed'] }, '$donationDate', null] } }
      } }]
    } }
  ]), Donor.findById(req.user.id).select('lastDonationDate').lean()]);
  const total = result.total[0]?.count || 0;
  const summary = result.summary[0] || { totalRecords: 0, totalDonations: 0, totalUnits: 0, lastDonationDate: null };
  summary.lastDonationDate = donor?.lastDonationDate || summary.lastDonationDate;
  const nextEligibleDate = summary.lastDonationDate
    ? new Date(new Date(summary.lastDonationDate).getTime() + MIN_DONATION_INTERVAL_DAYS * 86400000)
    : null;
  const data = result.data.map((record) => ({ ...record, status: statusNames[record.status] }));
  return sendResponse(res, 200, true, 'Your donation history', {
    data,
    ...pagination({ page, limit, total }),
    summary: { ...summary, nextEligibleDate }
  });
}
