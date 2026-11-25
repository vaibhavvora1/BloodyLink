import { createHash, randomBytes } from 'node:crypto';
import PasswordResetToken from '../models/PasswordResetToken.js';
import { env } from '../config/env.js';
import { getSettings } from './siteSettings.service.js';
import { sendPasswordResetEmail } from './email.service.js';

export async function issuePasswordReset(user, role) {
  const rawToken = randomBytes(32).toString('base64url');
  await PasswordResetToken.deleteMany({ userId: user._id, role });
  await PasswordResetToken.create({
    userId: user._id,
    role,
    tokenHash: createHash('sha256').update(rawToken).digest('hex'),
    expiresAt: new Date(Date.now() + 60 * 60 * 1000)
  });
  const settings = await getSettings();
  const resetUrl = `${env.CLIENT_URL.replace(/\/$/, '')}/reset-password#token=${rawToken}&role=${role}`;
  try { await sendPasswordResetEmail({ to: user.email, resetUrl, siteName: settings.branding.siteName }); }
  catch (error) {
    await PasswordResetToken.deleteMany({ userId: user._id, role });
    throw error;
  }
}
