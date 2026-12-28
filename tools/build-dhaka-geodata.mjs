// Convert real OpenStreetMap Central Dhaka data (tools/dhaka-osm.json, fetched by
// tools/fetch-dhaka-osm.mjs) into the exact geodata schema consumed by the full
// NYC WebGPU engine (GEO + REAL_BUILDINGS + Dhaka street trees).
//
// Outputs:
//   public/cities/dhaka/dhaka-geodata.js   -> export const GEO = {...}
//   public/cities/dhaka/dhaka-buildings.js -> export const DHAKA_BUILDINGS = [...]  (REAL_BUILDINGS schema)
//   public/cities/dhaka/dhaka-trees.js     -> export const DHAKA_TREES = [x, z, ...]
//   public/cities/dhaka/dhaka-meta.json    -> verification stats
//
// Usage: node tools/build-dhaka-geodata.mjs

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OSM_PATH = path.join(ROOT, 'tools', 'dhaka-osm.json');
const OUT_DIR = path.join(ROOT, 'public', 'cities', 'dhaka');
const osm = JSON.parse(await fs.readFile(OSM_PATH, 'utf8'));

// ---------------------------------------------------------------------------
// Projection: local equirectangular metric frame, origin at the Central
// Shaheed Minar plaza (OSM way "শহীদ মিনার চত্ত্বর"), +x east, -z north.
// ---------------------------------------------------------------------------
const minarWay = osm.buildings.find((b) => b.id === 941979151);
const originLat = minarWay
  ? minarWay.geometry.reduce((s, p) => s + p.lat, 0) / minarWay.geometry.length
  : 23.727531;
const originLon = minarWay
  ? minarWay.geometry.reduce((s, p) => s + p.lon, 0) / minarWay.geometry.length
  : 90.396635;
const M_PER_DEG_LAT = 110574;
const M_PER_DEG_LON = 111320 * Math.cos((originLat * Math.PI) / 180);
const px = (lon) => (lon - originLon) * M_PER_DEG_LON;
const pz = (lat) => -(lat - originLat) * M_PER_DEG_LAT;
const project = (lat, lon) => [px(lon), pz(lat)];
const r1 = (v) => Math.round(v * 10) / 10;
const r3 = (v) => Math.round(v * 1000) / 1000;

function ringArea(pts) {
  let a = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
  return a / 2;
}
function centroid(pts) {
  let x = 0, z = 0;
  for (const p of pts) { x += p[0]; z += p[1]; }
  return [x / pts.length, z / pts.length];
}
function pointInRing(x, z, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}

// ---------------------------------------------------------------------------
// 1. Buildings -> REAL_BUILDINGS records (full textured facade pipeline)
// ---------------------------------------------------------------------------
const LANDMARK_RESERVES = [
  { name: 'Central Shaheed Minar', minX: -14, maxX: 48, minZ: -34, maxZ: 26 },
  { name: 'Curzon Hall', minX: 690, maxX: 782, minZ: -58, maxZ: 16 }
];
const inReserve = (x, z) => LANDMARK_RESERVES.some((r) => x > r.minX && x < r.maxX && z > r.minZ && z < r.maxZ);
const overlapsReserve = (minX, maxX, minZ, maxZ) => LANDMARK_RESERVES.some((r) => minX < r.maxX && maxX > r.minX && minZ < r.maxZ && maxZ > r.minZ);

const DEFAULT_LEVELS = { apartments: 4, residential: 3.5, house: 2, detached: 2, commercial: 5, retail: 4, office: 5, school: 3, university: 4, hospital: 5, mosque: 2, industrial: 2, yes: 3.5 };

function parseHeight(tags) {
  const hRaw = tags.height;
  if (hRaw) {
    const m = String(hRaw).match(/([\d.]+)\s*(ft|feet|m)?/i);
    if (m) {
      let v = parseFloat(m[1]);
      if (m[2] && /ft|feet/i.test(m[2])) v *= 0.3048;
      if (v > 2) return v;
    }
  }
  const lvRaw = tags['building:levels'];
  if (lvRaw) {
    const lv = parseFloat(String(lvRaw));
    if (lv > 0) return lv * 3.15 + 0.6;
  }
  const lv = DEFAULT_LEVELS[tags.building] ?? 3.5;
  return lv * 3.15 + 0.6;
}

