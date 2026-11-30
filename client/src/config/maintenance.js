export const MAINTENANCE_CONFIG = Object.freeze({
  enabled: import.meta.env.VITE_MAINTENANCE_MODE === 'true',
  estimatedRestoration: import.meta.env.VITE_MAINTENANCE_ETA || '',
  heading: "We're improving BloodLink.",
  description:
    'The platform is temporarily unavailable while we perform scheduled maintenance and reliability updates. Please check back shortly.'
});
