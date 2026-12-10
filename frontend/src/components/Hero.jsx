import { useState } from 'react';
import { HERO_CHIPS } from '../data/content';

// The first screen: headline plus a question box that hands the text to the chat section.
export default function Hero({ onAsk }) {
  const [text, setText] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAsk(text);
    setText('');
  };

  return (
    <section className="hero" id="top">
      <div className="container hero__inner">
        <span className="badge-glass"><i className="pi pi-sparkles" /> Your financial co-pilot</span>
        <h1>Money decisions.<br /><span className="grad">Made clearer.</span></h1>
        <p className="hero__sub">Ask anything. Compare options. Move with confidence.</p>

        <form className="ask" onSubmit={submit}>
          <i className="pi pi-sparkles" aria-hidden="true" />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="What would you like to figure out?" aria-label="What would you like to figure out?" maxLength={300} />
          <button className="ask__go" aria-label="Ask NEXOR"><i className="pi pi-arrow-right" /></button>
        </form>

        <div className="chips chips--dark">
          {HERO_CHIPS.map(([label, question]) => <button key={label} onClick={() => onAsk(question)}>{label}</button>)}
        </div>
      </div>
    </section>
  );
}
