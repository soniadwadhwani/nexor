import { inr } from './finance';

// Each `check` returns true when the value is fine, or the error message when it is not.
// The Java backend repeats the same rules in Requests.java (never trust the browser alone).
const NAME = /^[A-Za-z][A-Za-z '’-]{1,59}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE = /^(\+91)?[6-9]\d{9}$/;
const PAN = /^[A-Z]{5}\d{4}[A-Z]$/;

export const check = {
  name: (v) => NAME.test(v) || 'Enter 2 to 60 letters; spaces, apostrophes and hyphens are fine.',
  email: (v) => EMAIL.test(v) || 'Enter an email address in the form name@example.com.',
  mobile: (v) => MOBILE.test(v.replace(/\s/g, '')) || 'Enter a 10-digit Indian mobile number, for example 98765 43210.',
  pan: (v) => PAN.test(v.toUpperCase()) || 'Enter PAN as 5 letters, 4 digits, 1 letter, for example ABCDE1234F.',
  pin: (v) => /^[1-9]\d{5}$/.test(v) || 'Enter a 6-digit PIN code.',
  city: (v) => /^[A-Za-z][A-Za-z .'-]{1,49}$/.test(v) || 'Enter a valid city name.',
  message: (v) => (v.trim().length >= 10 && v.length <= 500) || 'Tell us a little more (10 to 500 characters).',
  adult: (d) => {
    const cutoff = new Date();
    cutoff.setFullYear(cutoff.getFullYear() - 18);
    return d <= cutoff || 'You must be 18 or older to open an account.';
  },
  // Factory: amount(10000, 5e7) builds a checker for an INR range.
  amount: (min, max) => (v) => (v >= min && v <= max) || `Enter an amount between ${inr(min)} and ${inr(max)}.`,
};

const isEmpty = (v) => v === null || v === undefined || v === '' || v === false;
const DEFAULT_REQUIRED = { select: 'Choose an option.', checkbox: 'Tick this box to continue.' };

/** Returns an error message for one field, or '' when the value is valid. */
export function validateField(field, value) {
  if (isEmpty(value)) return field.required ? field.requiredMsg || DEFAULT_REQUIRED[field.type] || 'Please fill in this field.' : '';
  const result = field.check ? field.check(value) : true;
  return result === true ? '' : result;
}
