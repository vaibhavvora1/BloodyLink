import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { seedSiteDefaults } from '../seeds/siteDefaults.js';

try {
  await connectDB();
  await seedSiteDefaults();
  console.info('Default site navigation, footer, and settings are ready.');
} finally {
  await mongoose.disconnect();
}
