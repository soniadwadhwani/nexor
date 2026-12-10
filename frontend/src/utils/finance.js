// Pure maths helpers used by the calculators and the match cards.

/** 1500000 -> "₹15,00,000" (Indian digit grouping). */
export const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

/** Monthly payment (EMI) for a loan. */
export function emi(principal, annualRate, years) {
  const r = annualRate / 1200; // monthly rate
  const n = years * 12; // number of months
  return (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1);
}

/** Value after investing `monthly` every month (monthly compounding, paid at month start). */
export function sipValue(monthly, annualRate, years) {
  const r = annualRate / 1200;
  const n = years * 12;
  return monthly * (((1 + r) ** n - 1) / r) * (1 + r);
}

/** Monthly saving needed to reach `goal` (the reverse of sipValue). */
export function savingNeeded(goal, annualRate, years) {
  const r = annualRate / 1200;
  const n = years * 12;
  return (goal * r) / (((1 + r) ** n - 1) * (1 + r));
}

/** Loan size a given EMI can support (the reverse of emi). */
export function loanFor(monthlyEmi, annualRate, years) {
  const r = annualRate / 1200;
  const n = years * 12;
  return (monthlyEmi * ((1 + r) ** n - 1)) / (r * (1 + r) ** n);
}
