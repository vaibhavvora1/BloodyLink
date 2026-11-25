import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const configDirectory = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(configDirectory, '../../.env') });

export const env = {
  PORT: Number(process.env.PORT || 5000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  MONGO_URI: process.env.MONGO_URI || process.env.MONGODB_URI || '',
  ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET || '',
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET || '',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || '',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '',
  ADMIN_NAME: process.env.ADMIN_NAME || 'Bloodlink Admin',
  SITE_CONTACT_EMAIL: process.env.SITE_CONTACT_EMAIL || '',
  SITE_CONTACT_PHONE: process.env.SITE_CONTACT_PHONE || '',
  SITE_ADDRESS: process.env.SITE_ADDRESS || '',
  SETTINGS_UPLOAD_DIR: process.env.SETTINGS_UPLOAD_DIR || '',
  PAGE_VIEW_RETENTION_DAYS: Number(process.env.PAGE_VIEW_RETENTION_DAYS || 90),
  SMTP_HOST: process.env.SMTP_HOST || '',
  SMTP_PORT: Number(process.env.SMTP_PORT || 587),
  SMTP_SECURE: process.env.SMTP_SECURE === 'true',
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASSWORD: process.env.SMTP_PASSWORD || '',
  SMTP_FROM: process.env.SMTP_FROM || '',
  REFRESH_COOKIE_NAME: 'bloodlinkRefreshToken'
};

export const validateEnv = () => {
  const problems = [];
  if (!env.MONGO_URI) problems.push('MONGO_URI is required.');
  if (!env.CLIENT_URL) problems.push('CLIENT_URL is required.');
  if (env.ACCESS_TOKEN_SECRET.length < 64) problems.push('ACCESS_TOKEN_SECRET must contain at least 64 characters.');
  if (env.REFRESH_TOKEN_SECRET.length < 64) problems.push('REFRESH_TOKEN_SECRET must contain at least 64 characters.');
  if (env.ACCESS_TOKEN_SECRET && env.ACCESS_TOKEN_SECRET === env.REFRESH_TOKEN_SECRET) {
    problems.push('ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET must be different.');
  }
  if (!Number.isInteger(env.PAGE_VIEW_RETENTION_DAYS) || env.PAGE_VIEW_RETENTION_DAYS < 1 || env.PAGE_VIEW_RETENTION_DAYS > 365) {
    problems.push('PAGE_VIEW_RETENTION_DAYS must be between 1 and 365.');
  }
  if (!Number.isInteger(env.SMTP_PORT) || env.SMTP_PORT < 1 || env.SMTP_PORT > 65535) problems.push('SMTP_PORT must be a valid TCP port.');
  if (!Number.isInteger(env.PORT) || env.PORT < 1 || env.PORT > 65535) problems.push('PORT must be a valid TCP port.');

  if (problems.length) {
    throw new Error(`Invalid server configuration: ${problems.join(' ')}`);
  }
};
