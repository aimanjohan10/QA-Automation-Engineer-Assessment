const express = require('express');
const path = require('node:path');
const { spawn } = require('node:child_process');

const app = express();
const root = path.resolve(__dirname, '..');
const port = Number(process.env.DASHBOARD_PORT || 4173);
const playwright = path.join(root, 'node_modules', '.bin', process.platform === 'win32' ? 'playwright.cmd' : 'playwright');

const scenarios = Object.freeze([
  { id: 'browse-select', name: 'Browse and select movie', kind: 'scenario', file: 'tests/browse-select.spec.ts', description: 'Verify Now Showing and open the first dynamically bookable movie.' },
  { id: 'select-showtime', name: 'Select date and showtime', kind: 'scenario', file: 'tests/select-showtime.spec.ts', description: 'Choose the first enabled date, cinema/location, and showtime.' },
  { id: 'continue-booking', name: 'Continue booking', kind: 'scenario', file: 'tests/continue-booking.spec.ts', description: 'Select at most one ticket and seat, stopping before payment.' },
  { id: 'booking-validation', name: 'Negative validation', kind: 'validation', file: 'tests/booking-validation.spec.ts', description: 'Verify the journey cannot continue without a ticket or seat.' },
]);

let currentRun = { status: 'idle', output: '', scenarioId: null, scenarioName: null };

app.use(express.json());
app.get('/api/scenarios', (_request, response) => response.json(scenarios));
app.get('/api/run', (_request, response) => response.json(currentRun));

app.post('/api/run/:id', (request, response) => {
  const scenario = scenarios.find((item) => item.id === request.params.id);
  if (!scenario) return response.status(404).json({ error: 'Unknown scenario.' });
  if (currentRun.status === 'running') return response.status(409).json({ error: 'A test is already running. Wait for it to finish.' });

  currentRun = { status: 'running', output: `Starting ${scenario.file} in headed mode...\n`, scenarioId: scenario.id, scenarioName: scenario.name };
  const child = spawn(playwright, ['test', scenario.file, '--headed', '--project=desktop-chromium'], {
    cwd: root,
    windowsHide: false,
    env: { ...process.env, CI: '' },
  });

  const append = (chunk) => {
    currentRun.output = `${currentRun.output}${chunk.toString()}`.slice(-30_000);
  };
  child.stdout.on('data', append);
  child.stderr.on('data', append);
  child.on('error', (error) => {
    append(`\nUnable to start Playwright: ${error.message}`);
    currentRun.status = 'failed';
  });
  child.on('close', (code) => {
    const wasSkipped = /\b\d+ skipped\b/i.test(currentRun.output);
    currentRun.status = code !== 0 ? 'failed' : wasSkipped ? 'skipped' : 'passed';
    append(`\nProcess finished with exit code ${code}.`);
  });

  return response.status(202).json(currentRun);
});

app.use(express.static(path.join(__dirname, 'dist')));
app.get(/.*/, (_request, response) => response.sendFile(path.join(__dirname, 'dist', 'index.html')));

app.listen(port, '127.0.0.1', () => {
  console.log(`GSC test dashboard: http://127.0.0.1:${port}`);
});
