import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import FormInput from '../../components/forms/FormInput';
import PasswordInput from '../../components/forms/PasswordInput';
import Alert from '../../components/Alert';
import SEO from '../../components/common/SEO';
import BrandLogo from '../../components/BrandLogo';

export default function AdminLoginPage() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [authAlert, setAuthAlert] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const validate = () => {
    const errs = {};
    if (!formData.email || !/^\S+@\S+\.\S+$/.test(formData.email)) {
      errs.email = 'Valid administrative email is required.';
    }
    if (!formData.password) {
      errs.password = 'Password is required.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthAlert(null);
    if (!validate() || loading) return;

    try {
      setLoading(true);
      await login('admin', formData);
      const from = location.state?.from?.pathname;
      navigate(from || '/admin/dashboard', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid administrative credentials.';
      setAuthAlert({ type: 'error', message: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container app-container py-5">
      <SEO title="Administrative Portal | BloodLink" description="Restricted BloodLink administrative login." noindex nofollow />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="premium-card mx-auto p-4 border border-dark-subtle"
        style={{ maxWidth: '440px' }}
      >
        <div className="text-center mb-4">
          <div className="d-flex justify-content-center mb-2"><BrandLogo height={64} /></div>
          <h1 className="h4 fw-bold mb-1 text-dark">Administrative Portal</h1>
          <p className="text-muted small">Restricted access for system administrators only</p>
        </div>

        {authAlert && (
          <Alert
            type={authAlert.type}
            message={authAlert.message}
            onClose={() => setAuthAlert(null)}
          />
        )}

        <form onSubmit={handleSubmit} noValidate>
          <FormInput
            label="Admin Email"
            name="email"
            type="email"
            placeholder="Admin email address"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            error={errors.email}
            icon="bi-shield-shaded"
            required
          />

          <PasswordInput
            label="Secret Key / Password"
            name="password"
            placeholder="Enter administrative password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            error={errors.password}
            required
          />

          <button
            type="submit"
            className="btn btn-dark btn-shine-sweep w-100 py-2 d-flex align-items-center justify-content-center gap-2 mt-4"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <i className="bi bi-key-fill" />
                <span>Authorize & Enter</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-4 pt-3 border-top text-center text-muted" style={{ fontSize: '0.75rem' }}>
          <i className="bi bi-info-circle me-1" />
          All access attempts are monitored and logged. Unauthorized access is strictly prohibited.
        </div>
      </motion.div>
    </div>
  );
}
