import bcrypt from 'bcrypt';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { accountModelForRole } from '../utils/account.js';
import PasswordResetToken from '../models/PasswordResetToken.js';
import { env } from '../config/env.js';
import { clearRefreshCookie } from '../utils/token.js';
import { sendResponse } from '../utils/response.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recordActivity } from '../services/activityLog.service.js';
import { issuePasswordReset } from '../services/passwordReset.service.js';

const requestSchema = z.object({
  role: z.enum(['donor', 'patient']),
  email: z.string().trim().email().max(254)
}).strict();
const completionSchema = z.object({
  role: z.enum(['donor', 'patient']),
  token: z.string().min(32).max(128),
  password: z.string().min(8).max(128)
    .refine((value) => /[a-z]/.test(value), 'Password must include a lowercase letter.')
    .refine((value) => /[A-Z]/.test(value), 'Password must include an uppercase letter.')
    .refine((value) => /\d/.test(value), 'Password must include a number.')
    .refine((value) => /[^A-Za-z0-9]/.test(value), 'Password must include a symbol.')
}).strict();
const genericMessage = 'If an active account matches that email, a password reset link will be sent.';

export const requestPasswordReset = asyncHandler(async (req, res) => {
  const parsed = requestSchema.safeParse(req.body);
  if (!parsed.success) return sendResponse(res, 400, false, 'Enter a valid account type and email address.');
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASSWORD || !env.SMTP_FROM) {
    return sendResponse(res, 503, false, 'Password reset email delivery is not configured.');
  }
  const Account = accountModelForRole(parsed.data.role);
  const user = await Account.findOne({
    email: parsed.data.email.toLowerCase(),
    isActive: { $ne: false },
    isBlocked: { $ne: true },
    deletedAt: null
  }).select('_id email').lean();
  if (user) await issuePasswordReset(user, parsed.data.role);
  return sendResponse(res, 200, true, genericMessage);
});

export const completePasswordReset = asyncHandler(async (req, res) => {
  const parsed = completionSchema.safeParse(req.body);
  if (!parsed.success) return sendResponse(res, 400, false, parsed.error.issues[0]?.message || 'Invalid password reset request.');
  const Account = accountModelForRole(parsed.data.role);
  const tokenHash = createHash('sha256').update(parsed.data.token).digest('hex');
  const reset = await PasswordResetToken.findOneAndDelete({ role: parsed.data.role, tokenHash, expiresAt: { $gt: new Date() } });
  if (!reset) return sendResponse(res, 400, false, 'This password reset link is invalid or expired.');
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const user = await Account.findOneAndUpdate(
    { _id: reset.userId, deletedAt: null, isActive: { $ne: false } },
    { $set: { passwordHash }, $unset: { refreshTokenHash: 1 } },
    { new: true }
  ).select('_id');
  if (!user) return sendResponse(res, 400, false, 'This password reset link is invalid or expired.');
  await PasswordResetToken.deleteMany({ userId: user._id, role: parsed.data.role });
  await recordActivity({ userId: user._id, role: parsed.data.role, action: 'auth.password.changed', req });
  clearRefreshCookie(res);
  return sendResponse(res, 200, true, 'Password updated. Please sign in again.');
});
