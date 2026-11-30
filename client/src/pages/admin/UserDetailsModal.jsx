import React from 'react';
import { Modal } from 'react-bootstrap';

const fields = ['name', 'email', 'phone', 'role', 'bloodGroup', 'city', 'hospital', 'address', 'age', 'gender', 'isVerified', 'isActive', 'lastLoginAt', 'createdAt'];
const displayValue = (key, value) => {
  if (value === undefined || value === null || value === '') return '—';
  if (key === 'lastLoginAt' || key === 'createdAt') return new Date(value).toLocaleString();
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
};

export default function UserDetailsModal({ user, activity, onHide }) {
  return <Modal show={!!user} onHide={onHide} centered size="lg" aria-labelledby="user-details-modal-title">
    <Modal.Header closeButton><Modal.Title id="user-details-modal-title">User details</Modal.Title></Modal.Header>
    <Modal.Body>
      {user && <div className="row g-2 mb-4">{fields.map((field) => <div className="col-12 col-sm-6" key={field}>
        <div className="border rounded-2 p-2"><small className="text-muted d-block">{field}</small><span>{displayValue(field, user[field])}</span></div>
      </div>)}</div>}
      <h3 className="h6">Security activity timeline</h3>
      {activity.length ? <ol className="small">{activity.map((item) => <li key={item._id}>{new Date(item.createdAt).toLocaleString()} — {item.action} ({item.role})</li>)}</ol> : <p className="small text-muted">No retained activity records.</p>}
    </Modal.Body>
    <Modal.Footer><button type="button" className="btn btn-outline-secondary" onClick={onHide}>Close</button></Modal.Footer>
  </Modal>;
}
