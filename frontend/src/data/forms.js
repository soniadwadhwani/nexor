import { check } from '../utils/validators';
import { HORIZONS } from './content';

// Every form in the app is described here as data. FormDialog.jsx reads this and draws it.
// Field keys: name, label, type (text|email|tel|password|number|select|textarea|checkbox|date),
// required, requiredMsg, check (validator), options (selects), half (two per row), mask (review step).

const opts = (...labels) => labels.map((l) => ({ label: l, value: l }));
const consent = (name, label, requiredMsg) => ({ name, type: 'checkbox', label, required: !!requiredMsg, requiredMsg });
const select = (name, label, options) => ({ name, label, type: 'select', options, required: true, half: true });

// Fields shared by several forms are defined once.
const fullName = { name: 'fullName', label: 'Full name', type: 'text', required: true, requiredMsg: 'Please enter your full name.', check: check.name };
const email = { name: 'email', label: 'Email', type: 'email', required: true, requiredMsg: 'Enter an email address in the form name@example.com.', check: check.email, half: true };
const mobile = { name: 'mobile', label: 'Mobile number', type: 'tel', required: true, requiredMsg: 'Enter a 10-digit Indian mobile number, for example 98765 43210.', check: check.mobile, half: true };
const amount = (label) => ({ name: 'amount', label, type: 'number', required: true, check: check.amount(10000, 50000000), half: true });
const horizon = select('horizon', 'Time horizon', opts(...HORIZONS));
const city = { name: 'city', label: 'City', type: 'text', required: true, check: check.city, half: true };
const contactTime = select('contactTime', 'Best time to call', opts('Morning', 'Afternoon', 'Evening'));
const incomeRange = select('incomeRange', 'Monthly income', opts('Below ₹25,000', '₹25,000 – ₹50,000', '₹50,000 – ₹1,00,000', 'Above ₹1,00,000'));
const contactConsent = consent('consent', 'I agree to be contacted about my enquiry.', 'Tick this box so we can respond to you.');

