import { FOOTER } from '../data/content';

// Closing call-to-action band plus the site footer.
export default function Footer({ onOpen }) {
  return (
    <>
      <section className="section section--dark cta">
        <div className="container">
          <p className="eyebrow eyebrow--light">Still have questions?</p>
          <h2>Ready for your next move?</h2>
          <p className="sub">We’ll help you find the right path.</p>
          <button className="btn-white" onClick={() => onOpen('contact')}>Contact NEXOR <i className="pi pi-arrow-right" /></button>
        </div>
      </section>

      <footer className="footer">
        <div className="container">
          <div className="row g-4">
            <div className="col-12 col-lg-5">
              <a href="#top" className="brand"><img src="/logo-white.svg" alt="" height="44" /><span>NEXOR</span></a>
              <p className="footer__blurb">Clearer financial choices, explained in language you can use.</p>
            </div>
            {FOOTER.map((g) => (
              <nav className="col-6 col-lg-2" key={g.title} aria-label={g.title}>
                <h3>{g.title}</h3>
                <ul>
                  {g.links.map((l) => (
                    <li key={l.label}>
                      {l.to && <a href={l.to}>{l.label}</a>}
                      {l.open && <button onClick={() => onOpen(l.open)}>{l.label}</button>}
                      {!l.to && !l.open && <span>{l.label}</span>}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <div className="footer__legal">
            <p>© 2026 NEXOR. Demonstration experience.</p>
            <p>Product information is illustrative and does not constitute financial advice, an offer, or a guarantee of approval or returns. Investments are subject to market risk.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
