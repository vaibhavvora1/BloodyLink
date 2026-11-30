import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../../components/BrandLogo';
import useForm from '../../hooks/useForm';
import { validators } from '../../utils/validators';
import FormInput from '../../components/forms/FormInput';
import PasswordInput from '../../components/forms/PasswordInput';
import Alert from '../../components/Alert';
import SEO from '../../components/common/SEO';

const initialValues = { role: 'donor', email: '', password: '' };

const validate = (values) => {
  const errs = {};
  const emailErr = validators.email(values.email);
  if (emailErr) errs.email = emailErr;

  const pwErr = validators.required(values.password, 'Password');
  if (pwErr) {
    errs.password = pwErr;
  } else if (values.password.length < 8) {
    errs.password = 'Password must be at least 8 characters.';
  }
  return errs;
};

const roleDashboardMap = {
  donor: '/donor/dashboard',
  patient: '/patient/dashboard'
};

export default function LoginPage() {
  const [alertInfo, setAlertInfo] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const selectedRole = new URLSearchParams(location.search).get('role') === 'patient' ? 'patient' : 'donor';

  const {
    values, errors, touched, isSubmitting,
    handleChange, handleBlur, handleSubmit, setFieldValue
  } = useForm({ initialValues: { ...initialValues, role: selectedRole }, validate });

  const getError = (field) => (touched[field] ? errors[field] : undefined);

  const handleLoginSubmit = async (formValues) => {
    setAlertInfo(null);
    try {
      await login(formValues.role, {
        email: formValues.email,
        password: formValues.password
      });
      const from = location.state?.from?.pathname;
      const dashboard = roleDashboardMap[formValues.role] || '/';
      navigate(from || dashboard, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid credentials. Please try again.';
      setAlertInfo({ type: 'error', message: msg });
    }
  };

  return (
    <div className="container app-container py-5">
      <SEO title="Sign In | BloodLink" description="Sign in to your BloodLink donor or patient account." noindex nofollow />
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="premium-card mx-auto p-4" style={{ maxWidth: '440px' }}>
        <div className="text-center mb-4">
          <div className="d-flex justify-content-center mb-2"><BrandLogo height={64} /></div>
          <h1 className="h3 fw-bold mb-1">Welcome Back</h1>
          <p className="text-muted small">Sign in to your Bloodlink account</p>
        </div>

        {alertInfo && <Alert type={alertInfo.type} message={alertInfo.message} onClose={() => setAlertInfo(null)} />}

        <form onSubmit={handleSubmit(handleLoginSubmit)} noValidate>
          <div className="mb-3">
            <label className="form-label small fw-semibold text-dark mb-1">Account Type</label>
            <div className="btn-group w-100" role="group">
              {['donor', 'patient'].map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`btn btn-sm ${values.role === r ? 'btn-danger' : 'btn-outline-secondary'} text-capitalize`}
                  onClick={() => setFieldValue('role', r)}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <FormInput
            label="Email Address"
            name="email"
            type="email"
            placeholder="Email address"
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('email')}
            icon="bi-envelope-fill"
            required
          />

          <PasswordInput
            label="Password"
            name="password"
            placeholder="Enter your password"
            value={values.password}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('password')}
            required
          />

          <div className="d-flex justify-content-end mb-4">
            <Link to="/forgot-password" className="small text-danger text-decoration-none">
              Forgot password?
            </Link>
          </div>

          <button type="submit" className="btn btn-blood-primary btn-shine-sweep w-100 py-2 d-flex align-items-center justify-content-center gap-2" disabled={isSubmitting}>
            {isSubmitting ? (
              <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
            ) : (
              <i className="bi bi-box-arrow-in-right" />
            )}
            <span>{isSubmitting ? 'Signing in...' : 'Sign In'}</span>
          </button>
        </form>

        <div className="text-center mt-4 pt-3 border-top">
          <p className="text-muted small mb-0">
            Don't have an account?{' '}
            <Link to="/register" className="text-danger fw-semibold text-decoration-none">
              Register here
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
