import React from 'react';
import { useSiteSettings } from '../../context/SiteSettingsContext';

export default function MaintenancePage() {
  const { settings } = useSiteSettings();
  return <main className="container app-container py-5 text-center my-auto">
    <div className="premium-card mx-auto" style={{ maxWidth: 640 }}>
      <i className="bi bi-tools display-4 text-danger" aria-hidden="true" />
      <h1 className="h3 mt-3">{settings.branding.siteName} is under maintenance</h1>
      <p className="text-muted mb-0">{settings.maintenance.message}</p>
    </div>
  </main>;
}
