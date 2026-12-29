// Entry bootstrap: picks the full detailed NYC engine or the real cloned city app
// based on ?city=<id>. generic-city.js is intentionally not used.
import { getCurrentCityId, loadCityRegistry, initCitySwitcher } from './city-switcher.js';

async function boot() {
  const requested = getCurrentCityId();
  const registry = await loadCityRegistry();
  const cities = registry.cities || [];
  const fallback = registry.default || 'dhaka';
  const known = cities.some((c) => c.id === requested);
  const cityId = known ? requested : fallback;
  const city = cities.find((c) => c.id === cityId) || { id: cityId, name: cityId };

  initCitySwitcher(cityId, async () => {
    try { await window.__RRA_DISPOSE_CITY__?.(); } catch (err) { console.warn('[city] dispose failed:', err); }
  });

  // NYC-lineage cities (nyc, dhaka, nyc-fork) run on the full NYC WebGPU engine.
  if (city.engine === 'nyc' || city.engine === 'nyc-fork' || city.engine === 'dhaka' || cityId === 'dhaka') {
    await import('./main.js');
  } else {
    const mod = await import('./embedded-city.js');
    await mod.initEmbeddedCity(cityId, city);
  }
}

boot().catch((err) => {
  console.error('[bootstrap error]', err);
  const status = document.getElementById('loading-status');
  if (status) status.textContent = `Error: ${err?.message || err}`;
});
