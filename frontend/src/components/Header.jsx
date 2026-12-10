import { useEffect, useRef, useState } from 'react';

const LINKS = [['Financial tools', '#tools'], ['Necessities', '#requirements'], ['Recommendations', '#matches']];

export default function Header({ user, onOpen, onLogout }) {
  const [expanded, setExpanded] = useState(false);
  const header = useRef(null);
  const toggle = useRef(null);

  useEffect(() => {
    if (!expanded) return;
    const dismiss = (event) => {
      if (!header.current.contains(event.target)) setExpanded(false);
    };
    const escape = (event) => {
      if (event.key === 'Escape') {
        setExpanded(false);
        toggle.current.focus();
      }
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [expanded]);

  function openHow() {
    if (expanded && toggle.current.offsetWidth) toggle.current.focus();
    onOpen('how');
  }

  return (
    <header ref={header} className="site-header" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
    }}>
      <a href="#top" className="brand" onClick={() => setExpanded(false)}>
        <img src="/logo-white.svg" alt="NEXOR" height="44" /><span aria-hidden="true">NEXOR</span>
      </a>
      <div className="header-actions">
        {user
          ? <button className="btn-text" onClick={onLogout}>Log out ({user.split(' ')[0]})</button>
          : <button className="btn-text" onClick={() => onOpen('login')}>Log in</button>}
        <button className="btn-white" onClick={() => onOpen('contact')}>Contact us</button>
        <button ref={toggle} className="menu-toggle" aria-label="Section menu" aria-expanded={expanded} aria-controls="section-links"
          onClick={() => setExpanded(!expanded)}><i className={expanded ? 'pi pi-times' : 'pi pi-bars'} /></button>
      </div>
      <nav id="section-links" className={'section-links' + (expanded ? ' is-open' : '')} aria-label="Sections" onClick={() => setExpanded(false)}>
        {LINKS.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
        <button type="button" onClick={openHow}>How it works</button>
        <a href="#faq">FAQ</a>
      </nav>
    </header>
  );
}
