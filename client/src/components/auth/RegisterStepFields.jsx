import React from 'react';
import { Link } from 'react-router-dom';
import FormInput from '../forms/FormInput';
import PasswordInput from '../forms/PasswordInput';
import BloodGroupSelect from '../forms/BloodGroupSelect';
import UrgencySelector from '../forms/UrgencySelector';

function ReviewBlock({ title, onEdit, rows }) {
  return (
    <div className="reg-review-box mb-3">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h3 className="h6 fw-bold mb-0">{title}</h3>
        <button type="button" className="btn btn-link btn-sm text-danger p-0 text-decoration-none fw-semibold" onClick={onEdit}>
          Edit
        </button>
      </div>
      <dl className="row g-1 small mb-0">
        {rows.map(([label, val]) => (
          <React.Fragment key={label}>
            <dt className="col-5 text-muted fw-normal">{label}</dt>
            <dd className="col-7 mb-1 fw-semibold text-dark">{val || '—'}</dd>
          </React.Fragment>
        ))}
      </dl>
    </div>
  );
}

export default function RegisterStepFields({ step, values, errors, handleChange, setField, goToStep }) {
  if (step === 1) {
    return (
      <>
        <FormInput label="Full Name" name="name" placeholder="Full name" value={values.name} onChange={handleChange} error={errors.name} icon="bi-person-fill" required />
        <FormInput label="Email Address" name="email" type="email" placeholder="name@example.com" value={values.email} onChange={handleChange} error={errors.email} icon="bi-envelope-fill" required />
        <FormInput label="Phone Number" name="phone" type="tel" placeholder="10-digit Indian mobile number" value={values.phone} onChange={handleChange} error={errors.phone} icon="bi-telephone-fill" required />
        <PasswordInput label="Password" id="reg-password" name="password" placeholder="Min 8 chars, upper, lower, number, symbol" value={values.password} onChange={handleChange} error={errors.password} required />
        <PasswordInput label="Confirm Password" id="reg-confirm-password" name="confirmPassword" placeholder="Re-enter password" value={values.confirmPassword} onChange={handleChange} error={errors.confirmPassword} required />
      </>
    );
  }

  if (step === 2) {
    return (
      <>
        <div className="row g-2">
          <div className="col-12 col-sm-6">
            <FormInput label="Date of Birth" name="dateOfBirth" type="date" max={new Date().toISOString().slice(0, 10)} value={values.dateOfBirth} onChange={handleChange} error={errors.dateOfBirth} required />
          </div>
          <div className="col-12 col-sm-6 mb-3 text-start">
            <label htmlFor="reg-gender" className="form-label small fw-semibold text-dark mb-1">
              Gender <span className="text-danger">*</span>
            </label>
            <select id="reg-gender" name="gender" className={`form-select ${errors.gender ? 'is-invalid' : ''}`} value={values.gender} onChange={handleChange} aria-invalid={!!errors.gender} required>
              <option value="">Select gender</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
            {errors.gender && <div className="invalid-feedback d-block small mt-1">{errors.gender}</div>}
          </div>
        </div>
        <BloodGroupSelect label="Blood Group" id="reg-bloodGroup" name="bloodGroup" value={values.bloodGroup} onChange={handleChange} error={errors.bloodGroup} required />
        <div className="row g-2">
          <div className="col-12 col-sm-6">
            <FormInput label="City" name="city" placeholder="City" value={values.city} onChange={handleChange} error={errors.city} required />
          </div>
          <div className="col-12 col-sm-6">
            <FormInput label="State" name="state" placeholder="State" value={values.state} onChange={handleChange} error={errors.state} required />
          </div>
        </div>
      </>
    );
  }

  if (step === 3) {
    if (values.role === 'donor') {
      return (
        <>
          <FormInput label="Weight (kg)" name="weight" type="number" min="45" max="250" placeholder="Minimum 45 kg" value={values.weight} onChange={handleChange} error={errors.weight} required />
          <FormInput label="Last Donation Date (optional)" name="lastDonationDate" type="date" max={new Date().toISOString().slice(0, 10)} value={values.lastDonationDate} onChange={handleChange} error={errors.lastDonationDate} />
          <div className="form-check form-switch mb-3 text-start">
            <input id="reg-available" name="isAvailable" type="checkbox" className="form-check-input" checked={values.isAvailable} onChange={handleChange} />
            <label className="form-check-label small fw-semibold" htmlFor="reg-available">
              Mark me as available to donate
            </label>
          </div>
        </>
      );
    }
    return (
      <>
        <FormInput label="Hospital Name" name="hospital" placeholder="Hospital or medical center" value={values.hospital} onChange={handleChange} error={errors.hospital} required />
        <BloodGroupSelect label="Required Blood Group" id="reg-req-bg" name="requiredBloodGroup" value={values.requiredBloodGroup} onChange={handleChange} error={errors.requiredBloodGroup} required />
        <UrgencySelector value={values.urgency} onChange={(lvl) => setField('urgency', lvl)} />
      </>
    );
  }

  return (
    <>
      <ReviewBlock title="Account Details" onEdit={() => goToStep(1)} rows={[
        ['Role', values.role === 'donor' ? 'Blood Donor' : 'Patient'],
        ['Full Name', values.name],
        ['Email', values.email],
        ['Phone', values.phone]
      ]} />
      <ReviewBlock title="Personal Details" onEdit={() => goToStep(2)} rows={[
        ['Date of Birth', values.dateOfBirth],
        ['Gender', values.gender],
        ['Blood Group', values.bloodGroup],
        ['Location', `${values.city}, ${values.state}`]
      ]} />
      <ReviewBlock
        title={values.role === 'donor' ? 'Donor Details' : 'Patient Request Details'}
        onEdit={() => goToStep(3)}
        rows={values.role === 'donor'
          ? [['Weight', `${values.weight} kg`], ['Last Donation', values.lastDonationDate || 'Not specified'], ['Available', values.isAvailable ? 'Yes' : 'No']]
          : [['Hospital', values.hospital], ['Required Blood', values.requiredBloodGroup], ['Urgency', values.urgency]]}
      />
      <div className="form-check mb-3 text-start">
        <input id="reg-terms" name="termsAccepted" type="checkbox" className={`form-check-input ${errors.termsAccepted ? 'is-invalid' : ''}`} checked={values.termsAccepted} onChange={handleChange} aria-invalid={!!errors.termsAccepted} required />
        <label className="form-check-label small" htmlFor="reg-terms">
          I agree to the <Link to="/terms-and-conditions" className="text-danger">Terms and Conditions</Link> and <Link to="/privacy-policy" className="text-danger">Privacy Policy</Link>.
        </label>
        {errors.termsAccepted && <div className="invalid-feedback d-block small mt-1">{errors.termsAccepted}</div>}
      </div>
    </>
  );
}
