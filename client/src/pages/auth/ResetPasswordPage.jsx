import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../../components/BrandLogo';
import Alert from '../../components/Alert';
import SEO from '../../components/common/SEO';
import api from '../../services/api';

const resetDetails = () => {
  const values = new URLSearchParams(window.location.hash.slice(1));
  return { token: values.get('token') || '', role: values.get('role') || '' };
};

export default function ResetPasswordPage() {
  const [reset] = useState(resetDetails);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (password !== confirmation) {
      setMessage({ type: 'error', text: 'Passwords do not match.' });
      return;
    }
    setLoading(true);
    try {
      const response = await api.completePasswordReset({ ...reset, password });
      setMessage({ type: 'success', text: response.message });
      setPassword('');
      setConfirmation('');
      window.history.replaceState(null, '', window.location.pathname);
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Unable to reset password.' });
    } finally { setLoading(false); }
  };

  return <div className="container app-container py-5">
    <SEO title="Reset Password | BloodLink" description="Set a new password for your BloodLink account." noindex nofollow />
    <section className="premium-card mx-auto p-4" style={{ maxWidth: 480 }}>
      <div className="d-flex justify-content-center mb-3"><BrandLogo height={56} /></div>
      <h1 className="h3 text-center">Set a new password</h1>
      {message && <Alert type={message.type} message={message.text} />}
      {!reset.token || !['donor', 'patient'].includes(reset.role)
        ? <p className="text-muted">This password reset link is invalid or expired. <Link to="/forgot-password">Request another link</Link>.</p>
        : <form onSubmit={submit}>
          <label className="form-label" htmlFor="new-password">New password</label>
          <input id="new-password" type="password" className="form-control mb-3" minLength={8} maxLength={128} required value={password} onChange={(event) => setPassword(event.target.value)} />
          <label className="form-label" htmlFor="confirm-password">Confirm new password</label>
          <input id="confirm-password" type="password" className="form-control mb-3" minLength={8} maxLength={128} required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
          <button type="submit" className="btn btn-blood-primary w-100" disabled={loading}>{loading ? 'Updating…' : 'Update password'}</button>
        </form>}
    </section>
  </div>;
}
