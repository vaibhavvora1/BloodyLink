import React from 'react';

const contactFields = [
  ['email', 'Contact email', 'email'],
  ['phone', 'Phone', 'tel'],
  ['whatsappNumber', 'WhatsApp number', 'tel'],
  ['address', 'Address', 'text'],
  ['mapsUrl', 'Google Maps link (HTTPS)', 'url'],
  ['workingHours', 'Working hours', 'text'],
  ['emergencyHelpline', 'Emergency helpline text', 'text']
];
const socialFields = [
  ['instagram', 'Instagram'], ['facebook', 'Facebook'], ['x', 'X / Twitter'],
  ['linkedin', 'LinkedIn'], ['youtube', 'YouTube'], ['whatsappChannel', 'WhatsApp channel'],
  ['telegram', 'Telegram']
];
const blankLink = { label: '', url: '', icon: 'link-45deg', enabled: true, visible: true, order: 0 };

function OrderedButtons({ index, total, onMove, onRemove }) {
  return <div className="d-flex gap-1">
    <button type="button" className="btn btn-sm btn-outline-secondary" aria-label="Move up" disabled={!index} onClick={() => onMove(-1)}>↑</button>
    <button type="button" className="btn btn-sm btn-outline-secondary" aria-label="Move down" disabled={index === total - 1} onClick={() => onMove(1)}>↓</button>
    <button type="button" className="btn btn-sm btn-outline-danger" onClick={onRemove}>Remove</button>
  </div>;
}

export default function ContactSocialTab({ value, onChange, onMove }) {
  const edit = (index, field, next) => onChange(['customLinks', index, field], next);
  return <>
    <section className="settings-card mb-4">
      <h2 className="h5">Contact information</h2>
      <div className="row g-3">
        {contactFields.map(([key, label, type]) => <div className="col-12 col-md-6" key={key}>
          <label className="form-label" htmlFor={`contact-${key}`}>{label}</label>
          <input id={`contact-${key}`} type={type} className="form-control" value={value.contact[key] || ''} onChange={(event) => onChange(['contact', key], event.target.value)} />
        </div>)}
      </div>
    </section>
    <section className="settings-card mb-4">
      <h2 className="h5">Social links</h2>
      {socialFields.map(([key, label]) => <div className="row g-2 align-items-center mb-3" key={key}>
        <div className="col-12 col-md-2 fw-semibold">{label}</div>
        <div className="col-12 col-md-7"><label className="visually-hidden" htmlFor={`social-${key}`}>{label} URL</label><input id={`social-${key}`} className="form-control" type="url" placeholder="https://" value={value.socials[key]?.url || ''} onChange={(event) => onChange(['socials', key, 'url'], event.target.value)} /></div>
        <div className="col-6 col-md-2"><label className="form-check"><input className="form-check-input" type="checkbox" checked={!!value.socials[key]?.enabled} onChange={(event) => onChange(['socials', key, 'enabled'], event.target.checked)} /> Enabled</label></div>
      </div>)}
    </section>
    <section className="settings-card">
      <div className="d-flex justify-content-between align-items-center gap-2 mb-3"><h2 className="h5 mb-0">Custom links</h2><button className="btn btn-sm btn-outline-danger" type="button" onClick={() => onChange(['customLinks'], (list) => [...list, { ...blankLink, order: list.length }])}>Add link</button></div>
      {value.customLinks.map((link, index) => <div className="settings-list-row" key={`${link.label}-${index}`}>
        <div className="row g-2 flex-grow-1">
          {['label', 'url', 'icon'].map((field) => <div className="col-12 col-md-4" key={field}><label className="form-label small" htmlFor={`custom-${index}-${field}`}>{field === 'url' ? 'HTTPS URL' : field}</label><input id={`custom-${index}-${field}`} className="form-control form-control-sm" value={link[field]} onChange={(event) => edit(index, field, event.target.value)} /></div>)}
          <div className="col-12 d-flex gap-3"><label className="form-check"><input className="form-check-input" type="checkbox" checked={link.enabled} onChange={(event) => edit(index, 'enabled', event.target.checked)} /> Enabled</label><label className="form-check"><input className="form-check-input" type="checkbox" checked={link.visible} onChange={(event) => edit(index, 'visible', event.target.checked)} /> Visible</label></div>
        </div>
        <OrderedButtons index={index} total={value.customLinks.length} onMove={(step) => onMove(['customLinks'], index, step)} onRemove={() => onChange(['customLinks'], (list) => list.filter((_, itemIndex) => itemIndex !== index))} />
      </div>)}
    </section>
  </>;
}
