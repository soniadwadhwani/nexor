// All static text and demo data lives here, so the components stay short.
// Product rates and names are ILLUSTRATIVE (a demo needs no database). Always confirm on the provider's site.

export const HORIZONS = ['1–3 years', '3–5 years', '5–10 years'];
export const HORIZON_YEARS = { '1–3 years': 2, '3–5 years': 4, '5–10 years': 7 }; // midpoints for the EMI preview

// Each priority is a key into a product's `scores` (0-100).
export const PRIORITIES = [
  { label: 'Lowest rate or balance requirement', value: 'cost' },
  { label: 'Fastest to start', value: 'speed' },
  { label: 'Most service channels', value: 'flex' },
];

// The three product families. `form` is the key of the form each card opens.
export const KINDS = {
  loan: { label: 'Loans', icon: 'pi-briefcase', form: 'loan', amountLabel: 'Target amount', action: 'Enquire about this loan' },
  account: { label: 'Accounts', icon: 'pi-wallet', form: 'account', amountLabel: 'Expected balance', action: 'Apply for this account' },
  investment: { label: 'Investments', icon: 'pi-chart-line', form: 'investment', amountLabel: 'Amount to invest', action: 'Enquire about this investment' },
};

// Illustrative comparison inputs for the student demo, in provider order.
export const PRODUCTS = [
  { id: 'personal', kind: 'loan', name: 'Personal loan', prefill: { loanType: 'Personal' }, values: [10.49, 10.75, 11.1] },
  { id: 'education', kind: 'loan', name: 'Education loan', prefill: { loanType: 'Education' }, values: [9.5, 9.35, 9.15] },
  { id: 'home', kind: 'loan', name: 'Home loan', prefill: { loanType: 'Home' }, values: [8.85, 8.75, 8.6] },
  { id: 'digital-savings', kind: 'account', name: 'Savings account', prefill: { accountType: 'Savings' }, values: [0, 2500, 1000] },
  { id: 'current', kind: 'account', name: 'Current account', prefill: { accountType: 'Current' }, values: [10000, 5000, 15000] },
  { id: 'balanced', kind: 'investment', name: 'Balanced advantage fund', prefill: {}, values: [0.85, 0.95, 0.75] },
  { id: 'index', kind: 'investment', name: 'Index fund', prefill: {}, values: [0.25, 0.22, 0.3] },
];

export const PROVIDERS = [
  { bank: 'Axis Bank', fund: 'Axis Mutual Fund', days: 2, channels: 2 },
  { bank: 'HDFC Bank', fund: 'HDFC Mutual Fund', days: 1, channels: 1 },
  { bank: 'State Bank of India', fund: 'SBI Mutual Fund', days: 3, channels: 3 },
];

export const STARTERS = ['I need a personal loan', 'I want to start investing', 'Help me choose an account'];
export const HERO_CHIPS = [
  ['Plan a loan', 'Help me plan a loan'],
  ['Grow savings', 'How can I grow my savings?'],
  ['Compare accounts', 'Help me compare bank accounts'],
];

export const STEPS = [
  { icon: 'pi-comment', title: 'Discover', text: 'Share a goal or question.' },
  { icon: 'pi-sparkles', title: 'Understand', text: 'See what matters.' },
  { icon: 'pi-chart-line', title: 'Compare', text: 'Weigh the trade-offs.' },
  { icon: 'pi-check', title: 'Decide', text: 'Take your next step.' },
];

export const TRUST = [
  { icon: 'pi-building-columns', title: 'Clear comparisons', text: 'We surface rates, fees, eligibility, access, and risk—not just a headline number.' },
  { icon: 'pi-sparkles', title: 'Explainable matches', text: 'See why a product appears and how your preferences shaped the result.' },
  { icon: 'pi-shield', title: 'No hidden urgency', text: 'No countdowns, pressure language, or promises of approval and returns.' },
  { icon: 'pi-lock', title: 'Your data, minimised', text: 'We only ask for information needed to improve the comparison experience.' },
];

export const FAQS = [
  ['What is NEXOR?', 'NEXOR is a financial discovery and comparison experience. It helps you understand your needs, explore indicative options, and prepare better questions before contacting a provider.'],
  ['Does NEXOR provide financial advice?', 'No. Information and personalised matches are educational and indicative, not regulated financial advice. Review official product documents and speak to a qualified adviser before deciding.'],
  ['How does NEXOR compare products?', 'We show all demo offers for your product and sort them by rate or balance requirement, estimated start time, or available service channels.'],
  ['Is my personal information secure?', 'Enquiries and applications are emailed to staff. Chat messages go to Groq for a reply, and recent chats are saved in this browser. Never share your OTP, PIN, CVV, full account number, or password in the assistant or enquiry forms.'],
  ['Does a recommendation guarantee approval or returns?', 'No. Credit approval is always decided by the lender, and investments carry market risk. Returns are never guaranteed.'],
];

// Footer links: `to` scrolls to a section, `open` opens a dialog, links with neither are plain text in this demo.
export const FOOTER = [
  { title: 'Explore', links: [{ label: 'Necessities', to: '#requirements' }, { label: 'Recommendations', to: '#matches' }, { label: 'Calculators', to: '#tools' }] },
  { title: 'NEXOR', links: [{ label: 'How it works', open: 'how' }, { label: 'About us', to: '#trust' }, { label: 'Security', to: '#trust' }, { label: 'Help centre', open: 'contact' }, { label: 'Service health', to: '/health' }] },
  { title: 'Legal', links: [{ label: 'Privacy' }, { label: 'Terms of use' }, { label: 'Disclosures' }, { label: 'Grievance contact', open: 'contact' }] },
];