export const FORMS = {
  contact: {
    title: 'Contact us',
    intro: 'Send us a message and we will get back to you. All fields are required.',
    endpoint: '/contact',
    submitLabel: 'Send message',
    successTitle: 'Message sent',
    steps: [{ fields: [
      fullName, email, mobile,
      { ...select('topic', 'Topic', opts('Loans', 'Investments', 'Accounts', 'Other')), half: false, requiredMsg: 'Choose a topic so we can route your message.' },
      { name: 'message', label: 'Message', type: 'textarea', required: true, requiredMsg: 'Tell us a little more (at least 10 characters).', check: check.message },
      contactConsent,
    ] }],
  },

  signup: {
    title: 'Create your NEXOR account', intro: 'Create a login for this NEXOR demo.',
    endpoint: '/auth/signup', submitLabel: 'Create account', autoClose: true,
    steps: [{ fields: [fullName, email, { name: 'password', label: 'Password (at least 8 characters)', type: 'password', required: true, check: (v) => v.length >= 8 || 'Use at least 8 characters.' }] }],
  },

  login: {
    title: 'Log in',
    intro: 'Demo account: demo@nexor.in with password Nexor@123.',
    endpoint: '/auth/login',
    submitLabel: 'Log in',
    autoClose: true,
    steps: [{ fields: [
      { name: 'id', label: 'Customer ID or email', type: 'text', required: true, requiredMsg: 'Enter your customer ID or email.' },
      { name: 'password', label: 'Password', type: 'password', required: true, requiredMsg: 'Enter your password.' },
    ] }],
  },

  loan: {
    title: 'Loan enquiry',
    intro: 'Tell us what you need. You will get a reference ID and an indicative range, not an approval.',
    endpoint: '/enquiries/loan',
    submitLabel: 'Send loan enquiry',
    successTitle: 'Loan enquiry received',
    steps: [{ fields: [
      fullName, mobile,
      select('loanType', 'Loan type', opts('Personal', 'Education', 'Home', 'Business')),
      amount('Loan amount'),
      select('tenure', 'Tenure', opts(...HORIZONS)),
      incomeRange,
      select('employment', 'Employment type', opts('Salaried', 'Self-employed', 'Student', 'Other')),
      city, contactTime,
      { name: 'notes', label: 'Notes (optional)', type: 'textarea', maxLength: 300 },
      contactConsent,
    ] }],
  },

  investment: {
    title: 'Investment enquiry',
    intro: 'Share your goal and comfort with risk. An advisor reviews it before anything is suggested.',
    endpoint: '/enquiries/investment',
    submitLabel: 'Send investment enquiry',
    successTitle: 'Investment enquiry received',
    steps: [{ fields: [
      fullName, mobile,
      select('goal', 'Goal', opts('Wealth growth', 'Regular income', 'Tax saving', 'Emergency fund')),
      amount('Amount to invest'),
      { name: 'monthly', label: 'Monthly contribution (optional)', type: 'number', check: check.amount(500, 5000000), half: true },
      horizon,
      select('experience', 'Experience', opts('New to investing', 'Some experience', 'Experienced')),
      contactTime,
      // Risk questionnaire: values 1-3 are added up by the backend to give a risk category.
      { name: 'riskReaction', label: 'If your investment fell 15% in a month, you would…', type: 'select', required: true, options: [{ label: 'Sell to avoid more loss', value: '1' }, { label: 'Wait and watch', value: '2' }, { label: 'Invest more', value: '3' }] },
      { name: 'riskGoal', label: 'Your main aim for this money', type: 'select', required: true, options: [{ label: 'Protect what I have', value: '1' }, { label: 'Balanced growth', value: '2' }, { label: 'Maximum growth', value: '3' }] },
      contactConsent,
      consent('riskAck', 'I understand investments are subject to market risk.', 'Tick this box to confirm you understand the risk.'),
    ] }],
  },

  account: {
    title: 'Open an account',
    intro: 'Submitting sends an application for review. It does not open an account.',
    endpoint: '/applications/account',
    submitLabel: 'Submit application',
    successTitle: 'Application received',
    steps: [
      { title: 'Account', fields: [
        select('accountType', 'Account type', opts('Savings', 'Current')),
        select('purpose', 'Purpose', opts('Salary', 'Everyday savings', 'Business', 'Student')),
      ] },
      { title: 'You', fields: [
        fullName,
        { name: 'dob', label: 'Date of birth', type: 'date', required: true, check: check.adult, half: true },
        mobile, email,
      ] },
      { title: 'Address & ID', fields: [
        { name: 'address', label: 'Current address', type: 'textarea', maxLength: 200, required: true },
        city,
        { name: 'pin', label: 'PIN code', type: 'text', required: true, check: check.pin, half: true },
        { name: 'pan', label: 'PAN', type: 'text', required: true, check: check.pan, half: true, mask: (v) => v.toUpperCase().slice(0, 2) + '••••••' + v.slice(-2) },
      ] },
      { title: 'Finances', fields: [
        select('occupation', 'Occupation', opts('Salaried', 'Self-employed', 'Student', 'Other')),
        incomeRange,
        select('sourceOfFunds', 'Source of funds', opts('Salary', 'Business income', 'Savings', 'Family support')),
        { name: 'nominee', label: 'Nominee name (optional)', type: 'text', maxLength: 60, half: true },
      ] },
      { title: 'Review', review: true, fields: [
        consent('terms', 'I accept the terms of use.', 'Tick this box to continue.'),
        { ...consent('privacy', 'I agree to send these details for review.', 'Tick this box to continue.'), hint: 'We email your application details to NEXOR staff for review. Your PAN is masked in that email.' },
        consent('marketing', 'Send me product updates (optional).'),
      ] },
    ],
  },
};
