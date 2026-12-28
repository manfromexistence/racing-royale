// Entry bootstrap: picks the full detailed NYC engine or the multi-city generic
// district runtime based on ?city=<id>.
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

  // Dhaka (World Edition flagship) runs on the full NYC WebGPU engine with its
  // real OSM geodata/config via the nyc-geodata / city-config / building-geodata dispatchers.
  if (city.engine === 'nyc' || cityId === 'dhaka') {
    await import('./main.js');
  } else {
    const mod = await import('./generic-city.js');
    await mod.initGenericCity(cityId, city);
  }
}

boot().catch((err) => {
  console.error('[bootstrap error]', err);
  const status = document.getElementById('loading-status');
  if (status) status.textContent = `Error: ${err?.message || err}`;
});
