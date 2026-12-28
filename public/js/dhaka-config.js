// Dhaka city configuration for the full NYC WebGPU engine (main.js).
// Mirrors every export of nyc-config-core.js so the same engine modules
// (city-grid, buildings, road-network, traffic, street-details, landmarks,
// controllers, nyc-map) run unmodified on real Dhaka OSM data.

import { GEO } from '../cities/dhaka/dhaka-geodata.js';

const toPts = (flat) => {
  const out = [];
  for (let i = 0; i < flat.length; i += 2) out.push({ x: flat[i], z: flat[i + 1] });
  return out;
};
const CUT_Z = GEO.frame.cutZ;

// ---------------------------------------------------------------------------
// Avenues & streets (grid corridors snapped from real OSM roads)
// ---------------------------------------------------------------------------
const ALL_AVENUES = GEO.avenues.map((a) => {
  const segs = a.segs;
  const main = segs.reduce((m, s) => (s.z1 - s.z0 > m.z1 - m.z0 ? s : m), segs[0]);
  return {
    id: a.id,
    x: a.x,
    name: a.label,
    short: a.label,
    dir: main.dir,
    width: main.w,
    sidewalk: 5.2,
    lanes: main.lanes,
    minZ: Math.min(...segs.map((s) => s.z0)),
    maxZ: Math.max(...segs.map((s) => s.z1)),
    segs,
    hasMedian: false,
    isSecondary: false,
    splitByCentralPark: false
  };
});
const AVENUE_BY_ID = new Map(ALL_AVENUES.map((a) => [a.id, a]));
const avenueX = (id) => AVENUE_BY_ID.get(String(id))?.x ?? 0;

// Midtown-style core avenues used for signal heads & crosswalk details (all Dhaka avenues with real width)
const AVENUES = ALL_AVENUES.map((a) => ({
  x: a.x, name: a.name, dir: a.dir, width: a.width, sidewalk: 5.2, id: a.id
}));

const STREET_BY_NUMBER = new Map(GEO.streets.map((s) => [s.n, s]));
function streetZ(n) {
  const s = STREET_BY_NUMBER.get(Number(n));
  if (s) return s.z;
  // Clamp unknown NYC numbered-street lookups to the Dhaka street span.
  const zs = GEO.streets.map((q) => q.z);
  if (!zs.length) return 0;
  const min = Math.min(...zs), max = Math.max(...zs);
  if (Number(n) < GEO.streets[0].n) return min;
  return max;
}

const STREETS = GEO.streets.map((s) => {
  const seg = s.segs.reduce((m, q) => (q[1] - q[0] > m[1] - m[0] ? q : m), s.segs[0]);
  return { z: s.z, name: s.name, dir: seg[2], width: seg[3], sidewalk: 4.6, number: s.n };
});
const ALL_STREETS = GEO.streets.map((s) => {
  const runs = s.segs;
  const westX = Math.min(...runs.map((g) => g[0]));
  const eastX = Math.max(...runs.map((g) => g[1]));
  const main = runs.reduce((m, g) => (g[1] - g[0] > m[1] - m[0] ? g : m), runs[0]);
  return {
    number: s.n,
    name: s.name,
    short: s.name,
    z: s.z,
    isMajor: main[3] >= 14,
    isTransverse: false,
    dir: main[2],
    width: main[3],
    westX,
    eastX,
    runs,
    splitByCentralPark: false
  };
});
ALL_STREETS.sort((a, b) => a.z - b.z);

// Named real OSM roads (centreline) — labels, maps & lookups
const ROADS = GEO.roads.map(([name, w, dir, lanes, hw, flat]) => ({
  name, raw: name, w, dir, lanes, highway: !!hw, pts: toPts(flat)
}));

