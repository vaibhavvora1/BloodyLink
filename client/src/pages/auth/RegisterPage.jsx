import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../../components/BrandLogo';
import useForm from '../../hooks/useForm';
import { validators } from '../../utils/validators';
import FormInput from '../../components/forms/FormInput';
import PasswordInput from '../../components/forms/PasswordInput';
import BloodGroupSelect from '../../components/forms/BloodGroupSelect';
import Alert from '../../components/Alert';
import SEO from '../../components/common/SEO';

const initialValues = {
  role: 'donor', name: '', email: '', phone: '',
  bloodGroup: '', password: '', confirmPassword: '',
  city: '', age: '', gender: '', hospital: ''
};

const validate = (values) => {
  const errs = {};
  const nameErr = validators.required(values.name, 'Full name');
  if (nameErr) errs.name = nameErr;
  const emailErr = validators.email(values.email);
  if (emailErr) errs.email = emailErr;
  const phoneErr = validators.phone(values.phone);
  if (phoneErr) errs.phone = phoneErr;
  const bgErr = validators.bloodGroup(values.bloodGroup);
  if (bgErr) errs.bloodGroup = bgErr;
  const pwErr = validators.passwordStrength(values.password);
  if (pwErr) errs.password = pwErr;
  const cpwErr = validators.confirmPassword(values.confirmPassword, values.password);
  if (cpwErr) errs.confirmPassword = cpwErr;
  if (values.role === 'donor') {
    const ageErr = validators.age(values.age, 18);
    if (ageErr) errs.age = ageErr;
  }
  return errs;
};

const roleDashboardMap = {
  donor: '/donor/dashboard',
  patient: '/patient/dashboard'
};

export default function RegisterPage() {
  const [alertInfo, setAlertInfo] = useState(null);
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const selectedRole = new URLSearchParams(location.search).get('role') === 'patient' ? 'patient' : 'donor';

  const {
    values, errors, touched, isSubmitting,
    handleChange, handleBlur, handleSubmit, setFieldValue
  } = useForm({ initialValues: { ...initialValues, role: selectedRole }, validate });

  const getError = (field) => (touched[field] ? errors[field] : undefined);

  const handleRegisterSubmit = async (formValues) => {
    setAlertInfo(null);
    try {
      const { confirmPassword, role, ...payload } = formValues;
      await register(role, payload);
      navigate(roleDashboardMap[role] || '/', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      setAlertInfo({ type: 'error', message: msg });
    }
  };

  return (
    <div className="container app-container py-5">
      <SEO title="Create Account | BloodLink" description="Register as a voluntary blood donor or patient on BloodLink." noindex nofollow />
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="premium-card mx-auto p-4" style={{ maxWidth: '520px' }}>
        <div className="text-center mb-4">
          <div className="d-flex justify-content-center mb-2"><BrandLogo height={64} /></div>
          <h1 className="h3 fw-bold mb-1">Create an Account</h1>
          <p className="text-muted small">Join Bloodlink to save lives or request urgent blood</p>
        </div>

        {alertInfo && <Alert type={alertInfo.type} message={alertInfo.message} onClose={() => setAlertInfo(null)} />}

        <form onSubmit={handleSubmit(handleRegisterSubmit)} noValidate>
          <div className="mb-3">
            <label className="form-label small fw-semibold text-dark mb-1">I am registering as</label>
            <div className="btn-group w-100" role="group">
              {['donor', 'patient'].map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`btn btn-sm ${values.role === r ? 'btn-danger' : 'btn-outline-secondary'} text-capitalize`}
                  onClick={() => setFieldValue('role', r)}
                >
                  <i className={`bi ${r === 'donor' ? 'bi-heart-fill' : 'bi-hospital-fill'} me-1`} />
                  {r === 'donor' ? 'Blood Donor' : 'Patient'}
                </button>
              ))}
            </div>
          </div>

          <FormInput label="Full Name" name="name" placeholder="Full name" value={values.name} onChange={handleChange} onBlur={handleBlur} error={getError('name')} icon="bi-person-fill" required />
          <FormInput label="Email Address" name="email" type="email" placeholder="Email address" value={values.email} onChange={handleChange} onBlur={handleBlur} error={getError('email')} icon="bi-envelope-fill" required />

          <div className="row g-2">
            <div className="col-6">
              <BloodGroupSelect label="Blood Group" name="bloodGroup" value={values.bloodGroup} onChange={handleChange} onBlur={handleBlur} error={getError('bloodGroup')} required />
            </div>
            <div className="col-6">
              <FormInput label="City" name="city" placeholder="City" value={values.city} onChange={handleChange} onBlur={handleBlur} error={getError('city')} required />
            </div>
          </div>

          {values.role === 'donor' ? (
            <div className="row g-2">
              <div className="col-6">
                <FormInput label="Age" name="age" type="number" min="18" max="65" value={values.age} onChange={handleChange} onBlur={handleBlur} error={getError('age')} required />
              </div>
              <div className="col-6">
                <label className="form-label small fw-semibold text-dark mb-1">Gender</label>
                <select className="form-select form-select-sm" name="gender" value={values.gender} onChange={handleChange} onBlur={handleBlur}>
                  <option value="">Select gender</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          ) : (
            <FormInput label="Hospital" name="hospital" placeholder="Hospital name" value={values.hospital} onChange={handleChange} onBlur={handleBlur} error={getError('hospital')} required />
          )}

          <FormInput label="Phone Number" name="phone" type="tel" placeholder="10-digit Indian mobile number" value={values.phone} onChange={handleChange} onBlur={handleBlur} error={getError('phone')} icon="bi-telephone-fill" required />
          <PasswordInput label="Create Password" name="password" placeholder="Min 8 chars, 1 uppercase, 1 lowercase, 1 number" value={values.password} onChange={handleChange} onBlur={handleBlur} error={getError('password')} required />
          <PasswordInput label="Confirm Password" id="confirmPassword" name="confirmPassword" placeholder="Confirm your password" value={values.confirmPassword} onChange={handleChange} onBlur={handleBlur} error={getError('confirmPassword')} required />

          <button type="submit" className="btn btn-blood-primary btn-shine-sweep w-100 py-2 d-flex align-items-center justify-content-center gap-2 mt-3" disabled={isSubmitting}>
            {isSubmitting ? <span className="spinner-border spinner-border-sm" role="status" /> : null}
            <span>{isSubmitting ? 'Creating account...' : 'Complete Registration'}</span>
          </button>
        </form>

        <div className="text-center mt-3 pt-2 border-top">
          <span className="small text-muted">Already registered? </span>
          <Link to="/login" className="small text-danger fw-bold text-decoration-none">Sign In</Link>
        </div>
      </motion.div>
    </div>
  );
}
