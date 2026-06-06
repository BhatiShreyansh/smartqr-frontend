/**
 * Validate Indian mobile number (10 digits, starts with 6-9)
 */
export const isValidPhone = (phone: string): boolean => {
  const cleaned = phone.replace(/\D/g, '');
  return /^[6-9]\d{9}$/.test(cleaned);
};

/**
 * Validate email address
 */
export const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

/**
 * Validate GST number (Indian format)
 */
export const isValidGST = (gst: string): boolean => {
  return /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(
    gst.toUpperCase(),
  );
};

/**
 * Validate PAN number (Indian format)
 */
export const isValidPAN = (pan: string): boolean => {
  return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan.toUpperCase());
};

/**
 * Validate pincode (6 digits)
 */
export const isValidPincode = (pincode: string): boolean => {
  return /^\d{6}$/.test(pincode);
};

/**
 * Password strength validator
 */
export const getPasswordStrength = (
  password: string,
): { score: number; label: string; color: string } => {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { score, label: 'Weak', color: '#FF4757' };
  if (score <= 3) return { score, label: 'Fair', color: '#F7971E' };
  if (score === 4) return { score, label: 'Good', color: '#43E97B' };
  return { score, label: 'Strong', color: '#00C853' };
};

/**
 * React Hook Form validation rules
 */
export const validationRules = {
  required: (fieldName: string) => ({
    required: `${fieldName} is required`,
  }),

  phone: {
    required: 'Phone number is required',
    validate: (value: string) =>
      isValidPhone(value) || 'Enter a valid 10-digit mobile number',
  },

  email: {
    validate: (value: string) =>
      !value || isValidEmail(value) || 'Enter a valid email address',
  },

  password: {
    required: 'Password is required',
    minLength: { value: 6, message: 'Password must be at least 6 characters' },
  },

  confirmPassword: (getValues: () => Record<string, string>) => ({
    required: 'Please confirm your password',
    validate: (value: string) =>
      value === getValues().password || 'Passwords do not match',
  }),

  positiveNumber: {
    validate: (value: string) =>
      Number(value) > 0 || 'Must be a positive number',
  },

  nonNegativeNumber: {
    validate: (value: string) =>
      Number(value) >= 0 || 'Must be 0 or greater',
  },
};
