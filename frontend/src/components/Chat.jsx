import { useEffect, useRef, useState } from 'react';
import { post } from '../api';
import { STARTERS } from '../data/content';

const GREETING = { role: 'assistant', content: 'Hi, I’m NEXOR. What financial goal can I help you with today?' };
const KEY = 'nexor.history'; // localStorage key; history stays in this browser only
const MAX_HISTORY = 8;

const loadHistory = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
};

// The AI chat. The Java backend asks Groq for the answer plus three follow-up questions.
export default function Chat({ ask }) {
  const [messages, setMessages] = useState([GREETING]);
  const [followUps, setFollowUps] = useState(STARTERS);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState(loadHistory);
  const [chatId, setChatId] = useState(() => Date.now());
  const listRef = useRef(null);

  // Keep the newest message in view.
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight }); }, [messages, loading]);

  // A question typed in the hero box arrives here as `ask`.
  useEffect(() => { if (ask) send(ask.text); }, [ask]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Saves (or updates) this conversation in localStorage. */
  function save(msgs, chips) {
    const entry = { id: chatId, title: msgs[1].content.slice(0, 40), messages: msgs, followUps: chips };
    const next = [entry, ...history.filter((h) => h.id !== chatId)].slice(0, MAX_HISTORY);
    setHistory(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  }

  async function send(text) {
    text = text.trim();
    if (!text || loading) return;
    const next = [...messages, { role: 'user', content: text }];
    setMessages(next);
    setFollowUps([]);
    setInput('');
    setError('');
    setLoading(true);
    try {
      // The greeting is UI only, so it is not sent to the model.
      const data = await post('/chat', { messages: next.slice(1).slice(-10) });
      const done = [...next, { role: 'assistant', content: data.reply }];
      setMessages(done);
      setFollowUps(data.followUps || []);
      save(done, data.followUps || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  // Re-open an old search exactly as it was.
  function restore(h) {
    setChatId(h.id);
    setMessages(h.messages);
    setFollowUps(h.followUps);
    setError('');
  }

  function newChat() {
    setChatId(Date.now());
    setMessages([GREETING]);
    setFollowUps(STARTERS);
    setError('');
  }

  function clearHistory() {
    localStorage.removeItem(KEY);
    setHistory([]);
  }

  return (
    <section className="section section--tight" id="chat">
      <div className="container">
        <div className="text-center">
          <p className="eyebrow">NEXOR AI</p>
          <h2>Talk it through.</h2>
          <p className="sub">One conversation. Clearer next steps.</p>
        </div>

        <div className="chat-card">
          <div className="chat-list" ref={listRef} aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`msg msg--${m.role}`}>
                {m.role === 'assistant' && <span className="avatar"><i className="pi pi-sparkles" /></span>}
                <p>{m.content}</p>
              </div>
            ))}
            {loading && <div className="msg msg--assistant"><span className="avatar"><i className="pi pi-sparkles" /></span><p className="typing" aria-label="NEXOR is thinking"><span /><span /><span /></p></div>}
            {error && <div className="msg msg--error" role="alert"><i className="pi pi-exclamation-circle" /> {error}</div>}
            {!loading && followUps.length > 0 && (
              <div className="chips chips--light">{followUps.map((q) => <button key={q} onClick={() => send(q)}>{q}</button>)}</div>
            )}
          </div>

          <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about loans, accounts, or investments..." aria-label="Your question" maxLength={300} />
            <button className="send" aria-label="Send" disabled={loading || !input.trim()}><i className="pi pi-send" /></button>
          </form>
          <p className="chat-note">NEXOR provides general information, not financial advice.</p>
        </div>

        {history.length > 0 && (
          <div className="history">
            <span><i className="pi pi-history" /> Recent searches</span>
            {history.map((h) => <button key={h.id} onClick={() => restore(h)} className={h.id === chatId ? 'is-active' : ''}>{h.title}</button>)}
            <button className="btn-text" onClick={newChat}>New chat</button>
            <button className="btn-text" onClick={clearHistory}>Clear</button>
          </div>
        )}
      </div>
    </section>
  );
}
