export const VALID_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const validators = {
  required(value, fieldName = 'This field') {
    if (value === undefined || value === null || String(value).trim() === '') {
      return `${fieldName} is required.`;
    }
    return null;
  },

  email(value) {
    if (!value || String(value).trim() === '') {
      return 'Email address is required.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(String(value).trim())) {
      return 'Please enter a valid email address.';
    }
    return null;
  },

  phone(value) {
    if (!value || String(value).trim() === '') {
      return 'Phone number is required.';
    }
    // Normalise India 10-digit numbers: remove +91, leading 0, spaces, dashes
    const cleaned = String(value).replace(/^(\+91|0)/, '').replace(/[\s-]/g, '');
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(cleaned)) {
      return 'Please enter a valid 10-digit Indian phone number.';
    }
    return null;
  },

  passwordStrength(value) {
    if (!value || String(value).length < 8) {
      return 'Password must be at least 8 characters long.';
    }
    const val = String(value);
    if (!/[A-Z]/.test(val)) {
      return 'Password must include at least one uppercase letter.';
    }
    if (!/[a-z]/.test(val)) {
      return 'Password must include at least one lowercase letter.';
    }
    if (!/\d/.test(val)) {
      return 'Password must include at least one number.';
    }
    return null;
  },

  confirmPassword(value, password) {
    if (!value) {
      return 'Please confirm your password.';
    }
    if (value !== password) {
      return 'Passwords do not match.';
    }
    return null;
  },

  age(value, minAge = 18) {
    if (value === undefined || value === null || value === '') {
      return 'Age is required.';
    }
    const num = Number(value);
    if (!Number.isInteger(num) || num < minAge || num > 100) {
      return `Must be at least ${minAge} years old.`;
    }
    return null;
  },

  bloodGroup(value) {
    if (!value || !VALID_BLOOD_GROUPS.includes(value)) {
      return 'Please select a valid blood group.';
    }
    return null;
  }
};

export default validators;
