// Subway / metro entrance dispatcher for the full WebGPU engine.
// Dhaka has no NYC subway entrances; return empty lists there.
const cityId = new URLSearchParams(globalThis.location?.search || '').get('city');
if (cityId === 'dhaka') {
  var SUBWAY_STATIONS = [];
  var SUBWAY_ENTRANCES = [];
} else {
  var { SUBWAY_STATIONS, SUBWAY_ENTRANCES } = await import('./subway-geodata-core.js');
}

export { SUBWAY_STATIONS, SUBWAY_ENTRANCES };
