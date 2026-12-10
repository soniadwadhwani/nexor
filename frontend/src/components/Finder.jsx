import { useState } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { Checkbox } from 'primereact/checkbox';
import { Button } from 'primereact/button';
import Tabs from './Tabs';
import { HORIZONS, HORIZON_YEARS, KINDS, PRIORITIES, PRODUCTS, PROVIDERS } from '../data/content';
import { emi, inr } from '../utils/finance';

const forKind = (kind) => PRODUCTS.filter((p) => p.kind === kind);
const DEFAULTS = { kind: 'loan', productId: 'personal', amount: 500000, horizon: HORIZONS[1], priority: 'cost' };

function offersFor(product, priority) {
  const offers = PROVIDERS.map((provider, index) => ({
    ...provider, name: product.kind === 'investment' ? provider.fund : provider.bank,
    value: product.values[index],
  }));
  if (priority === 'speed') return offers.sort((a, b) => a.days - b.days);
  if (priority === 'flex') return offers.sort((a, b) => b.channels - a.channels);
  return offers.sort((a, b) => a.value - b.value);
}

// Two sections: the dark "Tell us what matters" form and the white "Your best matches" results.
export default function Finder({ onOpen }) {
  const [draft, setDraft] = useState(DEFAULTS); // what the person is typing
  const [prefs, setPrefs] = useState(DEFAULTS); // what the results were last calculated from
  const [agree, setAgree] = useState(true);

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const switchKind = (kind) => set({ kind, productId: forKind(kind)[0].id });
  const product = PRODUCTS.find((item) => item.id === prefs.productId);
  const kind = KINDS[product.kind];
  const matches = offersFor(product, prefs.priority);

  return (
    <>
      <section className="section section--dark" id="requirements">
        <div className="container">
          <div className="finder-intro">
            <div>
              <p className="eyebrow eyebrow--light">Necessities</p>
              <h2>Tell us what matters.</h2>
              <p className="sub">A few details. A much sharper match.</p>
            </div>
            <div className="finder-art" aria-hidden="true">
              <span className="finder-art__card"><i className="pi pi-sliders-h" /></span>
              <span className="finder-art__coin">₹</span>
            </div>
          </div>
          <ul className="ticks">
            {['Takes about 2 minutes', 'No impact on your credit score', 'Adjust your preferences anytime'].map((t) => <li key={t}><i className="pi pi-check" aria-hidden="true" /> <span>{t}</span></li>)}
          </ul>

          <form className="finder" onSubmit={(e) => { e.preventDefault(); setPrefs(draft); document.getElementById('matches').scrollIntoView(); }}>
            <Tabs label="Product type" items={Object.entries(KINDS).map(([k, v]) => [k, v.label])} value={draft.kind} onChange={switchKind} />
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label htmlFor="f-product" className="field-label">What are you looking for?</label>
                <Dropdown inputId="f-product" value={draft.productId} options={forKind(draft.kind).map((p) => ({ label: p.name, value: p.id }))} onChange={(e) => set({ productId: e.value })} />
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="f-amount" className="field-label">{KINDS[draft.kind].amountLabel}</label>
                <InputNumber inputId="f-amount" value={draft.amount} onValueChange={(e) => set({ amount: e.value || 0 })} mode="currency" currency="INR" locale="en-IN" maxFractionDigits={0} min={10000} max={50000000} />
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="f-horizon" className="field-label">Preferred time horizon</label>
                <Dropdown inputId="f-horizon" value={draft.horizon} options={HORIZONS} onChange={(e) => set({ horizon: e.value })} />
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="f-priority" className="field-label">Primary priority</label>
                <Dropdown inputId="f-priority" value={draft.priority} options={PRIORITIES} onChange={(e) => set({ priority: e.value })} />
              </div>
            </div>
            <div className="check-row check-row--box">
              <Checkbox inputId="f-agree" checked={agree} onChange={(e) => setAgree(e.checked)} />
              <label htmlFor="f-agree">I understand these results are indicative and not a guarantee of approval or returns.</label>
            </div>
            <Button type="submit" label="Find matching products" icon="pi pi-arrow-right" iconPos="right" className="w-100" disabled={!agree || draft.amount < 10000} />
          </form>
        </div>
      </section>

      <section className="section" id="matches">
        <div className="container">
          <div className="text-center">
            <p className="eyebrow">Personalised recommendations</p>
            <h2>Your recommendations.</h2>
            <p className="sub">{product.name} · {matches.length} illustrative offers, sorted by {PRIORITIES.find((option) => option.value === prefs.priority).label.toLowerCase()}.</p>
          </div>

          <div className="row g-4 mt-3">
            {matches.map((p, i) => {
              const prefill = { ...product.prefill, provider: p.name, product: product.name,
                ...(product.kind === 'loan' && { amount: prefs.amount, tenure: prefs.horizon }),
                ...(product.kind === 'investment' && { amount: prefs.amount, horizon: prefs.horizon }) };
              return (
                <div className="col-12 col-md-6 col-lg-4" key={p.name}>
                  <article className={`card-glass match ${i === 0 ? 'match--best' : ''}`}>
                    <span className={i === 0 ? "badge-solid" : "label"}>{i === 0 ? "First for your priority" : "Compare offer"}</span>
                    <span className="icon-tile"><i className={`pi ${kind.icon}`} /></span>
                    <p className="label label--blue">{kind.label.replace(/s$/, '')}</p>
                    <h3>{p.name}</h3>
                    <p className="muted">{product.name}</p>
                    <div className="metric"><span>{product.kind === 'loan' ? 'Annual interest' : product.kind === 'account' ? 'Minimum balance' : 'Annual expense ratio'}</span><strong>{product.kind === 'account' ? inr(p.value) : p.value + '%'}</strong></div>
                    {product.kind === 'loan' && <p className="muted">Estimated payment for {inr(prefs.amount)} over {HORIZON_YEARS[prefs.horizon]} years: {inr(emi(prefs.amount, p.value, HORIZON_YEARS[prefs.horizon]))} a month</p>}
                    <div className="match__row"><span>Estimated start: {p.days} business {p.days === 1 ? 'day' : 'days'} · {p.channels} service {p.channels === 1 ? 'channel' : 'channels'}</span></div>
                    <button className="btn-outline" onClick={() => onOpen(kind.form, prefill)}>{kind.action} <i className="pi pi-arrow-right" /></button>
                  </article>
                </div>
              );
            })}
          </div>
          <p className="fine-print">Rates and product details shown are illustrative. Always confirm current terms, eligibility, fees, and risks on the provider’s official website.</p>
        </div>
      </section>
    </>
  );
}
