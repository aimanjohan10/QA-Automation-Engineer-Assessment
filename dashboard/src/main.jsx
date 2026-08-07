import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

function App() {
  const [scenarios, setScenarios] = useState([]);
  const [run, setRun] = useState(null);
  const [error, setError] = useState('');

  async function refresh() {
    try {
      const [scenarioResponse, runResponse] = await Promise.all([
        fetch('/api/scenarios'),
        fetch('/api/run'),
      ]);
      if (!scenarioResponse.ok || !runResponse.ok) throw new Error('Dashboard API is unavailable.');
      setScenarios(await scenarioResponse.json());
      setRun(await runResponse.json());
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, 1_500);
    return () => window.clearInterval(timer);
  }, []);

  async function trigger(id) {
    setError('');
    const response = await fetch(`/api/run/${id}`, { method: 'POST' });
    const body = await response.json();
    if (!response.ok) {
      setError(body.error || 'Unable to start the test.');
      return;
    }
    setRun(body);
  }

  const isRunning = run?.status === 'running';

  return (
    <main className="shell">
      <header>
        <p className="eyebrow">QA ASSESSMENT · PLAYWRIGHT</p>
        <h1>GSC test dashboard</h1>
        <p className="intro">Run one live guest-booking scenario at a time in a visible Chromium window.</p>
      </header>

      {error && <div className="alert" role="alert">{error}</div>}

      <section className="scenario-grid" aria-label="Test scenarios">
        {scenarios.map((scenario, index) => (
          <article className="card" key={scenario.id}>
            <div className="card-heading">
              <span className="number">0{index + 1}</span>
              <span className={`kind ${scenario.kind}`}>{scenario.kind}</span>
            </div>
            <h2>{scenario.name}</h2>
            <p>{scenario.description}</p>
            <button disabled={isRunning} onClick={() => trigger(scenario.id)}>
              {isRunning && run?.scenarioId === scenario.id ? 'Running…' : 'Run headed test'}
            </button>
          </article>
        ))}
      </section>

      <section className="run-panel" aria-live="polite">
        <div className="run-title">
          <div>
            <p className="eyebrow">LATEST RUN</p>
            <h2>{run?.scenarioName || 'No dashboard run yet'}</h2>
          </div>
          <span className={`status ${run?.status || 'idle'}`}>{run?.status || 'idle'}</span>
        </div>
        <pre>{run?.output || 'Choose a scenario above. Chromium will open visibly on this machine.'}</pre>
      </section>

      <footer>One worker · One scenario · No payment actions</footer>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
