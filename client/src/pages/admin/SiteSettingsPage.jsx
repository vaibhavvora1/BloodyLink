import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { toast } from 'react-toastify';
import api from '../../services/api';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StockSkeleton from '../../components/stock/StockSkeleton';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import BrandingTab from './BrandingTab';
import ContactSocialTab from './ContactSocialTab';
import NavigationFooterTab from './NavigationFooterTab';
import SeoMaintenanceTab from './SeoMaintenanceTab';
import SettingsHistoryTab from './SettingsHistoryTab';
import { moveAtPath, updateAtPath } from './settingsEditorUtils';
import './siteSettings.css';

const tabs = [
  { id: 'branding', label: 'Branding', fields: ['branding'] },
  { id: 'contact', label: 'Contact & Social', fields: ['contact', 'socials', 'customLinks'] },
  { id: 'navigation', label: 'Navbar & Footer', fields: ['navbar', 'footer'] },
  { id: 'seo', label: 'SEO & Maintenance', fields: ['seo', 'maintenance'] },
  { id: 'history', label: 'Change history', fields: [] }
];
const adminNavItems = [
  { label: 'Dashboard', icon: 'bi-speedometer2', to: '/admin/dashboard' },
  { label: 'Users', icon: 'bi-people', to: '/admin/users' },
  { label: 'Activity', icon: 'bi-clock-history', to: '/admin/activity' },
  { label: 'Analytics', icon: 'bi-bar-chart', to: '/admin/analytics' },
  { label: 'Blood Stock', icon: 'bi-droplet-half', to: '/admin/blood-stock' },
  { label: 'Site Settings', icon: 'bi-sliders', to: '/admin/settings' },
  { label: 'Navbar Manager', icon: 'bi-list', to: '/admin/site/navbar' },
  { label: 'Footer Manager', icon: 'bi-layout-text-window', to: '/admin/site/footer' },
  { label: 'Site Config', icon: 'bi-sliders', to: '/admin/site/settings' }
];
const withoutMetadata = ({ updatedAt, ...settings }) => settings;

export default function SiteSettingsPage() {
  const [draft, setDraft] = useState(null);
  const [saved, setSaved] = useState(null);
  const [activeTab, setActiveTab] = useState('branding');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyState, setHistoryState] = useState({ loading: false, error: '' });
  const { refreshSettings } = useSiteSettings();
  const currentTab = tabs.find((tab) => tab.id === activeTab);
  const dirtyFields = useMemo(() => tabs.flatMap((tab) => tab.fields)
    .filter((field) => JSON.stringify(draft?.[field]) !== JSON.stringify(saved?.[field])), [draft, saved]);
  const dirty = dirtyFields.length > 0;
  const currentTabDirty = currentTab?.fields.some((field) => dirtyFields.includes(field)) || false;

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.getAdminSettings();
      setDraft(response.data);
      setSaved(response.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to load site settings.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadSettings(); }, [loadSettings]);
  useEffect(() => {
    if (activeTab !== 'history') return;
    setHistoryState({ loading: true, error: '' });
    api.getSettingsHistory().then((response) => setHistory(response.data || []))
      .catch((error) => setHistoryState({ loading: false, error: error.response?.data?.message || 'Unable to load history.' }))
      .finally(() => setHistoryState((state) => ({ ...state, loading: false })));
  }, [activeTab]);

  const change = (path, value) => setDraft((current) => updateAtPath(current, path, value));
  const move = (path, index, direction) => setDraft((current) => moveAtPath(current, path, index, direction));
  const save = async () => {
    setSaving(true);
    try {
      const payload = withoutMetadata(saved);
      currentTab.fields.forEach((field) => { payload[field] = draft[field]; });
      const response = await api.saveAdminSettings(payload);
      const nextDraft = { ...response.data };
      dirtyFields.filter((field) => !currentTab.fields.includes(field))
        .forEach((field) => { nextDraft[field] = draft[field]; });
      setDraft(nextDraft);
      setSaved(response.data);
      await refreshSettings(true);
      toast.success(`${currentTab.label} settings saved.`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to save settings. Check the highlighted fields.');
    } finally { setSaving(false); }
  };
  const upload = async (field, file) => {
    try {
      const response = await api.uploadSettingsImage(field, file);
      change(['branding', field], response.data.url);
      toast.success('Image uploaded. Save changes to publish it.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Image upload failed.');
    }
  };
  const reset = async () => {
    setSaving(true);
    try {
      const response = await api.resetAdminSettings();
      setDraft(response.data);
      setSaved(response.data);
      await refreshSettings(true);
      setResetOpen(false);
      toast.success('Settings reset to defaults.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to reset settings.');
    } finally { setSaving(false); }
  };

  const title = 'Site Settings';
  return <DashboardLayout title={title} roleLabel="Admin workspace" navItems={adminNavItems}>
    {loading || !draft ? <StockSkeleton count={4} /> : <main className="site-settings">
      <header className="settings-header">
        <div><h1 className="h3 mb-1">Site Settings</h1><p className="text-muted mb-0">Manage your website content, branding, and visitor experience.</p></div>
        {draft.updatedAt && <small className="text-muted">Updated {new Date(draft.updatedAt).toLocaleString()}</small>}
      </header>
      {dirty && <div className="alert alert-warning py-2" role="status">Unsaved changes in this tab.</div>}
      <nav className="nav nav-pills settings-tabs" aria-label="Site settings sections">
        {tabs.map((tab) => <button key={tab.id} type="button" className={`nav-link ${activeTab === tab.id ? 'active' : ''}`} onClick={() => setActiveTab(tab.id)}>{tab.label}</button>)}
      </nav>
      {activeTab === 'branding' && <BrandingTab value={draft.branding} onChange={change} onUpload={upload} />}
      {activeTab === 'contact' && <ContactSocialTab value={draft} onChange={change} onMove={move} />}
      {activeTab === 'navigation' && <NavigationFooterTab value={draft} onChange={change} onMove={move} />}
      {activeTab === 'seo' && <SeoMaintenanceTab value={draft} onChange={change} />}
      {activeTab === 'history' && <SettingsHistoryTab entries={history} loading={historyState.loading} error={historyState.error} />}
      {activeTab !== 'history' && <footer className="settings-actions">
        <button type="button" className="btn btn-blood-primary" disabled={saving || !currentTabDirty} onClick={save}>{saving ? 'Saving…' : 'Save changes'}</button>
        <button type="button" className="btn btn-outline-danger" disabled={saving} onClick={() => setResetOpen(true)}>Reset to defaults</button>
      </footer>}
      <Modal show={resetOpen} onHide={() => setResetOpen(false)} centered>
        <Modal.Header closeButton><Modal.Title>Reset site settings?</Modal.Title></Modal.Header>
        <Modal.Body>This replaces all current site settings with the default configuration. This cannot be undone.</Modal.Body>
        <Modal.Footer><button type="button" className="btn btn-outline-secondary" onClick={() => setResetOpen(false)}>Cancel</button><button type="button" className="btn btn-danger" disabled={saving} onClick={reset}>{saving ? 'Resetting…' : 'Reset settings'}</button></Modal.Footer>
      </Modal>
    </main>}
  </DashboardLayout>;
}
