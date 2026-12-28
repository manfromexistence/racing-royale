// City geodata dispatcher for the full WebGPU engine.
// ?city=dhaka -> real OpenStreetMap Central Dhaka geodata (tools/build-dhaka-geodata.mjs)
// every other city -> the original New York geodata.
const cityId = new URLSearchParams(globalThis.location?.search || '').get('city');
const mod = cityId === 'dhaka'
  ? await import('../cities/dhaka/dhaka-geodata.js')
  : await import('./nyc-geodata-core.js');

export const GEO = mod.GEO;
