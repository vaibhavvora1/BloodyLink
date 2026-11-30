import React, { useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap';

export default function UserEditModal({ user, saving, onHide, onSave }) {
  const [form, setForm] = useState({});
  useEffect(() => {
    if (user) setForm({ name: user.name || '', phone: user.phone || '', city: user.city || '', bloodGroup: user.bloodGroup || '', ...(user.role === 'patient' ? { hospital: user.hospital || '' } : {}) });
  }, [user]);
  const field = (key, label) => <div className="mb-3" key={key}>
    <label className="form-label" htmlFor={`user-edit-${key}`}>{label}</label>
    <input id={`user-edit-${key}`} className="form-control" value={form[key] || ''} onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))} required />
  </div>;
  return <Modal show={!!user} onHide={onHide} centered aria-labelledby="user-edit-modal-title">
    <form onSubmit={(event) => { event.preventDefault(); onSave(form); }}>
      <Modal.Header closeButton><Modal.Title id="user-edit-modal-title">Edit basic information</Modal.Title></Modal.Header>
      <Modal.Body>
        {user && <><p className="small text-muted">Email and role cannot be changed here.</p>{field('name', 'Name')}{field('phone', 'Phone')}{field('city', 'City')}
          <label className="form-label" htmlFor="user-edit-bloodGroup">Blood group</label>
          <select id="user-edit-bloodGroup" className="form-select mb-3" value={form.bloodGroup || ''} onChange={(event) => setForm((current) => ({ ...current, bloodGroup: event.target.value }))} required>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => <option key={group}>{group}</option>)}
          </select>
          {user.role === 'patient' && field('hospital', 'Hospital')}
        </>}
      </Modal.Body>
      <Modal.Footer><button type="button" className="btn btn-outline-secondary" onClick={onHide}>Cancel</button><button type="submit" className="btn btn-blood-primary" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button></Modal.Footer>
    </form>
  </Modal>;
}
