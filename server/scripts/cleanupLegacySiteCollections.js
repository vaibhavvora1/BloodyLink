/**
 * OPTIONAL CLEANUP SCRIPT — DO NOT RUN AUTOMATICALLY.
 * Back up your MongoDB database before running this script!
 *
 * Drops legacy NavLink, FooterSection, and FooterLink collections (if any exist)
 * and removes obsolete navbar/footer/branding fields from the sitesettings document.
 *
 * Usage: node scripts/cleanupLegacySiteCollections.js
 */
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';

const LEGACY_COLLECTIONS = ['navlinks', 'footersections', 'footerlinks'];

await connectDB();

const db = mongoose.connection.db;
const existing = (await db.listCollections().toArray()).map((c) => c.name);

for (const name of LEGACY_COLLECTIONS) {
  if (existing.includes(name)) {
    await db.dropCollection(name);
    console.info(`Dropped collection: ${name}`);
  } else {
    console.info(`Collection not found (skipped): ${name}`);
  }
}

await db.collection('sitesettings').updateOne(
  { _id: 'site-settings' },
  {
    $unset: {
      navLinks: '',
      footerSections: '',
      footerLinks: '',
      siteConfig: '',
      siteDefaultsSeeded: '',
      branding: '',
      contact: '',
      socials: '',
      customLinks: '',
      navbar: '',
      footer: '',
      seo: '',
      maintenance: ''
    }
  }
);

console.info('Legacy fields unset from sitesettings document.');
await mongoose.disconnect();
