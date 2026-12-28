// Building footprint dispatcher for the full WebGPU engine.
// ?city=dhaka -> real OpenStreetMap Dhaka building footprints (height / levels / year)
// every other city -> NYC OTI building footprints.
const cityId = new URLSearchParams(globalThis.location?.search || '').get('city');
let buildings;
if (cityId === 'dhaka') {
  const mod = await import('../cities/dhaka/dhaka-buildings.js');
  buildings = mod.DHAKA_BUILDINGS;
} else {
  const mod = await import('./building-geodata-core.js');
  buildings = mod.REAL_BUILDINGS;
}

export const REAL_BUILDINGS = buildings;
