// City geodata dispatcher for the full WebGPU engine.
const cityId = new URLSearchParams(globalThis.location?.search || '').get('city');

// Cities whose real OSM geodata was imported into public/cities/<id>/ (NYC-lineage).
const NYC_FORK_CITIES = new Set([
  'santa-fe','goiania','toronto','hong-kong','pardubice','helsinki','ciudad-obregon',
  'ede','utrecht','kazan','singapore','seoul','donostia-san-sebastian','granada',
  'madrid','zurich','bangkok','glens-falls','minneapolis','seattle'
]);

let mod;
if (cityId === 'dhaka') {
  mod = await import('../cities/dhaka/dhaka-geodata.js');
} else if (cityId && NYC_FORK_CITIES.has(cityId)) {
  mod = await import(`../cities/${cityId}/nyc-geodata.js`);
} else {
  mod = await import('./nyc-geodata-core.js');
}

export const GEO = mod.GEO;
