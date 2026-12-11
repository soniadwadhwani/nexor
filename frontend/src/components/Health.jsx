import { useEffect, useState } from 'react';
import { BASE } from '../api';

export default function Health() {
  const [attempt, setAttempt] = useState(0);
  const [report, setReport] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    let active = true;
    async function check() {
      let diagnostic = 'Network request failed. Check connectivity and the frontend API URL.';
      try {
        const response = await fetch(BASE + '/health', { signal: controller.signal, cache: 'no-store' });
        const type = response.headers.get('content-type')?.split(';')[0];
        diagnostic = 'GET /api/health returned HTTP ' + response.status + ' (' + (type || 'unknown content type') + '). Check the backend deployment and frontend rewrite.';
        if (!response.ok || type !== 'application/json') throw new Error();
        const result = await response.json();
        if (!Array.isArray(result.checks) || !['API', 'Groq', 'Resend'].every(name =>
          result.checks.some(c => c?.name === name && typeof c.detail === 'string' && typeof c.status === 'string'))) throw new Error();
        if (active) setReport(result);
      } catch {
        if (active) setReport({ checkedAt: new Date(), checks: [
          { name: 'API', status: 'Unavailable', detail: controller.signal.aborted ? 'GET /api/health timed out after 20 seconds.' : diagnostic },
          ...['Groq', 'Resend'].map(name => ({ name, status: 'Unverified', detail: 'No diagnostic response from the NEXOR API.' })),
        ] });
      } finally {
        clearTimeout(timeout);
      }
    }
    check();
    return () => { active = false; controller.abort(); clearTimeout(timeout); };
  }, [attempt]);

  return <main className="section"><div className="container container--narrow">
    <a href="/">← Back to NEXOR</a>
    <h1>Service health</h1>
    <p>Read-only checks refresh every 30 seconds when requested.</p>
    <div aria-live="polite">{report ? <>
      <p>Checked {new Date(report.checkedAt).toLocaleString()}</p>
      {report.checks.map(c => <section key={c.name} className="mb-3"><h2>{c.name} · {c.status}</h2><p>{c.detail}</p></section>)}
    </> : <p>Checking services…</p>}</div>
    <button className="btn-outline" disabled={!report} onClick={() => { setReport(null); setAttempt(a => a + 1); }}>Check again</button>
  </div></main>;
}
