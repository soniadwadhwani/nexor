import { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { Checkbox } from 'primereact/checkbox';
import { Password } from 'primereact/password';
import { Steps } from 'primereact/steps';
import { post } from '../api';
import { inr } from '../utils/finance';
import { validateField } from '../utils/validators';

// One dialog draws every form (contact, login, loan, investment, account) from its config in data/forms.js.

const blank = (f) => (f.type === 'checkbox' ? false : ['number', 'date', 'select'].includes(f.type) ? null : '');
const pad = (n) => String(n).padStart(2, '0');

/** Turns the form values into the JSON body the backend expects. */
function toPayload(fields, values) {
  return Object.fromEntries(fields.map((f) => {
    let v = values[f.name];
    if (typeof v === 'string' && f.type !== 'password') v = v.trim();
    if (f.type === 'tel') v = v.replace(/\s/g, '');
    if (f.name === 'pan') v = v.toUpperCase();
    if (f.type === 'date' && v) v = `${v.getFullYear()}-${pad(v.getMonth() + 1)}-${pad(v.getDate())}`; // local date, no timezone shift
    return [f.name, v];
  }));
}

/** Readable value for the review step. */
function show(f, v) {
  if (v === null || v === '' || v === false) return '—';
  if (f.type === 'checkbox') return 'Yes';
  if (f.type === 'number') return inr(v);
  if (f.type === 'date') return v.toLocaleDateString('en-IN');
  if (f.type === 'select') return f.options.find((o) => o.value === v)?.label ?? v;
  return f.mask ? f.mask(v) : v;
}

/** Draws one field using the matching PrimeReact component. */
function Field({ field: f, value, error, onChange, onBlur, locked }) {
  const shared = { className: error ? 'p-invalid' : '', onBlur, 'aria-invalid': !!error, 'aria-describedby': error ? `${f.name}-err` : undefined };
  let input;
  switch (f.type) {
    case 'select':
      input = <Dropdown disabled={locked} inputId={f.name} value={value} options={f.options} placeholder="Select" onChange={(e) => onChange(e.value)} {...shared} />;
      break;
    case 'number':
      input = <InputNumber inputId={f.name} value={value} onValueChange={(e) => onChange(e.value)} mode="currency" currency="INR" locale="en-IN" maxFractionDigits={0} {...shared} />;
      break;
    case 'date':
      input = <Calendar inputId={f.name} value={value} onChange={(e) => onChange(e.value)} maxDate={new Date()} dateFormat="dd/mm/yy" placeholder="dd/mm/yyyy" yearNavigator yearRange={`1930:${new Date().getFullYear()}`} {...shared} />;
      break;
    case 'password':
      input = <Password inputId={f.name} value={value} onChange={(e) => onChange(e.target.value)} toggleMask feedback={false} {...shared} />;
      break;
    case 'textarea':
      input = <InputTextarea maxLength={f.maxLength} id={f.name} rows={3} autoResize value={value} onChange={(e) => onChange(e.target.value)} {...shared} />;
      break;
    case 'checkbox':
      return (
        <>
          {f.hint && <small className="muted">{f.hint}</small>}
          <div className="check-row">
            <Checkbox inputId={f.name} checked={value} onChange={(e) => onChange(e.checked)} {...shared} />
            <label htmlFor={f.name}>{f.label}</label>
          </div>
          {error && <small id={`${f.name}-err`} className="field-error"><i className="pi pi-exclamation-circle" /> {error}</small>}
        </>
      );
    default:
      input = <InputText maxLength={f.maxLength} id={f.name} type={f.type} value={value} onChange={(e) => onChange(e.target.value)} {...shared} />;
  }
  return (
    <>
      <label htmlFor={f.name} className="field-label">{f.label}</label>
      {input}
      {f.maxLength && <small className="muted">{value.length}/{f.maxLength}</small>}
      {error && <small id={`${f.name}-err`} className="field-error"><i className="pi pi-exclamation-circle" /> {error}</small>}
    </>
  );
}

export default function FormDialog({ form, initial, onHide, onDone, onSignup, standalone = false }) {
  const allFields = form.steps.flatMap((s) => s.fields);
  const [values, setValues] = useState(() => Object.fromEntries(allFields.map((f) => [f.name, initial[f.name] ?? blank(f)])));
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(0);
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState('');
  const [receipt, setReceipt] = useState(null); // set after a successful submit

  const current = form.steps[step];
  const isLast = step === form.steps.length - 1;
  const focusField = (name) => requestAnimationFrame(() => document.getElementById(name)?.focus());

  // When a field that already shows an error is edited, re-check it straight away so the error clears as soon as it is fixed.
  const setValue = (f, v) => {
    setValues((prev) => ({ ...prev, [f.name]: v }));
    setErrors((prev) => (prev[f.name] ? { ...prev, [f.name]: validateField(f, v) } : prev));
  };
  const validateOnBlur = (f) => setErrors((prev) => ({ ...prev, [f.name]: validateField(f, values[f.name]) }));

  /** Validates the fields on the current step; returns true when all are valid. */
  function stepIsValid() {
    const found = {};
    current.fields.forEach((f) => { const m = validateField(f, values[f.name]); if (m) found[f.name] = m; });
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) focusField(first);
    return !first;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!stepIsValid()) return;
    if (!isLast) { setStep(step + 1); return; }
    setSending(true);
    setServerError('');
    try {
      const payload = toPayload(allFields, values);
      if (initial.provider) Object.assign(payload, { provider: initial.provider, product: initial.product });
      const data = await post(form.endpoint, payload);
      if (form.autoClose) onDone(data); else setReceipt(data);
    } catch (err) {
      setServerError(err.message);
      setErrors(err.fields || {});
      const first = Object.keys(err.fields || {})[0];
      const stepWithError = form.steps.findIndex((s) => s.fields.some((f) => f.name === first));
      if (stepWithError >= 0) setStep(stepWithError);
    } finally {
      setSending(false);
    }
  }

  const errorList = Object.entries(errors).filter(([, m]) => m);
  const labelOf = (name) => allFields.find((f) => f.name === name)?.label.replace(' (optional)', '') ?? name;

  const content = (<>
      {receipt ? (
        // Success screen: shows the reference ID created by the backend.
        <div className="receipt" role="status">
          <span className="receipt__icon"><i className="pi pi-check" /></span>
          <h3>{form.successTitle}</h3>
          <p>{receipt.message}</p>
          <p className="receipt__ref">Reference ID <strong>{receipt.referenceId}</strong></p>
          {receipt.detail && <p className="receipt__detail">{receipt.detail}</p>}
          <p className="muted">Demo only. An enquiry or application does not create a loan, account or investment.</p>
          <Button label="Done" onClick={onHide} className="w-100" />
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <p className="muted mb-3">{form.intro}</p>
          {initial.provider && <p><strong>{initial.provider}</strong> · {initial.product}</p>}
          {form.steps.length > 1 && <Steps model={form.steps.map((s) => ({ label: s.title }))} activeIndex={step} readOnly className="mb-3" />}

          {/* Summary of every problem, announced to screen readers (role="alert"). */}
          {(errorList.length > 0 || serverError) && (
            <div className="error-summary" role="alert">
              <strong><i className="pi pi-exclamation-triangle" /> {serverError || 'Please fix the following:'}</strong>
              {errorList.length > 0 && (
                <ul>{errorList.map(([name, msg]) => <li key={name}><a href={`#${name}`} onClick={(e) => { e.preventDefault(); focusField(name); }}>{labelOf(name)}: {msg}</a></li>)}</ul>
              )}
            </div>
          )}

          {current.review && (
            <dl className="review">
              {allFields.slice(0, allFields.length - current.fields.length).map((f) => (
                <div key={f.name}><dt>{f.label.replace(' (optional)', '')}</dt><dd>{show(f, values[f.name])}</dd></div>
              ))}
            </dl>
          )}

          <div className="row g-3">
            {current.fields.map((f) => (
              <div key={f.name} className={f.half ? 'col-12 col-md-6' : 'col-12'}>
                <Field locked={Boolean(initial.provider && ['loanType', 'accountType'].includes(f.name))} field={f} value={values[f.name]} error={errors[f.name]} onChange={(v) => setValue(f, v)} onBlur={() => validateOnBlur(f)} />
              </div>
            ))}
          </div>

          <div className="dialog-actions">
            {step > 0 && <Button type="button" label="Back" outlined onClick={() => { setErrors({}); setStep(step - 1); }} />}
            {/* Disabled while sending, so the form cannot be submitted twice. */}
            {form.endpoint === '/auth/login' && <Button type="button" label="Sign up" outlined onClick={() => onSignup(values.id.trim())} />}
            <Button type="submit" label={isLast ? form.submitLabel : 'Next'} icon={isLast ? undefined : 'pi pi-arrow-right'} iconPos="right" loading={sending} />
          </div>
        </form>
      )}

    </>);
  if (standalone) return <main className="signup-page"><button className="btn-text" onClick={onHide}>Back to NEXOR</button><h1>{form.title}</h1>{content}</main>;
  return (
    <Dialog header={form.title} visible onHide={onHide} modal draggable={false} resizable={false} className="nexor-dialog" style={{ width: '560px' }} breakpoints={{ '767px': '100vw' }}>
      {content}
    </Dialog>
  );
}
