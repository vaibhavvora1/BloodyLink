/**
 * Bloodlink Site Configuration & Contact Details
 * Complies with RULES.md, SECURITY.md, and DESIGN.md
 * 
 * IMPORTANT: Placeholders marked with "ADD_YOUR_*" MUST be replaced
 * with verified operational contact details and registered business entities.
 */

export const siteConfig = {
  name: 'Bloodlink',
  tagline: 'Share life, give blood',
  mission: 'Directly connecting verified voluntary blood donors with patients across India. Fast, transparent, and completely free of intermediaries.',
  lastUpdated: 'November 25, 2026',
  companyName: '[Company Name / Trust Name]',
  registeredAddress: '[Registered Office Address, City, State, PIN]',
  jurisdiction: 'New Delhi, India',

  // Contact details - placeholder identifiers to be customized
  contact: {
    emergencyNumber: '112',
    helplineDisplay: '+91-XX-XXXX-XXXX',
    helplineTel: 'ADD_YOUR_PHONE_NUMBER_HERE', // e.g. '+919999999999'
    email: 'ADD_YOUR_EMAIL_HERE', // e.g. 'contact@bloodlink.org'
    supportEmail: 'ADD_YOUR_SUPPORT_EMAIL_HERE', // e.g. 'support@bloodlink.org'
    grievanceEmail: 'ADD_YOUR_GRIEVANCE_EMAIL_HERE', // e.g. 'grievance@bloodlink.org'
    address: 'ADD_YOUR_ADDRESS_HERE',
    city: 'ADD_YOUR_CITY_HERE',
    state: 'ADD_YOUR_STATE_HERE',
    country: 'India',
    pincode: 'ADD_YOUR_PINCODE_HERE',
    workingHours: '24 Hours / 7 Days (Emergency Operations)',
    mapUrl: 'https://maps.google.com/?q=ADD_YOUR_MAP_QUERY_HERE'
  },

  // Social Links
  social: {
    instagram: 'https://instagram.com/ADD_YOUR_INSTAGRAM',
    linkedin: 'https://linkedin.com/company/ADD_YOUR_LINKEDIN',
    twitter: 'https://twitter.com/ADD_YOUR_TWITTER',
    facebook: 'https://facebook.com/ADD_YOUR_FACEBOOK',
    youtube: 'https://youtube.com/@ADD_YOUR_YOUTUBE'
  },

  // Grievance Officer details (required under DPDP Act 2023)
  grievanceOfficer: {
    name: '[Grievance Officer Name]',
    designation: 'Data Protection & Grievance Officer',
    email: 'ADD_YOUR_GRIEVANCE_EMAIL_HERE',
    address: '[Office Address for Grievances]'
  }
};

export default siteConfig;
