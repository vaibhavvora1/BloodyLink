import React from 'react';

const blankFooterLink = { label: 'New link', url: '/', icon: '', enabled: true, visible: true, order: 0 };
const blankMenuItem = { label: 'New page', path: '/', visible: true, order: 0, showWhen: 'always', roles: [] };

function ItemControls({ index, total, onMove, onRemove }) {
  return <div className="d-flex gap-1">
    <button type="button" className="btn btn-sm btn-outline-secondary" aria-label="Move up" disabled={!index} onClick={() => onMove(-1)}>↑</button>
    <button type="button" className="btn btn-sm btn-outline-secondary" aria-label="Move down" disabled={index === total - 1} onClick={() => onMove(1)}>↓</button>
    <button type="button" className="btn btn-sm btn-outline-danger" onClick={onRemove}>Delete</button>
  </div>;
}

export default function SiteLinkList({ items, path, mode, onChange, onMove }) {
  const isMenu = mode === 'menu';
  const fields = isMenu ? [['label', 'Label'], ['path', 'Path or HTTPS URL']] : [['label', 'Label'], ['url', 'Path or HTTPS URL']];
  const add = () => onChange(path, (list) => [...list, { ...(isMenu ? blankMenuItem : blankFooterLink), order: list.length }]);
  const update = (index, key, value) => onChange([...path, index, key], value);
  const remove = (index) => onChange(path, (list) => list.filter((_, itemIndex) => itemIndex !== index));

  return <div>
    <div className="d-flex justify-content-between align-items-center mb-2">
      <h3 className="h6 mb-0">{isMenu ? 'Menu items' : 'Column links'}</h3>
      <button type="button" className="btn btn-sm btn-outline-danger" onClick={add}>Add link</button>
    </div>
    {items.map((item, index) => <div className="settings-list-row" key={`${item.label}-${index}`}>
      <div className="row g-2 flex-grow-1 align-items-end">
        {fields.map(([key, label]) => <div className="col-12 col-md-4" key={key}>
          <label className="form-label small" htmlFor={`${mode}-${index}-${key}`}>{label}</label>
          <input id={`${mode}-${index}-${key}`} className="form-control form-control-sm" value={item[key]} maxLength={2048} onChange={(event) => update(index, key, event.target.value)} />
        </div>)}
        {isMenu && <div className="col-12 col-md-4">
          <label className="form-label small" htmlFor={`menu-visibility-${index}`}>Show when</label>
          <select id={`menu-visibility-${index}`} className="form-select form-select-sm" value={item.showWhen} onChange={(event) => update(index, 'showWhen', event.target.value)}>
            <option value="always">Everyone</option><option value="logged-in">Logged in</option><option value="logged-out">Logged out</option>
          </select>
        </div>}
        {isMenu && <div className="col-12 col-md-6">
          <label className="form-label small" htmlFor={`menu-roles-${index}`}>Roles (empty means all)</label>
          <select id={`menu-roles-${index}`} multiple className="form-select form-select-sm" value={item.roles} onChange={(event) => update(index, 'roles', Array.from(event.target.selectedOptions, (option) => option.value))}>
            {['donor', 'patient', 'admin'].map((role) => <option key={role} value={role}>{role}</option>)}
          </select>
        </div>}
        <div className="col-12"><label className="form-check"><input className="form-check-input" type="checkbox" checked={item.visible} onChange={(event) => update(index, 'visible', event.target.checked)} /> Visible</label></div>
      </div>
      <ItemControls index={index} total={items.length} onMove={(step) => onMove(path, index, step)} onRemove={() => remove(index)} />
    </div>)}
  </div>;
}