const buildings = [];
let skippedSmall = 0;
for (const b of osm.buildings) {
  const g = b.geometry;
  if (!g || g.length < 4) continue;
  let ring = g.map((p) => [r1(px(p.lon)), r1(pz(p.lat))]);
  // drop closing duplicate
  if (ring.length > 1 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]) ring.pop();
  if (ring.length < 3) continue;
  const area = Math.abs(ringArea(ring));
  if (area < 9) { skippedSmall++; continue; }
  const [cx, cz] = centroid(ring);
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const [x, z] of ring) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z); }
  if (inReserve(cx, cz) || overlapsReserve(minX, maxX, minZ, maxZ)) continue;
  const tags = b.tags || {};
  const height = Math.max(4.5, Math.min(120, parseHeight(tags)));
  let year = 0;
  const sd = tags.start_date || '';
  const ym = String(sd).match(/(19|20)\d{2}/);
  if (ym) year = parseInt(ym[0], 10);
  buildings.push({
    height: Math.round(height * 10) / 10,
    year,
    polygons: [{ outer: ring.map(([x, z]) => ({ x, z })), holes: [] }],
    minX, maxX, minZ, maxZ,
    cx: Math.round(((minX + maxX) / 2) * 10) / 10,
    cz: Math.round(((minZ + maxZ) / 2) * 10) / 10,
    area: Math.round(area),
    levels: tags['building:levels'] ? parseFloat(tags['building:levels']) : 0,
    kind: tags.building || 'yes',
    material: tags['building:material'] || '',
    use: tags['building:use'] || '',
    name: tags.name || ''
  });
}
// Spatial index for tree/building avoidance
const bCell = new Map();
const BCELL = 40;
for (const b of buildings) {
  for (let ix = Math.floor(b.minX / BCELL); ix <= Math.floor(b.maxX / BCELL); ix++) {
    for (let iz = Math.floor(b.minZ / BCELL); iz <= Math.floor(b.maxZ / BCELL); iz++) {
      const k = `${ix},${iz}`;
      if (!bCell.has(k)) bCell.set(k, []);
      bCell.get(k).push(b);
    }
  }
}
function buildingNear(x, z, pad = 2) {
  const list = bCell.get(`${Math.floor(x / BCELL)},${Math.floor(z / BCELL)}`);
  if (!list) return false;
  return list.some((b) => x > b.minX - pad && x < b.maxX + pad && z > b.minZ - pad && z < b.maxZ + pad);
}

