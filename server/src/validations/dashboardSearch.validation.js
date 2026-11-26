import { z } from 'zod';

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}, 'Use a valid calendar date.');
const page = z.coerce.number().int().min(1).max(100000).default(1);
const limit = z.coerce.number().int().min(1).max(50).default(10);

export const patientRequestsQuerySchema = z.object({
  search: z.string().trim().max(50).default(''),
  page,
  limit
}).strict();

export const donorRequestsQuerySchema = z.object({
  search: z.string().trim().max(50).default(''),
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).optional(),
  urgency: z.enum(['Critical', 'Urgent', 'Normal']).optional(),
  page,
  limit
}).strict();

export const donorDonationsQuerySchema = z.object({
  search: z.string().trim().max(50).default(''),
  status: z.enum(['pending', 'confirmed', 'completed', 'cancelled']).optional(),
  from: date.optional(),
  to: date.optional(),
  page,
  limit
}).strict().refine(({ from, to }) => !from || !to || from <= to, {
  message: 'The start date must be on or before the end date.',
  path: ['to']
});

export const escapeSearchRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
