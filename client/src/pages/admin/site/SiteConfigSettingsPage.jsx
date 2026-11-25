import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import SiteConfigAdminLayout from './SiteConfigAdminLayout';
import { useSiteConfig } from '../../../context/SiteConfigContext';
import { resolveSiteAsset } from '../../../utils/siteAsset';
import api from '../../../services/api';

const blankSocial = () => ({ platform: '', url: '', isVisible: true });

function SettingsEditor({ config, reload }) {
  const [draft, setDraft] = useState(config.settings);
  const [saved, setSaved] = useState(config.settings);
  const [busy, setBusy] = useState(false);
  const { refreshConfig } = useSiteConfig();
  useEffect(() => { setDraft(config.settings); setSaved(config.settings); }, [config.settings]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const update = (key, value) => setDraft((current) => ({ ...current, [key]: value }));
  const save = async () => {
    setBusy(true);
    try {
      await api.saveSiteConfigSettings(draft);
      await reload();
      await refreshConfig(true);
      setSaved(draft);
      toast.success('Site settings saved.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to save site settings.');
    } finally { setBusy(false); }
  };

  return <section className="site-config-card">
    <h3 className="h5 mb-3">Brand and contact details</h3>
    <div className="row g-3">
      {[
        ['siteName', 'Site name', 'text', 80],
        ['tagline', 'Tagline', 'text', 160],
        ['logoUrl', 'Logo URL or site path', 'text', 2048],
        ['contactEmail', 'Contact email', 'email', 254],
        ['contactPhone', 'Contact phone', 'tel', 30],
        ['address', 'Address', 'text', 300],
        ['copyrightText', 'Copyright text ({year} is replaced automatically)', 'text', 200]
      ].map(([key, label, type, maxLength]) => <div className="col-12 col-md-6" key={key}>
        <label className="form-label" htmlFor={`site-${key}`}>{label}</label>
        <input id={`site-${key}`} type={type} className="form-control" maxLength={maxLength} value={draft[key] || ''} onChange={(event) => update(key, event.target.value)} />
      </div>)}
    </div>
    <div className="site-config-preview d-flex align-items-center gap-3 mt-4">
      <img className="site-logo-preview" src={resolveSiteAsset(draft.logoUrl || '/logo.svg')} alt="" />
      <div><strong>{draft.siteName || 'Site name'}</strong><p className="text-muted mb-0">{draft.tagline}</p></div>
    </div>
    <section className="mt-4">
      <div className="d-flex justify-content-between align-items-center gap-2 mb-2"><h3 className="h5 mb-0">Social links</h3><button type="button" className="btn btn-sm btn-outline-danger" onClick={() => update('socialLinks', [...draft.socialLinks, blankSocial()])}>Add social link</button></div>
      {draft.socialLinks.map((social, index) => <div className="site-config-row" key={`social-${index}`}>
        <div className="row g-2 flex-grow-1">
          <div className="col-12 col-md-3"><label className="form-label small" htmlFor={`social-platform-${index}`}>Platform</label><input id={`social-platform-${index}`} className="form-control form-control-sm" maxLength={40} value={social.platform} onChange={(event) => update('socialLinks', draft.socialLinks.map((item, row) => row === index ? { ...item, platform: event.target.value } : item))} /></div>
          <div className="col-12 col-md-7"><label className="form-label small" htmlFor={`social-url-${index}`}>HTTPS URL</label><input id={`social-url-${index}`} type="url" className="form-control form-control-sm" value={social.url} onChange={(event) => update('socialLinks', draft.socialLinks.map((item, row) => row === index ? { ...item, url: event.target.value } : item))} /></div>
          <div className="col-12 col-md-2 d-flex align-items-end"><label className="form-check mb-2"><input className="form-check-input" type="checkbox" checked={social.isVisible} onChange={(event) => update('socialLinks', draft.socialLinks.map((item, row) => row === index ? { ...item, isVisible: event.target.checked } : item))} /> Visible</label></div>
        </div>
        <button type="button" className="btn btn-sm btn-outline-danger" aria-label="Remove social link" onClick={() => update('socialLinks', draft.socialLinks.filter((_, row) => row !== index))}>Remove</button>
      </div>)}
    </section>
    <div className="site-config-preview mt-4"><strong>Live preview</strong><div className="d-flex flex-wrap gap-2 mt-2">{draft.socialLinks.filter((item) => item.isVisible && item.url).map((item, index) => <span className="badge text-bg-light border" key={`${item.platform}-${index}`}>{item.platform}</span>)}</div></div>
    {dirty && <p className="alert alert-warning py-2 mt-3 mb-0">Unsaved changes.</p>}
    <button type="button" className="btn btn-blood-primary mt-3" disabled={!dirty || busy} onClick={save}>{busy ? 'Saving…' : 'Save site settings'}</button>
  </section>;
}

export default function SiteConfigSettingsPage() {
  return <SiteConfigAdminLayout title="Site Settings">{({ config, reload }) => <SettingsEditor config={config} reload={reload} />}</SiteConfigAdminLayout>;
}
