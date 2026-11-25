import React from 'react';
import SiteLinkList from './SiteLinkList';

const blankColumn = { title: 'New column', visible: true, order: 0, links: [] };

export default function NavigationFooterTab({ value, onChange, onMove }) {
  const columns = value.footer.columns;
  return <>
    <section className="settings-card mb-4">
      <h2 className="h5">Navbar editor</h2>
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-6"><label className="form-label" htmlFor="cta-text">CTA button text</label><input id="cta-text" className="form-control" value={value.navbar.ctaText} onChange={(event) => onChange(['navbar', 'ctaText'], event.target.value)} /></div>
        <div className="col-12 col-md-6"><label className="form-label" htmlFor="cta-link">CTA link (site path or HTTPS URL)</label><input id="cta-link" className="form-control" value={value.navbar.ctaLink} onChange={(event) => onChange(['navbar', 'ctaLink'], event.target.value)} /></div>
      </div>
      <SiteLinkList items={value.navbar.items} path={['navbar', 'items']} mode="menu" onChange={onChange} onMove={onMove} />
      <div className="settings-preview mt-3"><strong>Preview: </strong>{value.navbar.items.filter((item) => item.visible).sort((a, b) => a.order - b.order).map((item) => <span className="badge text-bg-light border me-2" key={`${item.label}-${item.path}`}>{item.label}</span>)}</div>
    </section>
    <section className="settings-card">
      <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
        <h2 className="h5 mb-0">Footer editor</h2>
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => onChange(['footer', 'columns'], (list) => [...list, { ...blankColumn, order: list.length }])}>Add column</button>
      </div>
      <div className="row g-3">
        {columns.map((column, index) => <div className="col-12 col-xl-6" key={`${column.title}-${index}`}>
          <div className="border rounded-3 p-3 h-100">
            <div className="d-flex gap-2 align-items-end mb-3">
              <div className="flex-grow-1"><label className="form-label small" htmlFor={`column-${index}`}>Column title</label><input id={`column-${index}`} className="form-control" value={column.title} onChange={(event) => onChange(['footer', 'columns', index, 'title'], event.target.value)} /></div>
              <label className="form-check mb-2"><input className="form-check-input" type="checkbox" checked={column.visible} onChange={(event) => onChange(['footer', 'columns', index, 'visible'], event.target.checked)} /> Visible</label>
              <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => onChange(['footer', 'columns'], (list) => list.filter((_, itemIndex) => itemIndex !== index))}>Delete</button>
            </div>
            <SiteLinkList items={column.links} path={['footer', 'columns', index, 'links']} mode="footer" onChange={onChange} onMove={onMove} />
          </div>
        </div>)}
      </div>
      <div className="settings-preview mt-3"><strong>Preview: </strong>{columns.filter((column) => column.visible).sort((a, b) => a.order - b.order).map((column) => <span className="badge text-bg-light border me-2" key={column.title}>{column.title}</span>)}</div>
      <div className="row g-3 mt-2">
        <div className="col-12"><label className="form-label" htmlFor="footer-about">About / mission</label><textarea id="footer-about" className="form-control" maxLength={1000} rows="3" value={value.footer.about} onChange={(event) => onChange(['footer', 'about'], event.target.value)} /></div>
        <div className="col-12 col-md-6"><label className="form-label" htmlFor="footer-copyright">Copyright text</label><input id="footer-copyright" className="form-control" value={value.footer.copyright} onChange={(event) => onChange(['footer', 'copyright'], event.target.value)} /></div>
        <div className="col-12 col-md-6"><label className="form-label" htmlFor="footer-urgent">Urgent-help banner text</label><input id="footer-urgent" className="form-control" value={value.footer.urgentHelp} onChange={(event) => onChange(['footer', 'urgentHelp'], event.target.value)} /></div>
        <div className="col-12"><label className="form-check"><input className="form-check-input" type="checkbox" checked={value.footer.newsletterEnabled} onChange={(event) => onChange(['footer', 'newsletterEnabled'], event.target.checked)} /> Enable newsletter form</label></div>
      </div>
    </section>
  </>;
}
