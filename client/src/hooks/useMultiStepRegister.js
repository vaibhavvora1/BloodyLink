import { useState } from 'react';
import { validators } from '../utils/validators';

export function calculateAgeFromDob(dobString) {
  if (!dobString) return null;
  const dob = new Date(dobString);
  if (Number.isNaN(dob.getTime()) || dob > new Date()) return null;
  const now = new Date();
  let years = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) years -= 1;
  return years;
}

function validateStep(step, values) {
  const errs = {};
  if (step === 1) {
    const nameErr = validators.required(values.name, 'Full name');
    if (nameErr) errs.name = nameErr;
    const emailErr = validators.email(values.email);
    if (emailErr) errs.email = emailErr;
    const phoneErr = validators.phone(values.phone);
    if (phoneErr) errs.phone = phoneErr;
    const pwErr = validators.passwordStrength(values.password);
    if (pwErr) errs.password = pwErr;
    else if (!/[^A-Za-z0-9]/.test(values.password)) {
      errs.password = 'Password must include at least one symbol.';
    }
    const cpwErr = validators.confirmPassword(values.confirmPassword, values.password);
    if (cpwErr) errs.confirmPassword = cpwErr;
  }

  if (step === 2) {
    const age = calculateAgeFromDob(values.dateOfBirth);
    if (age === null) errs.dateOfBirth = 'Please enter a valid date of birth.';
    else if (values.role === 'donor' && (age < 18 || age > 65)) {
      errs.dateOfBirth = 'Donors must be between 18 and 65 years old.';
    }
    if (!values.gender) errs.gender = 'Please select a gender.';
    const bgErr = validators.bloodGroup(values.bloodGroup);
    if (bgErr) errs.bloodGroup = bgErr;
    const cityErr = validators.required(values.city, 'City');
    if (cityErr) errs.city = cityErr;
    const stateErr = validators.required(values.state, 'State');
    if (stateErr) errs.state = stateErr;
  }

  if (step === 3) {
    if (values.role === 'donor') {
      const w = Number(values.weight);
      if (!values.weight || Number.isNaN(w) || w < 45 || w > 250) {
        errs.weight = 'Weight must be between 45 kg and 250 kg.';
      }
      if (values.lastDonationDate && new Date(values.lastDonationDate) > new Date()) {
        errs.lastDonationDate = 'Last donation date cannot be in the future.';
      }
    } else {
      const hospErr = validators.required(values.hospital, 'Hospital name');
      if (hospErr) errs.hospital = hospErr;
      const reqBgErr = validators.bloodGroup(values.requiredBloodGroup);
      if (reqBgErr) errs.requiredBloodGroup = reqBgErr;
    }
  }

  if (step === 4 && !values.termsAccepted) {
    errs.termsAccepted = 'You must accept the Terms and Conditions to continue.';
  }
  return errs;
}

export function buildRegisterPayload(values) {
  const age = calculateAgeFromDob(values.dateOfBirth) ?? 18;
  const location = [values.city.trim(), values.state.trim()].filter(Boolean).join(', ');
  const base = {
    name: values.name.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    password: values.password,
    gender: values.gender,
    city: location
  };

  if (values.role === 'donor') {
    return { ...base, bloodGroup: values.bloodGroup, age, isAvailable: Boolean(values.isAvailable) };
  }
  return {
    ...base,
    bloodGroup: values.requiredBloodGroup || values.bloodGroup,
    age,
    hospital: values.hospital.trim()
  };
}

export default function useMultiStepRegister(initialRole = 'donor') {
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [values, setValues] = useState({
    role: initialRole,
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    dateOfBirth: '',
    gender: '',
    bloodGroup: '',
    city: '',
    state: '',
    weight: '',
    lastDonationDate: '',
    isAvailable: true,
    hospital: '',
    requiredBloodGroup: '',
    urgency: 'Urgent',
    termsAccepted: false
  });

  const setField = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setField(name, type === 'checkbox' ? checked : value);
  };

  const validateCurrentStep = (targetStep = step) => {
    const nextErrors = validateStep(targetStep, values);
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  return {
    step,
    setStep,
    values,
    errors,
    setField,
    handleChange,
    validateCurrentStep
  };
}
