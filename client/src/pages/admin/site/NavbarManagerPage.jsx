import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { toast } from 'react-toastify';
import SiteConfigAdminLayout from './SiteConfigAdminLayout';
import { useSiteConfig } from '../../../context/SiteConfigContext';
import api from '../../../services/api';

const blankLink = (order) => ({
  label: '', path: '/', order, isVisible: true, openInNewTab: false,
  type: 'link', requiresAuth: false, roles: []
});
const withoutId = ({ id, ...link }) => link;

export default function NavbarManagerPage() {
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const { refreshConfig } = useSiteConfig();

  const saveLink = async (item, reload) => {
    setBusy(true);
    try {
      if (item.id) await api.updateSiteNavLink(item.id, withoutId(item));
      else await api.createSiteNavLink(withoutId(item));
      setEditing(null);
      await reload();
      await refreshConfig(true);
      toast.success(item.id ? 'Navigation link updated.' : 'Navigation link added.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to save navigation link.');
    } finally { setBusy(false); }
  };

  const removeLink = async (reload) => {
    setBusy(true);
    try {
      await api.deleteSiteNavLink(deleting.id);
      setDeleting(null);
      await reload();
      await refreshConfig(true);
      toast.success('Navigation link deleted.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to delete navigation link.');
    } finally { setBusy(false); }
  };

  const reorder = async (items, index, step, reload) => {
    const reordered = [...items];
    const target = index + step;
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    try {
      await api.reorderSiteConfig({ kind: 'navbar', ids: reordered.map((item) => item.id) });
      await reload();
      await refreshConfig(true);
    } catch (error) { toast.error(error.response?.data?.message || 'Unable to reorder navigation.'); }
  };

  return <SiteConfigAdminLayout title="Navbar Manager">{({ config, reload }) => <>
    <div className="site-config-card">
      <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
        <div><h3 className="h5 mb-1">Navigation links</h3><p className="small text-muted mb-0">Manage link text, destinations, visibility, access and button style.</p></div>
        <button type="button" className="btn btn-blood-primary" onClick={() => setEditing(blankLink(config.navLinks.length))}>Add link</button>
      </div>
      {config.navLinks.map((item, index) => <div className="site-config-row" key={item.id}>
        <div className="site-config-item-copy"><strong>{item.label}</strong><span>{item.path}</span></div>
        <span className={`badge ${item.isVisible ? 'text-bg-success' : 'text-bg-secondary'}`}>{item.isVisible ? 'Visible' : 'Hidden'}</span>
        <div className="d-flex flex-wrap gap-1">
          <button type="button" className="btn btn-sm btn-outline-secondary" aria-label="Move up" disabled={!index} onClick={() => reorder(config.navLinks, index, -1, reload)}>↑</button>
          <button type="button" className="btn btn-sm btn-outline-secondary" aria-label="Move down" disabled={index === config.navLinks.length - 1} onClick={() => reorder(config.navLinks, index, 1, reload)}>↓</button>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => saveLink({ ...item, isVisible: !item.isVisible }, reload)}>{item.isVisible ? 'Hide' : 'Show'}</button>
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setEditing({ ...item })}>Edit</button>
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setDeleting(item)}>Delete</button>
        </div>
      </div>)}
      {!config.navLinks.length && <p className="empty-state mb-0">No navigation links. Add a link to build the navbar.</p>}
      <div className="site-config-preview mt-4"><strong>Live preview</strong><div className="d-flex flex-wrap gap-2 mt-2">{config.navLinks.filter((item) => item.isVisible).map((item) => <span className={item.type === 'button' ? 'btn btn-sm btn-blood-primary' : 'badge text-bg-light border'} key={item.id}>{item.label}</span>)}</div></div>
    </div>
    <Modal show={!!editing} onHide={() => setEditing(null)} centered>
      <Modal.Header closeButton><Modal.Title>{editing?.id ? 'Edit navigation link' : 'Add navigation link'}</Modal.Title></Modal.Header>
      <Modal.Body>{editing && <div className="row g-3">
        <div className="col-12"><label className="form-label" htmlFor="nav-label">Label</label><input id="nav-label" className="form-control" maxLength={60} value={editing.label} onChange={(event) => setEditing({ ...editing, label: event.target.value })} /></div>
        <div className="col-12"><label className="form-label" htmlFor="nav-path">Path or URL</label><input id="nav-path" className="form-control" maxLength={2048} value={editing.path} onChange={(event) => setEditing({ ...editing, path: event.target.value })} /></div>
        <div className="col-6"><label className="form-label" htmlFor="nav-type">Style</label><select id="nav-type" className="form-select" value={editing.type} onChange={(event) => setEditing({ ...editing, type: event.target.value })}><option value="link">Link</option><option value="button">Button</option></select></div>
        <div className="col-6"><label className="form-label" htmlFor="nav-roles">Roles (empty = all)</label><select id="nav-roles" className="form-select" multiple value={editing.roles || []} onChange={(event) => setEditing({ ...editing, roles: Array.from(event.target.selectedOptions, (option) => option.value) })}>{['donor', 'patient', 'admin'].map((role) => <option key={role}>{role}</option>)}</select></div>
        <div className="col-12 d-flex flex-wrap gap-3">
          <label className="form-check"><input className="form-check-input" type="checkbox" checked={editing.isVisible} onChange={(event) => setEditing({ ...editing, isVisible: event.target.checked })} /> Visible</label>
          <label className="form-check"><input className="form-check-input" type="checkbox" checked={editing.openInNewTab} onChange={(event) => setEditing({ ...editing, openInNewTab: event.target.checked })} /> Open in new tab</label>
          <label className="form-check"><input className="form-check-input" type="checkbox" checked={editing.requiresAuth} onChange={(event) => setEditing({ ...editing, requiresAuth: event.target.checked })} /> Requires login</label>
        </div>
      </div>}</Modal.Body>
      <Modal.Footer><button type="button" className="btn btn-outline-secondary" onClick={() => setEditing(null)}>Cancel</button><button type="button" className="btn btn-blood-primary" disabled={busy || !editing?.label.trim() || !editing?.path.trim()} onClick={() => saveLink(editing, reload)}>{busy ? 'Saving…' : 'Save link'}</button></Modal.Footer>
    </Modal>
    <Modal show={!!deleting} onHide={() => setDeleting(null)} centered><Modal.Header closeButton><Modal.Title>Delete navigation link?</Modal.Title></Modal.Header><Modal.Body>Delete “{deleting?.label}” from the navbar?</Modal.Body><Modal.Footer><button type="button" className="btn btn-outline-secondary" onClick={() => setDeleting(null)}>Cancel</button><button type="button" className="btn btn-danger" disabled={busy} onClick={() => removeLink(reload)}>{busy ? 'Deleting…' : 'Delete link'}</button></Modal.Footer></Modal>
  </>}</SiteConfigAdminLayout>;
}
