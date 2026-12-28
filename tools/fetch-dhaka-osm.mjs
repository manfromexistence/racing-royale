// Fetch real OpenStreetMap data for Central Dhaka (Shaheed Minar / Dhaka University /
// Shahbagh / Nilkhet / TSC / Ramna / Hatirjheel edge) via the Overpass API.
// Output: tools/dhaka-osm.json (raw OSM elements with geometry).
//
// Usage: node tools/fetch-dhaka-osm.mjs [south west north east]
// Default bbox: 23.7170, 90.3847, 23.7374, 90.4047 (~2.2 km x 2.0 km around 23.7272 N, 90.3947 E)

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, 'dhaka-osm.json');
const [south, west, north, east] = (process.argv.slice(2).length === 4
  ? process.argv.slice(2)
  : ['23.7170', '90.3847', '23.7374', '90.4047']).map(Number);
const bbox = `${south},${west},${north},${east}`;
const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
];

const QUERIES = {
  buildings: `[out:json][timeout:120];(way["building"](${bbox});relation["building"](${bbox}););out geom;`,
  highways: `[out:json][timeout:120];(way["highway"~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|living_street|service|pedestrian|footway|path|steps)$"](${bbox}););out geom;`,
  areas: `[out:json][timeout:120];(way["leisure"~"^(park|garden|playground|pitch|stadium)$"](${bbox});way["landuse"~"^(grass|forest|recreation_ground|residential|commercial|retail|industrial|institutional)$"](${bbox});way["natural"~"^(water|wood|scrub)$"](${bbox});way["waterway"~"^(river|canal|stream)$"](${bbox});relation["natural"="water"](${bbox}););out geom;`
};

async function overpass(query) {
  let lastErr;
  for (const url of ENDPOINTS) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'RacingRoyaleWorldEdition/1.0 (local dev; Dhaka OSM map build)'
        },
        body: new URLSearchParams({ data: query })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      return json.elements || [];
    } catch (err) {
      lastErr = err;
      console.warn(`[overpass] ${url} failed: ${err.message}`);
    }
  }
  throw lastErr;
}

const out = {
  meta: {
    source: 'OpenStreetMap via Overpass API (ODbL 1.0)',
    bbox: { south, west, north, east },
    origin: { lat: 23.7272, lon: 90.3947, label: 'Central Shaheed Minar · Dhaka University' },
    fetchedAt: new Date().toISOString()
  },
  buildings: [], highways: [], areas: []
};

for (const [key, q] of Object.entries(QUERIES)) {
  process.stdout.write(`[osm] fetching ${key} ... `);
  const els = await overpass(q);
  out[key] = els;
  console.log(`${els.length} elements`);
}

await fs.writeFile(OUT, JSON.stringify(out));
const stat = await fs.stat(OUT);
console.log(`[osm] wrote ${OUT} (${(stat.size / 1024 / 1024).toFixed(2)} MB)`);
console.log(`[osm] buildings=${out.buildings.length} highways=${out.highways.length} areas=${out.areas.length}`);