// ---------------------------------------------------------------------------
// 2. Roads: grid corridors (avenues / streets) + real centreline ROADS + roadGraph
// ---------------------------------------------------------------------------
const CLASS_WIDTH = { trunk: 22, primary: 20, secondary: 16, tertiary: 14, residential: 10, unclassified: 9.5, living_street: 8, service: 6, pedestrian: 7, footway: 4, path: 3, steps: 3 };
const DRIVABLE = new Set(['trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'service']);
const GRID_CLASSES = new Set(['trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street']);

const hwWays = [];
let unnamedCount = 0;
for (const w of osm.highways) {
  const tags = w.tags || {};
  const hw = tags.highway;
  if (!CLASS_WIDTH[hw] || !w.geometry || w.geometry.length < 2) continue;
  const pts = w.geometry.map((p) => [r1(px(p.lon)), r1(pz(p.lat))]);
  let len = 0;
  for (let i = 0; i + 1 < pts.length; i++) len += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
  if (len < 4) continue;
  const name = tags.name || tags['name:en'] || '';
  if (!name) unnamedCount++;
  const width = CLASS_WIDTH[hw];
  const oneway = tags.oneway === 'yes' || tags.oneway === '1' || tags.junction === 'roundabout';
  const dx = pts[pts.length - 1][0] - pts[0][0];
  const dz = pts[pts.length - 1][1] - pts[0][1];
  // +z is southbound, -z northbound; +x eastbound
  const dir = oneway ? (Math.abs(dz) >= Math.abs(dx) ? (dz > 0 ? 1 : -1) : 0) : 0;
  hwWays.push({ id: w.id, hw, name, tags, pts, len, width, oneway, dir, nodes: w.nodes || [], raw: w });
}

// ROADS: real named drivable centreline polylines (for map labels / location labels / road paint lookups)
const roadsOut = [];
const roadNames = new Map();
for (const r of hwWays) {
  if (!DRIVABLE.has(r.hw)) continue;
  const label = (r.name || '').trim();
  if (!label) continue;
  const key = label;
  if (!roadNames.has(key)) roadNames.set(key, []);
  roadNames.get(key).push(r);
}
const ROAD_CLASS_RANK = { trunk: 5, primary: 4, secondary: 3, tertiary: 2, residential: 1, unclassified: 1, living_street: 1, service: 0 };
for (const [name, ways] of roadNames) {
  const best = ways.reduce((a, b) => (ROAD_CLASS_RANK[b.hw] > ROAD_CLASS_RANK[a.hw] ? b : a), ways[0]);
  const flat = [];
  // Merge into a single polyline per way for map/labels
  for (const w of ways.slice(0, 6)) {
    const f = [];
    for (const p of w.pts) f.push(p[0], p[1]);
    roadsOut.push([name, w.width, w.dir, w.width >= 16 ? 4 : 2, w.hw === 'trunk' || w.hw === 'primary' ? 1 : 0, f]);
  }
}

// Grid corridors from real OSM road clusters (vertical -> avenues, horizontal -> streets)
function clusterWays(ways, axis, tol) {
  const sorted = [...ways].sort((a, b) => b.len - a.len);
  const clusters = [];
  for (const w of sorted) {
    const cx = w.pts.reduce((s, p) => s + p[0], 0) / w.pts.length;
    const cz = w.pts.reduce((s, p) => s + p[1], 0) / w.pts.length;
    const v = axis === 'x' ? cx : cz;
    let best = null, bestD = tol;
    for (const c of clusters) {
      const d = Math.abs(c.mean - v);
      if (d < bestD) { best = c; bestD = d; }
    }
    if (best) {
      best.items.push(w);
      const tot = best.items.reduce((s, i) => s + i.len, 0);
      best.mean = best.items.reduce((s, i) => s + (axis === 'x' ? i.pts.reduce((a, p) => a + p[0], 0) / i.pts.length : i.pts.reduce((a, p) => a + p[1], 0) / i.pts.length) * i.len, 0) / tot;
      best.len = tot;
    } else {
      clusters.push({ mean: v, items: [w], len: w.len });
    }
  }
  return clusters.sort((a, b) => a.mean - b.mean);
}

const gridWays = hwWays.filter((w) => GRID_CLASSES.has(w.hw) && w.len >= 25);
const verticalWays = [];
const horizontalWays = [];
for (const w of gridWays) {
  const dx = w.pts[w.pts.length - 1][0] - w.pts[0][0];
  const dz = w.pts[w.pts.length - 1][1] - w.pts[0][1];
  if (Math.abs(dz) >= Math.abs(dx) * 1.3) verticalWays.push(w);
  else if (Math.abs(dx) >= Math.abs(dz) * 1.3) horizontalWays.push(w);
}

const topName = (items) => {
  const m = new Map();
  for (const it of items) m.set(it.name, (m.get(it.name) || 0) + it.len);
  let best = '', bestL = 0;
  for (const [n, l] of m) if (l > bestL) { best = n; bestL = l; }
  return best || 'Unnamed Road';
};
const weightedWidth = (items) => items.reduce((s, i) => s + i.width * i.len, 0) / items.reduce((s, i) => s + i.len, 0);

const avenueClusters = clusterWays(verticalWays, 'x', 55).filter((c) => c.len >= 320 && c.mean > -1180 && c.mean < 960);
const streetClusters = clusterWays(horizontalWays, 'z', 55).filter((c) => c.len >= 320 && c.mean > -1130 && c.mean < 1180);

const avenues = avenueClusters.map((c, i) => {
  const z0 = Math.min(...c.items.flatMap((w) => w.pts.map((p) => p[1])));
  const z1 = Math.max(...c.items.flatMap((w) => w.pts.map((p) => p[1])));
  const w = Math.round(weightedWidth(c.items));
  const oneways = c.items.filter((x) => x.oneway);
  const dir = oneways.length > c.items.length * 0.5
    ? (oneways.filter((x) => x.dir > 0).length >= oneways.filter((x) => x.dir < 0).length ? 1 : -1)
    : 0;
  const label = topName(c.items);
  return {
    id: `dh-ave-${i}`,
    label,
    x: r1(c.mean),
    segs: [{
      z0: r1(z0), z1: r1(z1), dir, w,
      lanes: w >= 17 ? 4 : 2,
      names: [[r1(z0), r1(z1), label]]
    }],
    _width: w
  };
});

const streets = streetClusters.map((c, i) => {
  const x0 = Math.min(...c.items.flatMap((w) => w.pts.map((p) => p[0])));
  const x1 = Math.max(...c.items.flatMap((w) => w.pts.map((p) => p[0])));
  const w = Math.round(weightedWidth(c.items));
  const oneways = c.items.filter((x) => x.oneway && x.dir !== 0);
  const dir = oneways.length > c.items.length * 0.5
    ? (oneways.filter((x) => x.dir > 0).length >= oneways.filter((x) => x.dir < 0).length ? 1 : -1)
    : 0;
  const label = topName(c.items);
  return {
    n: i + 1,
    z: r1(c.mean),
    name: label,
    segs: [[r1(x0), r1(x1), dir, w]],
    _width: w
  };
});

// Real OSM road graph (nodes / links / names) for traffic, pedestrians & curved streets
const nodeRefCount = new Map();
const nodePos = new Map();
for (const w of hwWays) {
  if (!DRIVABLE.has(w.hw)) continue;
  for (const n of w.nodes) nodeRefCount.set(n, (nodeRefCount.get(n) || 0) + 1);
  w.nodes.forEach((n, i) => {
    if (!nodePos.has(n) && w.raw.geometry[i]) nodePos.set(n, [r1(px(w.raw.geometry[i].lon)), r1(pz(w.raw.geometry[i].lat))]);
  });
}
const graphNodeIndex = new Map();
const graphNodes = [];
const graphNames = [];
const graphNameIndex = new Map();
const graphLinks = [];
function gNode(osmId) {
  if (!graphNodeIndex.has(osmId)) {
    graphNodeIndex.set(osmId, graphNodes.length / 2);
    const p = nodePos.get(osmId) || [0, 0];
    graphNodes.push(p[0], p[1]);
  }
  return graphNodeIndex.get(osmId);
}
let roadSegments = 0;
for (const w of hwWays) {
  if (!DRIVABLE.has(w.hw) || !w.nodes.length) continue;
  const nameIdx = (() => {
    const nm = w.name || 'Road';
    if (!graphNameIndex.has(nm)) { graphNameIndex.set(nm, graphNames.length); graphNames.push(nm); }
    return graphNameIndex.get(nm);
  })();
  let start = 0;
  for (let i = 1; i < w.nodes.length; i++) {
    const isEnd = i === w.nodes.length - 1;
    const isJunction = (nodeRefCount.get(w.nodes[i]) || 0) > 1;
    if (!isEnd && !isJunction) continue;
    const a = w.nodes[start], b = w.nodes[i];
    if (a === b) { start = i; continue; }
    const ia = gNode(a), ib = gNode(b);
    const inner = [];
    for (let k = start + 1; k < i; k++) {
      const p = nodePos.get(w.nodes[k]);
      if (p) inner.push(p[0], p[1]);
    }
    graphLinks.push([ia, ib, nameIdx, w.width, w.width >= 16 ? 4 : 2, w.dir, inner]);
    roadSegments++;
    start = i;
  }
}
const roadGraph = { nodes: graphNodes, links: graphLinks, names: graphNames };

// ---------------------------------------------------------------------------
// 3. Land rectangle + grid blocks (curb islands) + parks / water
// ---------------------------------------------------------------------------
const bMinX = Math.min(...buildings.map((b) => b.minX));
const bMaxX = Math.max(...buildings.map((b) => b.maxX));
const bMinZ = Math.min(...buildings.map((b) => b.minZ));
const bMaxZ = Math.max(...buildings.map((b) => b.maxZ));
const landMinX = Math.floor(Math.min(bMinX, avenues[0].x) - 70);
const landMaxX = Math.ceil(Math.max(bMaxX, avenues[avenues.length - 1].x) + 70);
const landMinZ = Math.floor(Math.min(bMinZ, streets[0].z) - 70);
const landMaxZ = Math.ceil(Math.max(bMaxZ, streets[streets.length - 1].z) + 70);
const landRect = [landMinX, landMinZ, landMaxX, landMinZ, landMaxX, landMaxZ, landMinX, landMaxZ];

const SW = 4.6;
const blocks = [];
for (let i = 0; i + 1 < avenues.length; i++) {
  for (let j = 0; j + 1 < streets.length; j++) {
    const a = avenues[i], b = avenues[i + 1];
    const s = streets[j], t = streets[j + 1];
    const x0 = r1(a.x + a._width / 2 + SW);
    const x1 = r1(b.x - b._width / 2 - SW);
    const z0 = r1(s.z + s._width / 2 + SW);
    const z1 = r1(t.z - t._width / 2 - SW);
    if (x1 - x0 < 16 || z1 - z0 < 16) continue;
    const flat = [x0, z0, x1, z0, x1, z1, x0, z1];
    blocks.push([flat, [[r1(x0 + 2.5), r1(x1 - 2.5), r1(z0 + 2.5), r1(z1 - 2.5)]], 0, '', 1, null]);
  }
}

const areas = osm.areas || [];
const parks = [];
const water = [];
for (const a of areas) {
  const tags = a.tags || {};
  if (!a.geometry || a.geometry.length < 4) continue;
  let ring = a.geometry.map((p) => [r1(px(p.lon)), r1(pz(p.lat))]);
  if (ring.length > 1 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]) ring.pop();
  if (ring.length < 3) continue;
  const area = Math.abs(ringArea(ring));
  if (area < 150) continue;
  const flat = [];
  for (const p of ring) flat.push(p[0], p[1]);
  const isWater = tags.natural === 'water' || tags.waterway || tags.water;
  const GREEN_LEISURE = new Set(['park', 'garden', 'playground', 'pitch', 'stadium', 'recreation_ground', 'sports_centre']);
  const GREEN_LANDUSE = new Set(['grass', 'forest', 'recreation_ground', 'meadow', 'village_green']);
  const GREEN_NATURAL = new Set(['wood', 'scrub', 'grassland']);
  const isGreen = (tags.leisure && GREEN_LEISURE.has(tags.leisure))
    || (tags.landuse && GREEN_LANDUSE.has(tags.landuse))
    || (tags.natural && GREEN_NATURAL.has(tags.natural));
  if (isWater) {
    water.push({ name: tags.name || 'Water', rings: [flat], area: Math.round(area) });
  } else if (isGreen) {
    parks.push({
      name: tags.name || (tags.leisure === 'playground' ? 'Playground' : tags.landuse === 'grass' ? 'Green Field' : 'Park'),
      cat: tags.leisure || tags.landuse || tags.natural || 'park',
      acres: Math.round((area / 4046.86) * 10) / 10,
      rings: [flat],
      area: Math.round(area)
    });
  }
}

// Landmark positions (real projected coordinates from OSM / known Dhaka coordinates)
const LM = {
  'Central Shaheed Minar': { x: 0, z: 0, w: 26, d: 24, h: 18 },
  'Curzon Hall': { x: 733, z: -20, w: 64, d: 40, h: 18 },
  'TSC · Teacher-Student Centre': { x: 104, z: -488, w: 44, d: 30, h: 12 },
  'Ramna Park': { x: 420, z: -500, w: 200, d: 160, h: 6 },
  'Suhrawardy Udyan': { x: 560, z: -760, w: 220, d: 170, h: 6 },
  'Dhaka University': { x: 60, z: -330, w: 120, d: 90, h: 10 },
  'Shahbagh': { x: 150, z: -560, w: 40, d: 40, h: 8 },
  'Nilkhet': { x: -860, z: -590, w: 40, d: 40, h: 8 },
  'Palashi': { x: -520, z: 170, w: 40, d: 40, h: 8 },
  'BUET': { x: -300, z: 60, w: 120, d: 100, h: 10 },
  'Dhaka Medical College': { x: 480, z: 260, w: 120, d: 100, h: 10 }
};

// Dhaka street trees: from OSM parks + along real OSM roads (kept clear of buildings)
const trees = [];
const seenTree = new Set();
function addTree(x, z) {
  const k = `${Math.round(x / 3)},${Math.round(z / 3)}`;
  if (seenTree.has(k)) return;
  if (x < landMinX + 10 || x > landMaxX - 10 || z < landMinZ + 10 || z > landMaxZ - 10) return;
  if (buildingNear(x, z, 3)) return;
  if (inReserve(x, z)) return;
  seenTree.add(k);
  trees.push(r1(x), r1(z));
}
let seed = 1234567;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
// Park trees
for (const pk of parks) {
  const ring = [];
  for (let i = 0; i < pk.rings[0].length; i += 2) ring.push([pk.rings[0][i], pk.rings[0][i + 1]]);
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const spacing = pk.area > 5000 ? 11 : 8;
  for (let x = x0 + 4; x < x1; x += spacing) {
    for (let z = z0 + 4; z < z1; z += spacing) {
      if (trees.length > 9000) break;
      const tx = x + (rand() - 0.5) * spacing * 0.7;
      const tz = z + (rand() - 0.5) * spacing * 0.7;
      if (pointInRing(tx, tz, ring)) addTree(tx, tz);
    }
  }
}
// Street trees along drivable OSM roads
for (const w of hwWays) {
  if (!['secondary', 'tertiary', 'residential', 'unclassified', 'living_street'].includes(w.hw)) continue;
  for (let i = 0; i + 1 < w.pts.length; i++) {
    const [ax, az] = w.pts[i];
    const [bx, bz] = w.pts[i + 1];
    const L = Math.hypot(bx - ax, bz - az);
    if (L < 8) continue;
    const nx = -(bz - az) / L, nz = (bx - ax) / L;
    for (let s = 9; s < L - 6; s += 26) {
      const t = s / L;
      const x = ax + (bx - ax) * t, z = az + (bz - az) * t;
      const off = w.width / 2 + 3.6;
      addTree(x + nx * off, z + nz * off);
      addTree(x - nx * off, z - nz * off);
    }
  }
}

// ---------------------------------------------------------------------------
// 4. Write outputs
// ---------------------------------------------------------------------------
await fs.mkdir(OUT_DIR, { recursive: true });

const GEO = {
  version: 1,
  frame: { bearingDeg: 0, origin: 'Central Shaheed Minar, Dhaka', units: 'm', cutZ: landMinZ, strip: 20, sidewalk: SW },
  manhattan: landRect,
  upperManhattan: landRect,
  innerShore: landRect,
  islands: {},
  boroughs: {},
  streets: streets.map(({ _width, ...s }) => s),
  streetNames: Object.fromEntries(streets.map((s) => [s.n, s.name])),
  avenues: avenues.map(({ _width, ...a }) => a),
  broadway: [],
  plazas: [],
  roads: roadsOut,
  roadGraph,
  blocks,
  parks: parks.map((p) => ({ name: p.name, cat: p.cat, acres: p.acres, rings: p.rings })),
  water: water.map((w) => ({ name: w.name, rings: w.rings })),
  centralPark: { bounds: { minX: 9000, maxX: 9010, minZ: 9000, maxZ: 9010 }, outline: [], water: [], lawns: [], drives: [], paths: [], sites: [] },
  piers: [],
  bridges: {},
  landmarks: LM,
  points: { castleClinton: [9000, 9000], whitehallTerminal: [9100, 9000], peterMinuitPlaza: [9200, 9000] }
};

const META = {
  source: osm.meta?.source || 'OpenStreetMap (ODbL)',
  bbox: osm.meta?.bbox,
  origin: { lat: originLat, lon: originLon, label: 'Central Shaheed Minar, Dhaka University' },
  worldBounds: { minX: landMinX, maxX: landMaxX, minZ: landMinZ, maxZ: landMaxZ },
  buildings: buildings.length,
  buildingPolygons: buildings.reduce((s, b) => s + b.polygons.length, 0),
  buildingVertices: buildings.reduce((s, b) => s + b.polygons.reduce((q, p) => q + p.outer.length, 0), 0),
  roadWays: hwWays.length,
  roadGraphNodes: graphNodes.length / 2,
  roadGraphLinks: graphLinks.length,
  roadSegments,
  namedRoads: roadsOut.length,
  avenues: avenues.length,
  streets: streets.length,
  blocks: blocks.length,
  parks: parks.length,
  waterBodies: water.length,
  trees: trees.length / 2,
  landmarks: Object.keys(LM).length,
  skippedSmallBuildings: skippedSmall,
  avenueLabels: avenues.map((a) => ({ x: a.x, name: a.label })),
  streetLabels: streets.map((s) => ({ z: s.z, name: s.name }))
};

const writeVar = (name, value) =>
  `// Generated by tools/build-dhaka-geodata.mjs from real OpenStreetMap data (tools/dhaka-osm.json).\n// Do not edit by hand — re-run: node tools/fetch-dhaka-osm.mjs && node tools/build-dhaka-geodata.mjs\nconst ${name} = ${JSON.stringify(value)};\nexport { ${name} };\n`;

await fs.writeFile(path.join(OUT_DIR, 'dhaka-geodata.js'), writeVar('GEO', GEO));
await fs.writeFile(path.join(OUT_DIR, 'dhaka-buildings.js'), writeVar('DHAKA_BUILDINGS', buildings));
await fs.writeFile(path.join(OUT_DIR, 'dhaka-trees.js'), writeVar('DHAKA_TREES', trees));
await fs.writeFile(path.join(OUT_DIR, 'dhaka-meta.json'), JSON.stringify(META, null, 2));

console.log('[dhaka] origin', originLat.toFixed(6), originLon.toFixed(6));
console.log('[dhaka] world bounds', META.worldBounds);
console.log(`[dhaka] buildings=${META.buildings} (vertices ${META.buildingVertices}) roadWays=${META.roadWays} graphLinks=${META.roadGraphLinks} avenues=${META.avenues} streets=${META.streets} blocks=${META.blocks} parks=${META.parks} water=${META.waterBodies} trees=${META.trees}`);
console.log('[dhaka] avenues:', META.avenueLabels.map((a) => `${a.x}:${a.name}`).join(' | '));
console.log('[dhaka] streets:', META.streetLabels.map((s) => `${s.z}:${s.name}`).join(' | '));
for (const f of ['dhaka-geodata.js', 'dhaka-buildings.js', 'dhaka-trees.js']) {
  const st = await fs.stat(path.join(OUT_DIR, f));
  console.log(`[dhaka] wrote ${f} ${(st.size / 1024).toFixed(0)} KB`);
}
