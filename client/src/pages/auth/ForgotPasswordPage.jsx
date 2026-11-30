import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import FormInput from '../../components/forms/FormInput';
import Alert from '../../components/Alert';
import SEO from '../../components/common/SEO';
import BrandLogo from '../../components/BrandLogo';
import api from '../../services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('donor');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await api.requestPasswordReset(role, email.trim());
      setSubmitted(true);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to request a reset link.');
    } finally { setLoading(false); }
  };

  return (
    <div className="container app-container py-5">
      <SEO title="Forgot Password | BloodLink" description="Reset your BloodLink account password." noindex nofollow />
      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="premium-card mx-auto form-animate p-4" style={{ maxWidth: 440 }}>
        <div className="text-center mb-4">
          <div className="d-flex justify-content-center mb-2"><BrandLogo height={64} /></div>
          <h1 className="h3 fw-bold mt-2">Forgot password</h1>
          <p className="text-muted small">Enter the email address on your account.</p>
        </div>
        {submitted ? (
          <Alert type="success">
            <strong>Request received.</strong>
            <p className="small mb-0 mt-2">If an active account matches that email, a one-time reset link will be sent.</p>
          </Alert>
        ) : (
          <form onSubmit={submit} noValidate>
            <div className="mb-3">
              <label className="form-label" htmlFor="reset-role">Account type</label>
              <select id="reset-role" className="form-select" value={role} onChange={(event) => setRole(event.target.value)}>
                <option value="donor">Donor</option><option value="patient">Patient</option>
              </select>
            </div>
            <FormInput
              label="Account email"
              name="email"
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(event) => { setEmail(event.target.value); setError(''); }}
              error={error}
              required
            />
            {error && <Alert type="error" message={error} />}
            <button type="submit" disabled={loading} className="btn btn-blood-primary btn-shine-sweep w-100">{loading ? 'Sending…' : 'Send reset link'}</button>
          </form>
        )}
        <div className="text-center mt-4 pt-3 border-top">
          <Link to="/login" className="small text-danger fw-semibold text-decoration-none">
            <i className="bi bi-arrow-left me-1" />Back to login
          </Link>
        </div>
      </motion.section>
    </div>
  );
}
