import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import SiteSettings from '../src/models/SiteSettings.js';
import { DEFAULT_SETTINGS } from '../src/services/siteSettings.service.js';

await connectDB();
await SiteSettings.updateOne({ _id: 'site-settings' }, { $setOnInsert: DEFAULT_SETTINGS }, { upsert: true, runValidators: true });
console.info('Default site settings are ready.');
await mongoose.disconnect();