// Nearest-road spatial hash
const ROAD_CELL = 64;
const ROAD_GRID = new Map();
for (const r of ROADS) {
  for (let i = 0; i + 1 < r.pts.length; i++) {
    const a = r.pts[i], b = r.pts[i + 1];
    const seg = { r, ax: a.x, az: a.z, bx: b.x, bz: b.z };
    const ix0 = Math.floor(Math.min(a.x, b.x) / ROAD_CELL), ix1 = Math.floor(Math.max(a.x, b.x) / ROAD_CELL);
    const iz0 = Math.floor(Math.min(a.z, b.z) / ROAD_CELL), iz1 = Math.floor(Math.max(a.z, b.z) / ROAD_CELL);
    for (let ix = ix0; ix <= ix1; ix++) for (let iz = iz0; iz <= iz1; iz++) {
      const k = ix * 100000 + iz;
      if (!ROAD_GRID.has(k)) ROAD_GRID.set(k, []);
      ROAD_GRID.get(k).push(seg);
    }
  }
}
function nearestRoads(x, z, radius = 60) {
  const best = new Map();
  const ix0 = Math.floor((x - radius) / ROAD_CELL), ix1 = Math.floor((x + radius) / ROAD_CELL);
  const iz0 = Math.floor((z - radius) / ROAD_CELL), iz1 = Math.floor((z + radius) / ROAD_CELL);
  for (let ix = ix0; ix <= ix1; ix++) for (let iz = iz0; iz <= iz1; iz++) {
    const list = ROAD_GRID.get(ix * 100000 + iz);
    if (!list) continue;
    for (const s of list) {
      const dx = s.bx - s.ax, dz = s.bz - s.az;
      const L2 = dx * dx + dz * dz || 1e-9;
      const t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / L2));
      const d = Math.hypot(s.ax + t * dx - x, s.az + t * dz - z);
      if (d > radius) continue;
      const prev = best.get(s.r.name);
      if (!prev || d < prev.dist) best.set(s.r.name, { road: s.r, dist: d, horizontal: Math.abs(dx) > Math.abs(dz) });
    }
  }
  return [...best.values()].sort((a, b) => a.dist - b.dist);
}

// ---------------------------------------------------------------------------
// Blocks (raised sidewalk islands) — generated between the snapped grid lines
// ---------------------------------------------------------------------------
const BLOCKS = GEO.blocks.map(([flat, rects, park, parkName, isRect, frames], id) => {
  const poly = toPts(flat);
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, a = 0, cx = 0, cz = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const p = poly[i], q = poly[j];
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z);
    const c = q.x * p.z - p.x * q.z;
    a += c; cx += (q.x + p.x) * c; cz += (q.z + p.z) * c;
  }
  a *= 0.5;
  return {
    id, poly, rects, frames: frames || null, park, parkName, rect: !!isRect,
    area: Math.abs(a), minX, maxX, minZ, maxZ,
    cx: a ? cx / (6 * a) : (minX + maxX) / 2,
    cz: a ? cz / (6 * a) : (minZ + maxZ) / 2,
    median: false
  };
});
const BLOCK_CELL = 64;
const BLOCK_GRID = new Map();
for (const b of BLOCKS) {
  for (let ix = Math.floor(b.minX / BLOCK_CELL); ix <= Math.floor(b.maxX / BLOCK_CELL); ix++) {
    for (let iz = Math.floor(b.minZ / BLOCK_CELL); iz <= Math.floor(b.maxZ / BLOCK_CELL); iz++) {
      const k = ix * 100000 + iz;
      if (!BLOCK_GRID.has(k)) BLOCK_GRID.set(k, []);
      BLOCK_GRID.get(k).push(b);
    }
  }
}
function pointInPoly(poly, x, z) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a.z > z) !== (b.z > z) && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x) inside = !inside;
  }
  return inside;
}
function blockAt(x, z) {
  const list = BLOCK_GRID.get(Math.floor(x / BLOCK_CELL) * 100000 + Math.floor(z / BLOCK_CELL));
  if (!list) return null;
  for (const b of list) {
    if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) continue;
    if (b.rect || pointInPoly(b.poly, x, z)) return b;
  }
  return null;
}

// Dhaka neighbourhoods
function districtAt(x, z) {
  if (Math.hypot(x, z) < 130) return 'shaheed_minar';
  if (Math.hypot(x - 733, z + 20) < 120) return 'curzon_hall';
  if (Math.hypot(x - 100, z + 500) < 150) return 'tsc';
  if (Math.hypot(x - 150, z + 560) < 130) return 'shahbagh';
  if (x > 180 && x < 720 && z > -780 && z < -280) return 'ramna';
  if (x > 300 && x < 860 && z > -1080 && z < -620) return 'suhrawardy_udyan';
  if (x < -720 && z < -380) return 'nilkhet';
  if (x < -380 && z > -120 && z < 320) return 'palashi';
  if (x < -140 && x > -680 && z > -140 && z < 280) return 'buet';
  if (x < -680 && z > 120) return 'azimpur';
  if (x > 640 && z > 300) return 'lalbagh';
  if (x > 200 && x < 760 && z > -340 && z < -100) return 'university';
  if (x > 760 && z > -400) return 'motijheel';
  if (x > 360 && x < 640 && z > 120 && z < 420) return 'medical';
  if (x < -900 && z > -300) return 'dhanmondi';
  if (x > -200 && x < 360 && z > -420 && z < -80) return 'university';
  return 'dhaka_central';
}
for (const b of BLOCKS) b.district = districtAt(b.cx, b.cz);

