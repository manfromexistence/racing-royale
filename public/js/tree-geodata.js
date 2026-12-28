// Street tree dispatcher for the full WebGPU engine.
// ?city=dhaka -> trees generated from real OSM Dhaka parks & road corridors
// every other city -> NYC Parks Forestry tree survey.
const cityId = new URLSearchParams(globalThis.location?.search || '').get('city');
let trees;
if (cityId === 'dhaka') {
  const mod = await import('../cities/dhaka/dhaka-trees.js');
  trees = mod.DHAKA_TREES;
} else {
  const mod = await import('./tree-geodata-core.js');
  trees = mod.REAL_TREES;
}

export const REAL_TREES = trees;
