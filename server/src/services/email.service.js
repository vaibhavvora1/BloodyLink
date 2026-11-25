import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

export async function sendPasswordResetEmail({ to, resetUrl, siteName }) {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASSWORD || !env.SMTP_FROM) {
    throw Object.assign(new Error('Password reset email delivery is not configured.'), { statusCode: 503 });
  }
  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD }
  });
  await transport.sendMail({
    from: env.SMTP_FROM,
    to,
    subject: `${siteName} password reset`,
    text: `Use this one-time link to reset your password. It expires in 60 minutes:\n\n${resetUrl}\n\nIf you did not request this, ignore this email.`,
    html: `<p>Use this one-time link to reset your password. It expires in 60 minutes:</p><p><a href="${resetUrl}">Reset password</a></p><p>If you did not request this, ignore this email.</p>`
  });
}
