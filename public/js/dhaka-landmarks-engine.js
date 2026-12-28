// Dhaka landmarks & OSM parks/water built into the full NYC WebGPU engine.
// Uses real projected coordinates from public/cities/dhaka/dhaka-geodata.js.

import * as THREE from 'three/webgpu';
import { GEO } from '../cities/dhaka/dhaka-geodata.js';
import { buildShaheedMinar, buildCurzonHall } from './dhaka-landmarks.js';

function flatRingToShape(flat, holes = []) {
  const pts = [];
  for (let i = 0; i < flat.length; i += 2) pts.push(new THREE.Vector2(flat[i], -flat[i + 1]));
  const shape = new THREE.Shape(pts);
  for (const h of holes) {
    const hp = [];
    for (let i = 0; i < h.length; i += 2) hp.push(new THREE.Vector2(h[i], -h[i + 1]));
    if (hp.length >= 3) shape.holes.push(new THREE.Path(hp));
  }
  return shape;
}

export function buildDhakaLandmarks(scene) {
  const group = new THREE.Group();
  group.name = 'DhakaLandmarks';
  const colliders = [];

  // --- Central Shaheed Minar (hero landmark at the origin of the Dhaka frame) ---
  const lm = GEO.landmarks || {};
  const sm = lm['Central Shaheed Minar'] || { x: 0, z: 0 };
  const shaheed = buildShaheedMinar();
  shaheed.position.set(sm.x, 0, sm.z);
  shaheed.rotation.y = -Math.PI / 2; // stepped front faces the avenue west of the plaza
  group.add(shaheed);
  colliders.push({
    minX: sm.x - 8, maxX: sm.x + 8, minZ: sm.z - 20, maxZ: sm.z + 20,
    minY: 0, maxY: 18, color: 0xf4f1e8, landmark: 'Central Shaheed Minar'
  });

  // --- Curzon Hall (red-brick Mughal-revival arches & domes) ---
  const ch = lm['Curzon Hall'] || { x: 733, z: -20 };
  const curzon = buildCurzonHall();
  curzon.position.set(ch.x, 0, ch.z);
  curzon.rotation.y = -Math.PI / 2; // main facade faces the avenue to the west
  group.add(curzon);
  colliders.push({
    minX: ch.x - 18, maxX: ch.x + 18, minZ: ch.z - 32, maxZ: ch.z + 32,
    minY: 0, maxY: 20, color: 0x9c4431, landmark: 'Curzon Hall'
  });

  // --- Real OSM parks & water bodies (Ramna Park, Ramna Lake, Suhrawardy Udyan, DU fields, ponds) ---
  const waterMat = new THREE.MeshStandardNodeMaterial({ color: 0x2a6f7a, roughness: 0.16, metalness: 0.38 });
  for (const w of GEO.water || []) {
    for (const ring of w.rings || []) {
      if (ring.length < 6) continue;
      const geo = new THREE.ShapeGeometry(flatRingToShape(ring));
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, waterMat);
      mesh.position.y = 0.07;
      mesh.name = `DhakaWater_${w.name}`;
      group.add(mesh);
    }
  }

  const lawnPalette = [0x3f7a45, 0x356b3b, 0x4a854d, 0x2f6137];
  const lawnMats = lawnPalette.map((c) => new THREE.MeshStandardNodeMaterial({ color: c, roughness: 0.96 }));
  let pi = 0;
  for (const p of GEO.parks || []) {
    const outer = p.rings?.[0];
    if (!outer || outer.length < 6) continue;
    const geo = new THREE.ShapeGeometry(flatRingToShape(outer, p.rings.slice(1)));
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, lawnMats[pi % lawnMats.length]);
    mesh.position.y = 0.245;
    mesh.name = `DhakaPark_${p.name}`;
    group.add(mesh);
    pi++;
  }

  scene.add(group);
  return { group, colliders };
}
