import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { toast } from 'react-toastify';
import SiteConfigAdminLayout from './SiteConfigAdminLayout';
import { useSiteConfig } from '../../../context/SiteConfigContext';
import api from '../../../services/api';

const withoutId = ({ id, ...item }) => item;
const blankLink = (sectionId, order) => ({
  sectionId, label: '', path: '/', order, isVisible: true, openInNewTab: false
});

export default function FooterManagerPage() {
  const [sectionEditor, setSectionEditor] = useState(null);
  const [linkEditor, setLinkEditor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const { refreshConfig } = useSiteConfig();

  const complete = async (operation, reload, message) => {
    setBusy(true);
    try {
      await operation();
      await reload();
      await refreshConfig(true);
      toast.success(message);
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to save footer changes.');
      return false;
    } finally { setBusy(false); }
  };
  const saveSection = async (reload) => {
    const saved = await complete(
      () => sectionEditor.sectionId
        ? api.updateSiteFooterSection(sectionEditor.sectionId, sectionEditor)
        : api.createSiteFooterSection(sectionEditor),
      reload, 'Footer section saved.'
    );
    if (saved) setSectionEditor(null);
  };
  const saveLink = async (reload) => {
    const saved = await complete(
      () => linkEditor.id
        ? api.updateSiteFooterLink(linkEditor.id, withoutId(linkEditor))
        : api.createSiteFooterLink(withoutId(linkEditor)),
      reload, 'Footer link saved.'
    );
    if (saved) setLinkEditor(null);
  };
  const remove = (reload) => complete(
    () => deleting.kind === 'section'
      ? api.deleteSiteFooterSection(deleting.item.sectionId)
      : api.deleteSiteFooterLink(deleting.item.id),
    reload, 'Footer item deleted.'
  ).then((saved) => { if (saved) setDeleting(null); });
  const reorder = (kind, items, index, step, reload, sectionId) => complete(async () => {
    const ordered = [...items];
    [ordered[index], ordered[index + step]] = [ordered[index + step], ordered[index]];
    await api.reorderSiteConfig({
      kind,
      ids: ordered.map((item) => kind === 'footerSections' ? item.sectionId : item.id),
      ...(sectionId ? { sectionId } : {})
    });
  }, reload, 'Footer order updated.');

  return <SiteConfigAdminLayout title="Footer Manager">{({ config, reload }) => <>
    <div className="d-flex justify-content-end mb-3"><button type="button" className="btn btn-blood-primary" onClick={() => setSectionEditor({ title: '', order: config.footerSections.length, isVisible: true })}>Add section</button></div>
    {config.footerSections.map((section, index) => {
      const links = config.footerLinks.filter((link) => link.sectionId === section.sectionId).sort((a, b) => a.order - b.order);
      return <section className="site-config-card mb-3" key={section.sectionId}>
        <header className="site-config-section-heading">
          <div><h3 className="h5 mb-1">{section.title}</h3><span className="small text-muted">{section.isVisible ? 'Visible' : 'Hidden'} · {links.length} links</span></div>
          <div className="d-flex flex-wrap gap-1">
            <button type="button" className="btn btn-sm btn-outline-secondary" disabled={!index} aria-label="Move section up" onClick={() => reorder('footerSections', config.footerSections, index, -1, reload)}>↑</button>
            <button type="button" className="btn btn-sm btn-outline-secondary" disabled={index === config.footerSections.length - 1} aria-label="Move section down" onClick={() => reorder('footerSections', config.footerSections, index, 1, reload)}>↓</button>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => complete(() => api.updateSiteFooterSection(section.sectionId, { ...section, isVisible: !section.isVisible }), reload, 'Section visibility updated.')}>{section.isVisible ? 'Hide' : 'Show'}</button>
            <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setSectionEditor({ ...section })}>Edit</button>
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setDeleting({ kind: 'section', item: section })}>Delete</button>
          </div>
        </header>
        {links.map((link, linkIndex) => <div className="site-config-row" key={link.id}>
          <div className="site-config-item-copy"><strong>{link.label}</strong><span>{link.path}</span></div>
          <span className={`badge ${link.isVisible ? 'text-bg-success' : 'text-bg-secondary'}`}>{link.isVisible ? 'Visible' : 'Hidden'}</span>
          <div className="d-flex flex-wrap gap-1">
            <button type="button" className="btn btn-sm btn-outline-secondary" disabled={!linkIndex} aria-label="Move link up" onClick={() => reorder('footerLinks', links, linkIndex, -1, reload, section.sectionId)}>↑</button>
            <button type="button" className="btn btn-sm btn-outline-secondary" disabled={linkIndex === links.length - 1} aria-label="Move link down" onClick={() => reorder('footerLinks', links, linkIndex, 1, reload, section.sectionId)}>↓</button>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => complete(() => api.updateSiteFooterLink(link.id, { ...withoutId(link), isVisible: !link.isVisible }), reload, 'Link visibility updated.')}>{link.isVisible ? 'Hide' : 'Show'}</button>
            <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setLinkEditor({ ...link })}>Edit</button>
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setDeleting({ kind: 'link', item: link })}>Delete</button>
          </div>
        </div>)}
        <button type="button" className="btn btn-sm btn-outline-danger mt-3" onClick={() => setLinkEditor(blankLink(section.sectionId, links.length))}>Add link to {section.title}</button>
        <div className="site-config-preview mt-3"><strong>Preview</strong><ul className="footer-links mt-2 mb-0">{links.filter((link) => link.isVisible).map((link) => <li key={link.id}>{link.label}</li>)}</ul></div>
      </section>;
    })}
    {sectionEditor && <Modal show onHide={() => setSectionEditor(null)} centered><Modal.Header closeButton><Modal.Title>{sectionEditor.sectionId ? 'Edit footer section' : 'Add footer section'}</Modal.Title></Modal.Header><Modal.Body>
      <label className="form-label" htmlFor="footer-section-title">Section title</label><input id="footer-section-title" className="form-control mb-3" maxLength={80} value={sectionEditor.title} onChange={(event) => setSectionEditor({ ...sectionEditor, title: event.target.value })} />
      <label className="form-check"><input className="form-check-input" type="checkbox" checked={sectionEditor.isVisible} onChange={(event) => setSectionEditor({ ...sectionEditor, isVisible: event.target.checked })} /> Visible</label>
    </Modal.Body><Modal.Footer><button type="button" className="btn btn-outline-secondary" onClick={() => setSectionEditor(null)}>Cancel</button><button type="button" className="btn btn-blood-primary" disabled={busy || !sectionEditor.title.trim()} onClick={() => saveSection(reload)}>{busy ? 'Saving…' : 'Save section'}</button></Modal.Footer></Modal>}
    {linkEditor && <Modal show onHide={() => setLinkEditor(null)} centered><Modal.Header closeButton><Modal.Title>{linkEditor.id ? 'Edit footer link' : 'Add footer link'}</Modal.Title></Modal.Header><Modal.Body>
      <div className="mb-3"><label className="form-label" htmlFor="footer-link-label">Label</label><input id="footer-link-label" className="form-control" maxLength={60} value={linkEditor.label} onChange={(event) => setLinkEditor({ ...linkEditor, label: event.target.value })} /></div>
      <div className="mb-3"><label className="form-label" htmlFor="footer-link-path">Path or URL</label><input id="footer-link-path" className="form-control" maxLength={2048} value={linkEditor.path} onChange={(event) => setLinkEditor({ ...linkEditor, path: event.target.value })} /></div>
      <label className="form-check me-3"><input className="form-check-input" type="checkbox" checked={linkEditor.isVisible} onChange={(event) => setLinkEditor({ ...linkEditor, isVisible: event.target.checked })} /> Visible</label>
      <label className="form-check"><input className="form-check-input" type="checkbox" checked={linkEditor.openInNewTab} onChange={(event) => setLinkEditor({ ...linkEditor, openInNewTab: event.target.checked })} /> Open in new tab</label>
    </Modal.Body><Modal.Footer><button type="button" className="btn btn-outline-secondary" onClick={() => setLinkEditor(null)}>Cancel</button><button type="button" className="btn btn-blood-primary" disabled={busy || !linkEditor.label.trim() || !linkEditor.path.trim()} onClick={() => saveLink(reload)}>{busy ? 'Saving…' : 'Save link'}</button></Modal.Footer></Modal>}
    <Modal show={!!deleting} onHide={() => setDeleting(null)} centered><Modal.Header closeButton><Modal.Title>Delete footer item?</Modal.Title></Modal.Header><Modal.Body>{deleting?.kind === 'section' ? `Delete “${deleting.item.title}” and all its links?` : `Delete “${deleting?.item.label}”?`}</Modal.Body><Modal.Footer><button type="button" className="btn btn-outline-secondary" onClick={() => setDeleting(null)}>Cancel</button><button type="button" className="btn btn-danger" disabled={busy} onClick={() => remove(reload)}>{busy ? 'Deleting…' : 'Delete'}</button></Modal.Footer></Modal>
  </>}</SiteConfigAdminLayout>;
}