// ---------------------------------------------------------------------------
// Landmarks (real projected Dhaka coordinates)
// ---------------------------------------------------------------------------
const LANDMARK_SITES = GEO.landmarks;
const NYC_LANDMARKS = [
  ['shaheedMinar', 'Central Shaheed Minar', 'Shaheed Minar', 'Central Shaheed Minar', 'Dhaka University'],
  ['curzonHall', 'Curzon Hall', 'Curzon Hall', 'Curzon Hall', 'Dhaka University'],
  ['tsc', 'TSC · Teacher-Student Centre', 'TSC', 'TSC · Teacher-Student Centre', 'Dhaka University'],
  ['shahbagh', 'Shahbagh', 'Shahbagh', 'Shahbagh', 'Shahbagh'],
  ['ramna', 'Ramna Park', 'Ramna Park', 'Ramna Park', 'Ramna'],
  ['suhrawardy', 'Suhrawardy Udyan', 'Suhrawardy Udyan', 'Suhrawardy Udyan', 'Ramna'],
  ['nilkhet', 'Nilkhet', 'Nilkhet', 'Nilkhet', 'Nilkhet'],
  ['palashi', 'Palashi', 'Palashi', 'Palashi', 'Palashi'],
  ['buet', 'BUET', 'BUET', 'BUET', 'Palashi'],
  ['medical', 'Dhaka Medical College', 'Medical College', 'Dhaka Medical College', 'Shahbagh'],
  ['lalbagh', 'Lalbagh', 'Lalbagh', 'Lalbagh', 'Old Dhaka']
].map(([id, name, short, osm, district]) => {
  const s = LANDMARK_SITES[osm] || { x: 0, z: 0 };
  return { id, name, short, x: s.x, z: s.z, district };
});

const TELEPORT_LOCATIONS = {
  shaheedMinar: { x: 40, z: 44, heading: Math.PI },
  curzonHall: { x: 680, z: 18, heading: -Math.PI / 2 },
  tsc: { x: 104, z: -440, heading: Math.PI },
  shahbagh: { x: 150, z: -500, heading: 0 },
  ramna: { x: 400, z: -320, heading: Math.PI },
  suhrawardy: { x: 560, z: -600, heading: Math.PI },
  nilkhet: { x: -860, z: -540, heading: 0 },
  palashi: { x: -520, z: 210, heading: Math.PI },
  buet: { x: -280, z: 140, heading: Math.PI },
  medical: { x: 480, z: 330, heading: Math.PI }
};

// ---------------------------------------------------------------------------
// Land / shoreline
// ---------------------------------------------------------------------------
const MANHATTAN_COASTLINE = toPts(GEO.manhattan);
const ISLAND_BOUNDS = (() => {
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const p of MANHATTAN_COASTLINE) {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z);
  }
  return { minX, maxX, minZ, maxZ, sidewalkHeight: 0.22, waterLevel: -2.2 };
})();
const CENTRAL_PARK_BOUNDS = { ...GEO.centralPark.bounds };
function getIslandBoundsAtZ() {
  return { westX: ISLAND_BOUNDS.minX, eastX: ISLAND_BOUNDS.maxX };
}
const getBroadwayX = () => 0;
const BROADWAY_LINE = [];
const WATERFRONT_PIERS = [];
const EAST_RIVER_BRIDGES = [];
const OUTER_BRIDGES = [];
// NYC boroughs are not built for Dhaka (boroughs.js returns early), but its module-level
// land tables still need valid ring shapes: small far-away squares outside the Dhaka map.
const farRing = (ox, oz, s = 120) => [
  { x: ox, z: oz }, { x: ox + s, z: oz }, { x: ox + s, z: oz + s }, { x: ox, z: oz + s }
];
const ROOSEVELT_ISLAND_POLYGON = farRing(30000, 30000);
const GOVERNORS_ISLAND_POLYGON = farRing(30300, 30000);
const NJ_SHORELINE_POLYGON = farRing(30600, 30000, 400);
const BROOKLYN_POLYGONS = [farRing(31100, 30000, 400)];
const QUEENS_POLYGONS = [farRing(31600, 30000, 400)];
const BRONX_POLYGONS = [farRing(32100, 30000, 400)];
const LONG_ISLAND_POLYGONS = [farRing(31100, 30500, 400), farRing(31600, 30500, 400)];
const WESTCHESTER_POLYGON = farRing(32100, 30500, 500);
const NASSAU_POLYGON = farRing(32700, 30000, 500);
const UPPER_MANHATTAN_POLYGON = farRing(33200, 30000, 200);
const BRONX_POLYGON = farRing(32100, 31000, 400);
const STATEN_ISLAND_POLYGON = farRing(33500, 30000, 400);
const RANDALLS_ISLAND_POLYGON = farRing(34000, 30000, 100);
const LIBERTY_ISLAND_POLYGON = farRing(34200, 30000, 80);
const LIBERTY_STATUE_POS = { x: 34240, z: 30040 };
const ELLIS_ISLAND_POLYGON = farRing(34400, 30000, 80);
const MILL_ROCK_POLYGON = farRing(34600, 30000, 60);

