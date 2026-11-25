import React from 'react';

export default function SeoMaintenanceTab({ value, onChange }) {
  return <>
    <section className="settings-card mb-4">
      <h2 className="h5">Search and social preview</h2>
      <div className="row g-3">
        <div className="col-12"><label className="form-label" htmlFor="seo-title">Default title</label><input id="seo-title" className="form-control" maxLength={100} value={value.seo.title} onChange={(event) => onChange(['seo', 'title'], event.target.value)} /></div>
        <div className="col-12"><label className="form-label" htmlFor="seo-description">Meta description</label><textarea id="seo-description" className="form-control" maxLength={300} rows="3" value={value.seo.description} onChange={(event) => onChange(['seo', 'description'], event.target.value)} /></div>
        <div className="col-12"><label className="form-label" htmlFor="seo-image">Social share image (site path or HTTPS URL)</label><input id="seo-image" className="form-control" maxLength={2048} value={value.seo.shareImage} onChange={(event) => onChange(['seo', 'shareImage'], event.target.value)} /></div>
      </div>
    </section>
    <section className="settings-card">
      <h2 className="h5">Maintenance mode</h2>
      <p className="small text-muted">Visitors and non-admin users see the maintenance screen. The hidden admin login remains available.</p>
      <label className="form-check mb-3"><input className="form-check-input" type="checkbox" checked={value.maintenance.enabled} onChange={(event) => onChange(['maintenance', 'enabled'], event.target.checked)} /> Enable maintenance mode</label>
      <label className="form-label" htmlFor="maintenance-message">Maintenance message</label>
      <textarea id="maintenance-message" className="form-control" maxLength={300} rows="3" value={value.maintenance.message} onChange={(event) => onChange(['maintenance', 'message'], event.target.value)} />
    </section>
  </>;
}
