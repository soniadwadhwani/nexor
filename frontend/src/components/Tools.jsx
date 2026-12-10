import { useState } from 'react';
import { Slider } from 'primereact/slider';
import Tabs from './Tabs';
import { emi, inr, loanFor, savingNeeded, sipValue } from '../utils/finance';

// Each calculator is data: its sliders, a result label and a formula. One component draws all four.
const LOAN_RATE = 12.96; // illustrative rates, shown to the user as such
const YEARS = (max) => ({ key: 'years', label: 'Tenure', min: 1, max, step: 1, fmt: (v) => `${v} ${v === 1 ? 'year' : 'years'}`, lo: '1 year', hi: `${max} years` });

const TOOLS = {
  loan: {
    label: 'Loan payment', result: 'Estimated monthly payment', chip: `${LOAN_RATE}% illustrative rate`, note: 'Fees excluded',
    sliders: [{ key: 'amount', label: 'Loan amount', min: 100000, max: 5000000, step: 50000, fmt: inr, lo: '₹1L', hi: '₹50L', start: 1500000 }, { ...YEARS(10), start: 5 }],
    calc: (v) => inr(emi(v.amount, LOAN_RATE, v.years)),
  },
  growth: {
    label: 'Investment growth', result: 'Illustrative value at the end', chip: '12% illustrative return', note: 'Not guaranteed; investments carry market risk',
    sliders: [{ key: 'monthly', label: 'Monthly investment', min: 1000, max: 100000, step: 1000, fmt: inr, lo: '₹1K', hi: '₹1L', start: 10000 }, { ...YEARS(30), start: 10 }],
    calc: (v) => inr(sipValue(v.monthly, 12, v.years)),
  },
  goal: {
    label: 'Savings goal', result: 'Monthly saving needed', chip: '7% illustrative return', note: 'Not guaranteed',
    sliders: [{ key: 'goal', label: 'Goal amount', min: 100000, max: 10000000, step: 100000, fmt: inr, lo: '₹1L', hi: '₹1Cr', start: 1000000 }, { ...YEARS(20), start: 5 }],
    calc: (v) => inr(savingNeeded(v.goal, 7, v.years)),
  },
  eligibility: {
    label: 'Eligibility', result: 'Indicative loan you may afford', chip: 'Assumes 40% of income goes to the EMI', note: 'The lender decides eligibility',
    sliders: [{ key: 'income', label: 'Monthly income', min: 15000, max: 500000, step: 5000, fmt: inr, lo: '₹15K', hi: '₹5L', start: 80000 }, { ...YEARS(10), start: 5 }],
    calc: (v) => inr(loanFor(v.income * 0.4, LOAN_RATE, v.years)),
  },
};

// Starting value of every slider, for every tool.
const START = Object.fromEntries(Object.entries(TOOLS).map(([id, t]) => [id, Object.fromEntries(t.sliders.map((s) => [s.key, s.start]))]));

export default function Tools() {
  const [tab, setTab] = useState('loan');
  const [values, setValues] = useState(START);
  const tool = TOOLS[tab];
  const v = values[tab];
  const update = (key, value) => setValues((all) => ({ ...all, [tab]: { ...all[tab], [key]: value } }));

  return (
    <section className="section" id="tools">
      <div className="container">
        <div className="tools-head">
          <div>
            <p className="eyebrow">Financial tools</p>
            <h2>Make the math simple.</h2>
          </div>
          <p className="muted">Live estimate · no credit check</p>
        </div>

        <div className="tool-card">
          <Tabs label="Calculator" items={Object.entries(TOOLS).map(([id, t]) => [id, t.label])} value={tab} onChange={setTab} />
          <div className="row g-4 tool-sliders">
            {tool.sliders.map((s) => (
              <div className="col-12 col-md-6" key={s.key}>
                <div className="slider-head"><label id={`s-${s.key}`}>{s.label}</label><strong>{s.fmt(v[s.key])}</strong></div>
                <Slider value={v[s.key]} min={s.min} max={s.max} step={s.step} onChange={(e) => update(s.key, e.value)} aria-labelledby={`s-${s.key}`} />
                <div className="slider-range"><span>{s.lo}</span><span>{s.hi}</span></div>
              </div>
            ))}
          </div>
          <p className="tool-note"><span className="chip">{tool.chip}</span> {tool.note}</p>

          <div className="tool-result">
            <div>
              <p>{tool.result}</p>
              <strong aria-live="polite">{tool.calc(v)}</strong>
            </div>
            <span className="icon-circle"><i className="pi pi-calculator" /></span>
            <a href="#requirements" className="btn-white btn-wide">Compare matching products <i className="pi pi-arrow-right" /></a>
          </div>
        </div>
      </div>
    </section>
  );
}
