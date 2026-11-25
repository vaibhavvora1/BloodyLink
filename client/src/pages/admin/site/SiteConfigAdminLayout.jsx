import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Modal } from 'react-bootstrap';
import { toast } from 'react-toastify';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import StockSkeleton from '../../../components/stock/StockSkeleton';
import { useSiteConfig } from '../../../context/SiteConfigContext';
import api from '../../../services/api';
import '../../../styles/siteConfigAdmin.css';

const navItems = [
  { label: 'Dashboard', icon: 'bi-speedometer2', to: '/admin/dashboard' },
  { label: 'Navbar Manager', icon: 'bi-list', to: '/admin/site/navbar' },
  { label: 'Footer Manager', icon: 'bi-layout-text-window', to: '/admin/site/footer' },
  { label: 'Site Settings', icon: 'bi-sliders', to: '/admin/site/settings' },
  { label: 'Users', icon: 'bi-people', to: '/admin/users' },
  { label: 'Activity', icon: 'bi-clock-history', to: '/admin/activity' }
];
const tabs = [
  ['Navbar Manager', '/admin/site/navbar'],
  ['Footer Manager', '/admin/site/footer'],
  ['Site Settings', '/admin/site/settings']
];

export default function SiteConfigAdminLayout({ title, children }) {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const { refreshConfig } = useSiteConfig();
  const location = useLocation();

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try { setConfig((await api.getAdminSiteConfig()).data); }
    catch (requestError) { setError(requestError.response?.data?.message || 'Unable to load site configuration.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { reload(); }, [reload]);

  const reset = async () => {
    setResetting(true);
    try {
      const response = await api.resetSiteConfig();
      setConfig(response.data);
      await refreshConfig(true);
      setResetOpen(false);
      toast.success('Site navigation, footer, and settings restored.');
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || 'Unable to reset site configuration.');
    } finally { setResetting(false); }
  };

  return <DashboardLayout title={title} roleLabel="Admin workspace" navItems={navItems}>
    <div className="site-config-admin">
      <header className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
        <div><h2 className="h4 mb-1">{title}</h2><p className="text-muted mb-0">Manage what visitors see across the site.</p></div>
        <button type="button" className="btn btn-outline-danger" onClick={() => setResetOpen(true)}>Reset to defaults</button>
      </header>
      <nav className="nav nav-pills site-config-tabs" aria-label="Site configuration">
        {tabs.map(([label, path]) => <Link key={path} to={path} className={`nav-link ${location.pathname === path ? 'active' : ''}`}>{label}</Link>)}
      </nav>
      {error && <div className="alert alert-danger" role="alert">{error}<button type="button" className="btn btn-sm btn-outline-danger ms-2" onClick={reload}>Retry</button></div>}
      {loading ? <StockSkeleton count={4} /> : config && children({ config, reload })}
    </div>
    <Modal show={resetOpen} onHide={() => setResetOpen(false)} centered>
      <Modal.Header closeButton><Modal.Title>Reset site configuration?</Modal.Title></Modal.Header>
      <Modal.Body>This restores the default navigation, footer sections, links, and site settings. Existing administrator changes to these items will be replaced.</Modal.Body>
      <Modal.Footer>
        <button type="button" className="btn btn-outline-secondary" onClick={() => setResetOpen(false)}>Cancel</button>
        <button type="button" className="btn btn-danger" disabled={resetting} onClick={reset}>{resetting ? 'Resetting…' : 'Reset to defaults'}</button>
      </Modal.Footer>
    </Modal>
  </DashboardLayout>;
}
