// Normalize old city links before the map and controller modules read location.
async function boot() {
  const url = new URL(location.href);
  url.searchParams.set('city', 'nyc');
  history.replaceState(history.state, '', url);
  await import('./main.js');
}

boot().catch((err) => {
  console.error('[bootstrap error]', err);
  const status = document.getElementById('loading-status');
  if (status) status.textContent = `Error: ${err?.message || err}`;
});
