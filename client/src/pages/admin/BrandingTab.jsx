import React from 'react';
import { resolveSiteAsset } from '../../utils/siteAsset';

const fields = [
  ['siteName', 'Site name'],
  ['tagline', 'Tagline'],
  ['logoLight', 'Logo URL or uploaded image'],
  ['favicon', 'Favicon URL or uploaded image'],
  ['footerLogo', 'Footer logo URL or uploaded image']
];

export default function BrandingTab({ value, onChange, onUpload }) {
  return <section className="settings-card">
    <h2 className="h5">Branding</h2>
    <p className="small text-muted">PNG, JPG, or WEBP up to 1 MB. SVG uploads are disabled for safety. HTTPS image URLs are also supported.</p>
    <div className="row g-3">
      {fields.map(([key, label]) => <div className="col-12 col-lg-6" key={key}>
        <label className="form-label" htmlFor={`branding-${key}`}>{label}</label>
        <div className="input-group">
          <input id={`branding-${key}`} className="form-control" value={value[key] || ''} maxLength={2048} onChange={(event) => onChange(['branding', key], event.target.value)} />
          <label className="btn btn-outline-secondary" htmlFor={`upload-${key}`}>Upload</label>
          <input id={`upload-${key}`} className="visually-hidden" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => event.target.files?.[0] && onUpload(key, event.target.files[0])} />
        </div>
        <div className="d-flex align-items-center gap-3 mt-2">
          {value[key] && <img className="settings-image-preview" src={resolveSiteAsset(value[key])} alt={`${label} preview`} />}
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => onChange(['branding', key], '')}>Remove</button>
          <span className="small text-muted">PNG / JPG / WEBP · max 1 MB</span>
        </div>
      </div>)}
    </div>
  </section>;
}
