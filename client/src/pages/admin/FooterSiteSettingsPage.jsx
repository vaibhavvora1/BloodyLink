import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StockSkeleton from '../../components/stock/StockSkeleton';
import { useSiteConfig } from '../../context/SiteConfigContext';
import api from '../../services/api';

const PLATFORMS = ['instagram', 'facebook', 'x', 'linkedin', 'youtube', 'whatsapp', 'telegram'];

const adminNavItems = [
  { label: 'Dashboard', icon: 'bi-speedometer2', to: '/admin/dashboard' },
  { label: 'Users', icon: 'bi-people', to: '/admin/users' },
  { label: 'Activity', icon: 'bi-clock-history', to: '/admin/activity' },
  { label: 'Analytics', icon: 'bi-bar-chart', to: '/admin/analytics' },
  { label: 'Blood Stock', icon: 'bi-droplet-half', to: '/admin/blood-stock' },
  { label: 'Footer Contact & Social', icon: 'bi-sliders', to: '/admin/site-settings', active: (loc) => loc.pathname === '/admin/site-settings' }
];

const emptySocial = () => ({ platform: 'instagram', url: '', isVisible: true });

export default function FooterSiteSettingsPage() {
  const { refreshConfig } = useSiteConfig();
  const [form, setForm] = useState({ contactEmail: '', contactPhone: '', socialLinks: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getAdminSiteSettings()
      .then((res) => {
        const d = res?.data || {};
        setForm({
          contactEmail: d.contactEmail || '',
          contactPhone: d.contactPhone || '',
          socialLinks: Array.isArray(d.socialLinks) ? d.socialLinks : []
        });
      })
      .catch((err) => toast.error(err.response?.data?.message || 'Unable to load site settings.'))
      .finally(() => setLoading(false));
  }, []);

  const updateSocial = (index, key, value) => {
    setForm((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.map((item, i) => (i === index ? { ...item, [key]: value } : item))
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.saveAdminSiteSettings(form);
      const d = res?.data || form;
      setForm({
        contactEmail: d.contactEmail || '',
        contactPhone: d.contactPhone || '',
        socialLinks: Array.isArray(d.socialLinks) ? d.socialLinks : []
      });
      await refreshConfig(true);
      toast.success('Footer contact and social settings saved.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Please check the email, phone, and https:// social URLs.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Footer Contact & Social" roleLabel="Admin workspace" navItems={adminNavItems}>
      {loading ? (
        <StockSkeleton count={3} />
      ) : (
        <form className="premium-card" onSubmit={handleSave}>
          <div className="mb-4">
            <h2 className="h5 fw-bold mb-1">Footer Contact &amp; Social</h2>
            <p className="text-muted small mb-0">
              Manage public contact details and social links shown in the site footer. Navigation links are fixed in code.
            </p>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold" htmlFor="contactEmail">Contact Email</label>
              <input
                id="contactEmail"
                type="email"
                className="form-control"
                maxLength={254}
                placeholder="support@bloodlink.org"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold" htmlFor="contactPhone">Contact Phone</label>
              <input
                id="contactPhone"
                type="tel"
                className="form-control"
                maxLength={30}
                placeholder="+91 98765-43210"
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              />
            </div>
          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h3 className="h6 fw-bold mb-0">Social Links</h3>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={() => setForm((p) => ({ ...p, socialLinks: [...p.socialLinks, emptySocial()] }))}
              disabled={form.socialLinks.length >= 20}
            >
              <i className="bi bi-plus-lg me-1" aria-hidden="true" />Add Social Link
            </button>
          </div>

          {form.socialLinks.length === 0 ? (
            <div className="empty-state p-3 mb-4 small">No social links configured yet.</div>
          ) : (
            <div className="d-flex flex-column gap-3 mb-4">
              {form.socialLinks.map((item, idx) => (
                <div className="border rounded-3 p-3" key={`social-${idx}`}>
                  <div className="row g-2 align-items-end">
                    <div className="col-12 col-md-3">
                      <label className="form-label small" htmlFor={`platform-${idx}`}>Platform</label>
                      <select
                        id={`platform-${idx}`}
                        className="form-select form-select-sm text-capitalize"
                        value={item.platform}
                        onChange={(e) => updateSocial(idx, 'platform', e.target.value)}
                      >
                        {PLATFORMS.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small" htmlFor={`url-${idx}`}>HTTPS URL</label>
                      <input
                        id={`url-${idx}`}
                        type="url"
                        className="form-control form-control-sm"
                        placeholder="https://instagram.com/bloodlink"
                        value={item.url}
                        onChange={(e) => updateSocial(idx, 'url', e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-6 col-md-2">
                      <div className="form-check mb-1">
                        <input
                          id={`visible-${idx}`}
                          type="checkbox"
                          className="form-check-input"
                          checked={Boolean(item.isVisible)}
                          onChange={(e) => updateSocial(idx, 'isVisible', e.target.checked)}
                        />
                        <label className="form-check-label small" htmlFor={`visible-${idx}`}>Visible</label>
                      </div>
                    </div>
                    <div className="col-6 col-md-1 text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        aria-label="Remove social link"
                        onClick={() => setForm((p) => ({ ...p, socialLinks: p.socialLinks.filter((_, i) => i !== idx) }))}
                      >
                        <i className="bi bi-trash" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <button type="submit" className="btn btn-blood-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      )}
    </DashboardLayout>
  );
}
