import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';

export default function UserConfirmModal({ action, user, busy, onCancel, onConfirm }) {
  const [adminPassword, setAdminPassword] = useState('');
  const needsPassword = action?.type === 'delete';
  const labels = {
    suspend: 'Suspend this account? The user will be signed out and unable to sign in.',
    reactivate: 'Reactivate this account?',
    logout: 'Revoke all active sessions for this user?',
    reset: 'Send a one-time password reset link to the registered email?',
    verify: `Mark ${user?.name || 'this user'} as verified?`,
    unverify: 'Remove this user’s verification?',
    delete: 'Delete this user’s personal data and deactivate the account? Re-enter your admin password to confirm.'
  };
  return <Modal show={!!action} onHide={onCancel} centered aria-labelledby="user-confirm-modal-title">
    <Modal.Header closeButton><Modal.Title id="user-confirm-modal-title">Confirm administrator action</Modal.Title></Modal.Header>
    <Modal.Body>
      <p>{labels[action?.type] || 'Confirm this action.'}</p>
      {needsPassword && <div><label className="form-label" htmlFor="admin-confirm-password">Admin password</label><input id="admin-confirm-password" type="password" className="form-control" autoComplete="current-password" value={adminPassword} onChange={(event) => setAdminPassword(event.target.value)} required /></div>}
    </Modal.Body>
    <Modal.Footer><button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancel</button><button type="button" className="btn btn-danger" disabled={busy || (needsPassword && !adminPassword)} onClick={() => onConfirm(adminPassword)}>{busy ? 'Working…' : 'Confirm'}</button></Modal.Footer>
  </Modal>;
}
