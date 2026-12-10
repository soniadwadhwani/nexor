import { Dialog } from 'primereact/dialog';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { FAQS, STEPS, TRUST } from '../data/content';

export function HowItWorks({ onHide }) {
  return (
    <Dialog visible modal draggable={false} header="How it works" onHide={onHide} className="how-dialog">
      <div className="text-center">
        <h2>Ask. Compare. Decide.</h2>
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <span className="icon-circle icon-circle--dark"><i className={`pi ${s.icon}`} /></span>
              <small>{String(i + 1).padStart(2, '0')}</small>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </Dialog>
  );
}

export function Trust() {
  return (
    <section className="section" id="trust">
      <div className="container">
        <p className="eyebrow">Trust and transparency</p>
        <h2>Clarity without the catch.</h2>
        <p className="sub">Transparent reasoning. Visible limits. No pressure.</p>
        <div className="row g-4 mt-3">
          {TRUST.map((t) => (
            <div className="col-12 col-md-6" key={t.title}>
              <div className="trust-item">
                <span className="icon-tile icon-tile--small"><i className={`pi ${t.icon}`} /></span>
                <div><h3>{t.title}</h3><p>{t.text}</p></div>
              </div>
            </div>
          ))}
        </div>

        <aside className="security-card">
          <span className="logo-tile"><img src="/logo-color.svg" alt="NEXOR" /></span>
          <h3>Built for clearer decisions.</h3>
          <p>Never share your OTP, PIN, CVV, passwords, or full banking credentials.</p>
          <strong><i className="pi pi-shield" /> Security guidance, always visible</strong>
        </aside>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section className="section section--tight" id="faq">
      <div className="container container--narrow text-center">
        <p className="eyebrow">Frequently asked questions</p>
        <h2>A few good questions.</h2>
        <Accordion className="faq text-start" expandIcon="pi pi-chevron-right" collapseIcon="pi pi-chevron-down">
          {FAQS.map(([q, a]) => <AccordionTab key={q} header={q}><p>{a}</p></AccordionTab>)}
        </Accordion>
      </div>
    </section>
  );
}
