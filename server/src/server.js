import app from './app.js';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { env, validateEnv } from './config/env.js';
import { ensureBloodStockGroups } from './services/bloodStock.service.js';
import DonationRequest from './models/DonationRequest.js';
import SiteSettings from './models/SiteSettings.js';
import SettingsAuditLog from './models/SettingsAuditLog.js';
import ActivityLog from './models/ActivityLog.js';
import PageView from './models/PageView.js';
import PasswordResetToken from './models/PasswordResetToken.js';
import { seedSiteDefaults } from '../seeds/siteDefaults.js';

const startServer = async () => {
  let server;
  try {
    validateEnv();
    await connectDB();
    await ensureBloodStockGroups();
    await DonationRequest.init();
    await Promise.all([SiteSettings.init(), SettingsAuditLog.init(), ActivityLog.init(), PageView.init(), PasswordResetToken.init()]);
    await seedSiteDefaults();
    server = app.listen(env.PORT, () => {
      console.log(`Bloodlink server listening on port ${env.PORT} in ${env.NODE_ENV} mode`);
    });
  } catch (error) {
    console.error(`Server startup failed: ${error.message}`);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }

  const shutdown = async (exitCode = 0) => {
    if (server) await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect().catch((error) => console.error(`MongoDB shutdown error: ${error.message}`));
    process.exit(exitCode);
  };

  process.once('SIGINT', () => shutdown(0));
  process.once('SIGTERM', () => shutdown(0));
  process.once('unhandledRejection', (error) => {
    console.error('Unhandled promise rejection:', error);
    shutdown(1);
  });
  process.once('uncaughtException', (error) => {
    console.error('Uncaught exception:', error);
    shutdown(1);
  });
};

startServer().catch((error) => {
  console.error('Unexpected startup error:', error);
  process.exit(1);
});
