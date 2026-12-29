// City configuration dispatcher for the full WebGPU engine.
const cityId = new URLSearchParams(globalThis.location?.search || '').get('city');

const NYC_FORK_CITIES = new Set([
  'santa-fe','goiania','toronto','hong-kong','pardubice','helsinki','ciudad-obregon',
  'ede','utrecht','kazan','singapore','seoul','donostia-san-sebastian','granada',
  'madrid','zurich','bangkok','glens-falls','minneapolis','seattle'
]);

let mod;
if (cityId === 'dhaka') {
  mod = await import('./dhaka-config.js');
} else if (cityId && NYC_FORK_CITIES.has(cityId)) {
  mod = await import(`../cities/${cityId}/city-config.js`);
} else {
  mod = await import('./nyc-config-core.js');
}

export const {
  AVENUES,
  ALL_AVENUES,
  CENTRAL_PARK_BOUNDS,
  getIslandBoundsAtZ,
  MANHATTAN_COASTLINE,
  getBroadwayX,
  BROADWAY_LINE,
  WATERFRONT_PIERS,
  ROOSEVELT_ISLAND_POLYGON,
  GOVERNORS_ISLAND_POLYGON,
  NJ_SHORELINE_POLYGON,
  LONG_ISLAND_POLYGONS,
  BROOKLYN_POLYGONS,
  QUEENS_POLYGONS,
  BRONX_POLYGONS,
  WESTCHESTER_POLYGON,
  NASSAU_POLYGON,
  UPPER_MANHATTAN_POLYGON,
  BRONX_POLYGON,
  STATEN_ISLAND_POLYGON,
  RANDALLS_ISLAND_POLYGON,
  LIBERTY_ISLAND_POLYGON,
  LIBERTY_STATUE_POS,
  ELLIS_ISLAND_POLYGON,
  MILL_ROCK_POLYGON,
  EAST_RIVER_BRIDGES,
  OUTER_BRIDGES,
  STREETS,
  ALL_STREETS,
  ROADS,
  NYC_LANDMARKS,
  LANDMARK_SITES,
  TELEPORT_LOCATIONS,
  ISLAND_BOUNDS,
  BLOCKS,
  CUT_Z,
  SIGNAL_TIMING,
  streetZ,
  avenueX,
  districtAt,
  blockAt,
  nearestRoads,
  getBlockBounds,
  getLocationLabel,
  fromOldFrame,
  isTypingInField,
  signalPhase,
  walkSignal
} = mod;