function getBlockBounds(col, row) {
  const westAve = AVENUES[col];
  const eastAve = AVENUES[col + 1];
  const northSt = STREETS[row];
  const southSt = STREETS[row + 1];
  if (!westAve || !eastAve || !northSt || !southSt) return null;
  const minX = westAve.x + westAve.width * 0.5 + westAve.sidewalk;
  const maxX = eastAve.x - eastAve.width * 0.5 - eastAve.sidewalk;
  const minZ = northSt.z + northSt.width * 0.5 + northSt.sidewalk;
  const maxZ = southSt.z - southSt.width * 0.5 - southSt.sidewalk;
  return {
    col, row, minX, maxX, minZ, maxZ,
    cx: (minX + maxX) * 0.5, cz: (minZ + maxZ) * 0.5,
    width: maxX - minX, depth: maxZ - minZ,
    sidewalkMinX: westAve.x + westAve.width * 0.5,
    sidewalkMaxX: eastAve.x - eastAve.width * 0.5,
    sidewalkMinZ: northSt.z + northSt.width * 0.5,
    sidewalkMaxZ: southSt.z - southSt.width * 0.5
  };
}

const DISTRICT_LABELS = {
  shaheed_minar: 'Central Shaheed Minar',
  curzon_hall: 'Curzon Hall',
  tsc: 'TSC · Teacher-Student Centre',
  shahbagh: 'Shahbagh',
  ramna: 'Ramna Park',
  suhrawardy_udyan: 'Suhrawardy Udyan',
  nilkhet: 'Nilkhet',
  palashi: 'Palashi',
  buet: 'BUET',
  azimpur: 'Azimpur',
  lalbagh: 'Lalbagh',
  university: 'Dhaka University',
  motijheel: 'Motijheel',
  medical: 'Dhaka Medical College',
  dhanmondi: 'Dhanmondi',
  dhaka_central: 'Dhaka'
};

function getLocationLabel(x, z) {
  for (const lm of NYC_LANDMARKS) {
    if (Math.hypot(x - lm.x, z - lm.z) < 70) {
      const near = nearestRoads(x, z, 100);
      return `${lm.name}${near.length ? ` · ${near[0].road.name}` : ''}`;
    }
  }
  const near = nearestRoads(x, z, 140);
  if (near.length >= 2) return `${near[0].road.name} & ${near[1].road.name}`;
  if (near.length) return near[0].road.name;
  const d = districtAt(x, z);
  return `${DISTRICT_LABELS[d] || 'Dhaka'} · ${Math.round(Math.abs(z))} m ${z < 0 ? 'N' : 'S'} of Shaheed Minar`;
}

const fromOldFrame = (x, z) => ({ x, z });
function isTypingInField(e) {
  return e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT');
}

const SIGNAL_TIMING = { cycle: 60, avenueAmber: 26, avenueRed: 30, streetAmber: 56, walk: 7 };
function signalPhase(time, isAvenue) {
  const { cycle, avenueAmber, avenueRed, streetAmber } = SIGNAL_TIMING;
  const t = ((time % cycle) + cycle) % cycle;
  if (isAvenue) return t < avenueAmber ? 'green' : t < avenueRed ? 'amber' : 'red';
  return t < avenueRed ? 'red' : t < streetAmber ? 'green' : 'amber';
}
function walkSignal(time, isAvenue) {
  const { cycle, avenueRed, walk } = SIGNAL_TIMING;
  const t = (((time - (isAvenue ? 0 : avenueRed)) % cycle) + cycle) % cycle;
  return t < walk;
}

export {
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
};
