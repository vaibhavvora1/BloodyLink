import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import mongoSanitize from 'express-mongo-sanitize';
import cookieParser from 'cookie-parser';
import hpp from 'hpp';
import { env } from './config/env.js';
import { generalRateLimiter } from './middlewares/rateLimiter.middleware.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';
import { sendResponse } from './utils/response.js';
import authRoutes from './routes/auth.routes.js';
import adminRoutes from './routes/admin.routes.js';
import patientRoutes from './routes/patient.routes.js';
import donorRoutes from './routes/donor.routes.js';
import publicRoutes from './routes/public.routes.js';
import donationRoutes from './routes/donations.routes.js';
import adminDonationRoutes from './routes/adminDonations.routes.js';
import stockRoutes from './routes/stock.routes.js';
import settingsRoutes from './routes/settings.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import adminUsersRoutes from './routes/adminUsers.routes.js';
import adminActivityRoutes from './routes/adminActivity.routes.js';
import { adminRateLimiter } from './middlewares/rateLimiter.middleware.js';
import { authenticate, authorize } from './middlewares/auth.middleware.js';
import { trackAdminActions } from './services/activityLog.service.js';
import siteConfigRoutes from './routes/siteConfig.routes.js';

const app = express();

if (env.NODE_ENV === 'production') app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(mongoSanitize());
app.use(cookieParser());
app.use(hpp());

app.use('/api', generalRateLimiter);

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRateLimiter, authenticate, authorize('admin'), trackAdminActions);
app.use('/api', siteConfigRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api', settingsRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin', adminUsersRoutes);
app.use('/api/admin', adminActivityRoutes);
app.use('/api/admin/donations', adminDonationRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/patient', patientRoutes);
app.use('/api/donor', donorRoutes);

app.get('/api/health', (req, res) => {
  return sendResponse(res, 200, true, 'Bloodlink API is healthy', {
    env: env.NODE_ENV,
    timestamp: new Date().toISOString()
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
