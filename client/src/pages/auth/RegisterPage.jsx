import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import useMultiStepRegister, { buildRegisterPayload } from '../../hooks/useMultiStepRegister';
import BrandLogo from '../../components/BrandLogo';
import Alert from '../../components/Alert';
import SEO from '../../components/common/SEO';
import Loader from '../../components/common/Loader';
import RegisterStepper from '../../components/auth/RegisterStepper';
import RegisterStepFields from '../../components/auth/RegisterStepFields';
import EmailPreviewCard from '../../components/auth/EmailPreviewCard';
import { DonorWelcomeEmail, PatientWelcomeEmail } from '../../emails';
import '../../styles/registration.css';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const initialRole = new URLSearchParams(location.search).get('role') === 'patient' ? 'patient' : 'donor';

  const { step, setStep, values, errors, setField, handleChange, validateCurrentStep } = useMultiStepRegister(initialRole);
  const [submitting, setSubmitting] = useState(false);
  const [alertInfo, setAlertInfo] = useState(null);
  const [registeredInfo, setRegisteredInfo] = useState(null);
  const stepBoxRef = useRef(null);

  useEffect(() => {
    const firstField = stepBoxRef.current?.querySelector('input, select, button');
    firstField?.focus();
  }, [step]);

  const emailHtml = useMemo(() => {
    if (!registeredInfo) return '';
    const fn = registeredInfo.role === 'donor' ? DonorWelcomeEmail : PatientWelcomeEmail;
    return fn({
      name: registeredInfo.name,
      role: registeredInfo.role,
      bloodGroup: registeredInfo.bloodGroup,
      verifyUrl: 'https://bloodlink.org/verify-email?token=sample-token'
    });
  }, [registeredInfo]);

  const handleNext = () => {
    setAlertInfo(null);
    if (validateCurrentStep(step)) setStep((s) => Math.min(4, s + 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlertInfo(null);
    if (!validateCurrentStep(4) || submitting) return;

    setSubmitting(true);
    try {
      const payload = buildRegisterPayload(values);
      await register(values.role, payload);
      setRegisteredInfo({
        role: values.role,
        name: values.name.trim(),
        bloodGroup: payload.bloodGroup
      });
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.response?.data?.message || 'Registration failed. Please review your details.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container app-container py-5">
      <SEO title="Create Account | Bloodlink" description="Register as a voluntary blood donor or patient on Bloodlink." noindex nofollow />
      <div className="premium-card mx-auto p-4 reg-wizard-card">
        <div className="text-center mb-4">
          <div className="d-flex justify-content-center mb-2"><BrandLogo height={56} /></div>
          <h1 className="h3 fw-bold mb-1">Create an Account</h1>
          <p className="text-muted small mb-0">Join Bloodlink — share life, give blood</p>
        </div>

        {registeredInfo ? (
          <div>
            <Alert type="success" message={`Welcome to Bloodlink, ${registeredInfo.name}! Your ${registeredInfo.role} account is ready.`} dismissible={false} />
            <div className="mb-4">
              <EmailPreviewCard title="Confirmation email preview" html={emailHtml} />
            </div>
            <button
              type="button"
              className="btn btn-blood-primary w-100"
              onClick={() => navigate(registeredInfo.role === 'donor' ? '/donor/dashboard' : '/patient/dashboard', { replace: true })}
            >
              Continue to Dashboard
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            {step === 1 && (
              <div className="mb-3">
                <span className="form-label small fw-semibold text-dark d-block mb-2">I am registering as</span>
                <div className="row g-2">
                  {[['donor', 'Blood Donor', 'bi-heart-fill'], ['patient', 'Patient', 'bi-hospital-fill']].map(([r, label, icon]) => (
                    <div className="col-6" key={r}>
                      <button type="button" className={`reg-role-card w-100 ${values.role === r ? 'active' : ''}`} onClick={() => setField('role', r)}>
                        <i className={`bi ${icon} text-danger me-2`} aria-hidden="true" />
                        <span className="fw-semibold small text-dark">{label}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <RegisterStepper currentStep={step} />
            {alertInfo && <Alert type={alertInfo.type} message={alertInfo.message} onClose={() => setAlertInfo(null)} />}
            <div className="visually-hidden" aria-live="polite">
              {Object.values(errors)[0] || ''}
            </div>

            <div ref={stepBoxRef}>
              <RegisterStepFields step={step} values={values} errors={errors} handleChange={handleChange} setField={setField} goToStep={setStep} />
            </div>

            <div className="d-flex justify-content-between gap-2 mt-4">
              {step > 1 ? (
                <button type="button" className="btn btn-outline-secondary" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={submitting}>
                  Back
                </button>
              ) : <span />}

              {step < 4 ? (
                <button type="button" className="btn btn-blood-primary px-4" onClick={handleNext}>
                  Next
                </button>
              ) : (
                <button type="submit" className="btn btn-blood-primary px-4 d-inline-flex align-items-center gap-2" disabled={submitting}>
                  {submitting && <Loader variant="button" />}
                  <span>{submitting ? 'Creating Account...' : 'Complete Registration'}</span>
                </button>
              )}
            </div>

            <div className="text-center mt-4 pt-3 border-top">
              <span className="small text-muted">Already registered? </span>
              <Link to="/login" className="small text-danger fw-bold text-decoration-none">Sign In</Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
