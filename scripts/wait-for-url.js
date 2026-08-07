const target = process.argv[2];
const timeoutMs = Number(process.argv[3] || 30_000);

if (!target) throw new Error('Usage: node scripts/wait-for-url.js <url> [timeout-ms]');

const started = Date.now();
async function wait() {
  try {
    const response = await fetch(target);
    if (response.ok) {
      console.log(`${target} is ready (${response.status})`);
      return;
    }
  } catch {
    // The service may still be starting.
  }
  if (Date.now() - started >= timeoutMs) throw new Error(`Timed out waiting for ${target}`);
  await new Promise((resolve) => setTimeout(resolve, 1_000));
  return wait();
}

wait().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
