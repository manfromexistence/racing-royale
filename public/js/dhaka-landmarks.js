// Dhaka flagship landmarks — lightweight instanced / merged procedural geometry.
// Hero: Central Shaheed Minar (auto-loads /models/dhaka/shaheed-minar.glb if present,
// otherwise renders an accurate architectural 3D monument). Also builds Jatiya
// Sangsad Bhaban, Hatirjheel illuminated curved overpass and Curzon Hall arches.

import * as THREE from 'three/webgpu';
import { availableDhakaModels } from './dhaka-vehicles.js';

const mat = (opts) => new THREE.MeshStandardNodeMaterial({ roughness: 0.82, metalness: 0.04, ...opts });
const basic = (opts) => new THREE.MeshBasicNodeMaterial(opts);

function box(parent, geo, material, x, y, z, sx, sy, sz, ry = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.rotation.y = ry;
  parent.add(m);
  return m;
}

/** Place a set of identical boxes as one InstancedMesh (one draw call). */
function instancedBoxes(parent, material, entries) {
  const geo = new THREE.BoxGeometry(1, 1, 1);
  geo.translate(0, 0.5, 0);
  const inst = new THREE.InstancedMesh(geo, material, Math.max(1, entries.length));
  const dummy = new THREE.Object3D();
  entries.forEach((e, i) => {
    dummy.position.set(e.x, e.y, e.z);
    dummy.rotation.set(e.rx || 0, e.ry || 0, e.rz || 0);
    dummy.scale.set(e.w, e.h, e.d);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  });
  inst.instanceMatrix.needsUpdate = true;
  parent.add(inst);
  return inst;
}

// -----------------------------------------------------------------------------
// Central Shaheed Minar — white marble stepped plaza, central bent column frame,
// 4 symmetrical flanking vertical frames and the glowing crimson sun disc.
// -----------------------------------------------------------------------------
function buildShaheedMinar() {
  const g = new THREE.Group();
  g.name = 'Central Shaheed Minar';

  const marble = mat({ color: 0xf4f1e8, roughness: 0.45, metalness: 0.04 });
  const marbleShade = mat({ color: 0xded9cd, roughness: 0.6 });
  const crimson = basic({ color: 0xd9142b });
  const crimsonGlow = basic({ color: 0xff2e45, transparent: true, opacity: 0.32 });
  const green = mat({ color: 0x0f8a4b, roughness: 0.7 });
  const redAccent = mat({ color: 0xc41e32, roughness: 0.65 });

  const unit = new THREE.BoxGeometry(1, 1, 1);
  unit.translate(0, 0.5, 0);

  // Wide stepped white marble plaza (5 broad steps on all sides, rising 1.4 m).
  const steps = [];
  for (let i = 0; i < 5; i++) {
    const inset = i * 2.4;
    steps.push({ x: 0, y: i * 0.28, z: 0, w: 46 - inset * 2, h: 0.28, d: 36 - inset * 2 });
  }
  const plazaSteps = new THREE.InstancedMesh(unit, marble, steps.length);
  const dummy = new THREE.Object3D();
  steps.forEach((s, i) => {
    dummy.position.set(s.x, s.y, s.z);
    dummy.scale.set(s.w, s.h, s.d);
    dummy.updateMatrix();
    plazaSteps.setMatrixAt(i, dummy.matrix);
  });
  plazaSteps.instanceMatrix.needsUpdate = true;
  g.add(plazaSteps);

  // Step edge trims (subtle shadow lines) + plinth under the monument.
  box(g, unit, marbleShade, 0, 1.4, -1.5, 26, 0.35, 16);
  box(g, unit, marble, 0, 1.75, -1.5, 22, 0.25, 12);

  // Large glowing crimson sun disc behind the central pillar.
  const disc = new THREE.Mesh(new THREE.CircleGeometry(4.4, 40), crimson);
  disc.position.set(0, 9.4, -3.6);
  g.add(disc);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(5.3, 40), crimsonGlow);
  halo.position.set(0, 9.4, -3.68);
  g.add(halo);

  // Iconic central bent white column frame: two tall columns that curve inward
  // near the top, joined by a smooth arch. Built from tapered box segments.
  const bent = [];
  const segs = 10;
  for (const side of [-1, 1]) {
    for (let i = 0; i < segs; i++) {
      const t = i / (segs - 1);
      const y = 2.0 + t * 14.0;
      const bend = t > 0.62 ? Math.pow((t - 0.62) / 0.38, 2) * 2.35 : 0;
      const x = side * (4.2 - bend);
      const tilt = t > 0.62 ? -side * 0.35 * ((t - 0.62) / 0.38) : 0;
      bent.push({ x, y, z: 0, w: 0.95, h: 1.55, d: 0.95, rz: tilt });
    }
  }
  // Top connecting arch keystone between the bent column tips.
  for (let i = -3; i <= 3; i++) {
    const t = 1 - Math.abs(i) / 3;
    bent.push({ x: i * 0.62, y: 16.9 + t * 0.75, z: 0, w: 0.72, h: 0.9, d: 0.95 });
  }
  instancedBoxes(g, marble, bent);

  // Four smaller symmetrical vertical white frames (2 left, 2 right).
  const frames = [];
  const frameSpecs = [
    { x: -9.2, h: 10.4 }, { x: 9.2, h: 10.4 },
    { x: -14.0, h: 7.8 }, { x: 14.0, h: 7.8 }
  ];
  for (const f of frameSpecs) {
    for (const side of [-1, 1]) {
      frames.push({ x: f.x + side * 1.25, y: 1.9, z: -0.4, w: 0.62, h: f.h, d: 0.62 });
    }
    // Cross lintel giving each pair a distinct "frame" silhouette.
    frames.push({ x: f.x, y: 1.9 + f.h, z: -0.4, w: 3.15, h: 0.55, d: 0.72 });
  }
  instancedBoxes(g, marble, frames);

  // Crimson / green floral tributes at the base of the central monument.
  const wreaths = [];
  for (let i = -3; i <= 3; i++) {
    wreaths.push({ x: i * 1.65, y: 2.02, z: 3.1, w: 1.35, h: 0.22, d: 0.9 });
  }
  instancedBoxes(g, redAccent, wreaths);
  box(g, unit, green, 0, 2.04, 4.25, 10.5, 0.18, 0.45);
  box(g, unit, marble, -20.5, 1.9, 5.5, 1.2, 2.2, 1.2);
  box(g, unit, marble, 20.5, 1.9, 5.5, 1.2, 2.2, 1.2);

  return g;
}

// -----------------------------------------------------------------------------
// Jatiya Sangsad Bhaban — Louis Kahn's brutalist geometric concrete facade.
// -----------------------------------------------------------------------------
function buildSangsadBhaban() {
  const g = new THREE.Group();
  g.name = 'Jatiya Sangsad Bhaban';

  const concrete = mat({ color: 0xc6c0b4, roughness: 0.92 });
  const concreteDark = mat({ color: 0x9c968a, roughness: 0.95 });
  const glass = mat({ color: 0x1b2a36, roughness: 0.2, metalness: 0.45 });
  const water = mat({ color: 0x285a68, roughness: 0.22, metalness: 0.2 });
  const unit = new THREE.BoxGeometry(1, 1, 1);
  unit.translate(0, 0.5, 0);

  // Reflecting artificial lake around the parliament complex.
  box(g, unit, water, 0, 0.06, 0, 118, 0.12, 96);
  box(g, unit, concreteDark, 0, 0.2, 0, 86, 0.3, 64);

  // Central octagonal assembly chamber with triangular / circular facade cutouts.
  const oct = new THREE.CylinderGeometry(19, 20, 27, 8);
  const main = new THREE.Mesh(oct, concrete);
  main.position.set(0, 0.35, 0);
  main.rotation.y = Math.PI / 8;
  g.add(main);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(16.5, 19, 6, 8), concreteDark);
  crown.position.set(0, 27.35, 0);
  crown.rotation.y = Math.PI / 8;
  g.add(crown);

  // Signature giant triangular concrete fins and round window openings.
  const fins = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    fins.push({ x: Math.cos(a) * 20.5, y: 0.35, z: Math.sin(a) * 20.5, w: 2.4, h: 25, d: 3.2, ry: -a });
  }
  instancedBoxes(g, concrete, fins);

  const circleGeo = new THREE.CircleGeometry(3.2, 24);
  const darkDisc = basic({ color: 0x17222c });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const disc = new THREE.Mesh(circleGeo, darkDisc);
    disc.position.set(Math.cos(a) * 18.4, 15, Math.sin(a) * 18.4);
    disc.lookAt(Math.cos(a) * 60, 15, Math.sin(a) * 60);
    g.add(disc);
  }

  // Four corner hostel / secretariat blocks with deep geometric window recesses.
  const masses = [];
  const recesses = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = sx * 33, bz = sz * 24;
      masses.push({ x: bx, y: 0.35, z: bz, w: 18, h: 22, d: 15 });
      for (let row = 0; row < 4; row++) {
        recesses.push({ x: bx, y: 3.5 + row * 4.5, z: bz - sz * 7.6, w: 14, h: 2.1, d: 0.35 });
      }
    }
  }
  instancedBoxes(g, concrete, masses);
  instancedBoxes(g, glass, recesses);

  // Connecting brutalist corridors and the iconic corner geometric towers.
  box(g, unit, concreteDark, 0, 0.35, -24, 52, 12, 7);
  box(g, unit, concreteDark, 0, 0.35, 24, 52, 12, 7);
  box(g, unit, concrete, -38, 0.35, 0, 6, 19, 40);
  box(g, unit, concrete, 38, 0.35, 0, 6, 19, 40);
  return g;
}

// -----------------------------------------------------------------------------
// Hatirjheel — curved illuminated overpass bridge above the lake.
// -----------------------------------------------------------------------------
function buildHatirjheel() {
  const g = new THREE.Group();
  g.name = 'Hatirjheel';

  const deckMat = mat({ color: 0x8e9296, roughness: 0.88 });
  const railMat = mat({ color: 0xe6e4dc, roughness: 0.6 });
  const lampMat = basic({ color: 0xffe6a3 });
  const waterMat = mat({ color: 0x1b5568, roughness: 0.25, metalness: 0.25 });
  const unit = new THREE.BoxGeometry(1, 1, 1);
  unit.translate(0, 0.5, 0);

  box(g, unit, waterMat, 0, 0.04, 0, 130, 0.08, 92);

  // Curved deck built from 22 short segments along a gentle S-curve.
  const deck = [], rails = [], lamps = [], piers = [];
  const N = 22;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const x = -56 + t * 112;
    const z = Math.sin(t * Math.PI * 1.35) * 14 - 6;
    const ry = -Math.atan2(Math.cos(t * Math.PI * 1.35) * 14 * Math.PI * 1.35, 112);
    deck.push({ x, y: 5.4, z, w: 5.7, h: 0.55, d: 9.5, ry });
    for (const side of [-1, 1]) {
      const ox = Math.cos(ry) * side * 2.8;
      const oz = -Math.sin(ry) * side * 2.8;
      rails.push({ x: x + ox, y: 5.95, z: z + oz, w: 0.35, h: 1.0, d: 9.5, ry });
      if (i % 3 === 0) {
        lamps.push({ x: x + ox, y: 6.95, z: z + oz, w: 0.22, h: 3.2, d: 0.22 });
        lamps.push({ x: x + ox, y: 10.15, z: z + oz, w: 0.65, h: 0.3, d: 0.65 });
      }
    }
    if (i % 4 === 0) piers.push({ x, y: 0, z, w: 2.1, h: 5.4, d: 2.1 });
  }
  instancedBoxes(g, deckMat, deck);
  instancedBoxes(g, railMat, rails);
  instancedBoxes(g, lampMat, lamps);
  instancedBoxes(g, railMat, piers);

  // Approach ramps at both ends.
  box(g, unit, deckMat, -64, 2.7, -6, 17, 0.55, 9.5, 0.3);
  box(g, unit, deckMat, 64, 2.7, 9, 17, 0.55, 9.5, -0.3);
  return g;
}

// -----------------------------------------------------------------------------
// Curzon Hall — Dhaka University's red-brick Mughal-revival arches & domes.
// -----------------------------------------------------------------------------
function buildCurzonHall() {
  const g = new THREE.Group();
  g.name = 'Curzon Hall';

  const brick = mat({ color: 0x9c4431, roughness: 0.92 });
  const brickDark = mat({ color: 0x7d3324, roughness: 0.95 });
  const stone = mat({ color: 0xe2d6c0, roughness: 0.78 });
  const archDark = basic({ color: 0x2b1d18 });
  const unit = new THREE.BoxGeometry(1, 1, 1);
  unit.translate(0, 0.5, 0);

  // Main plinth + two-storey symmetric red brick wings.
  box(g, unit, stone, 0, 0, 0, 62, 0.75, 34);
  box(g, unit, brick, 0, 0.75, 0, 56, 13.5, 26);
  box(g, unit, stone, 0, 14.25, 0, 58, 0.65, 28);
  box(g, unit, brick, 0, 14.9, 0, 44, 6.5, 20);

  // Arched Mughal colonnade along both long facades (instanced piers + arches).
  const piers = [], arches = [], recesses = [];
  for (const side of [-1, 1]) {
    for (let i = -4; i <= 4; i++) {
      const x = i * 6.2;
      const z = side * 13.2;
      piers.push({ x: x - 2.6, y: 0.75, z, w: 1.15, h: 8.2, d: 1.1 });
      piers.push({ x: x + 2.6, y: 0.75, z, w: 1.15, h: 8.2, d: 1.1 });
      arches.push({ x, y: 8.95, z, w: 6.3, h: 0.85, d: 1.25 });
      recesses.push({ x, y: 0.78, z: side * 12.8, w: 4.1, h: 7.6, d: 0.25 });
    }
  }
  instancedBoxes(g, stone, piers);
  instancedBoxes(g, stone, arches);
  instancedBoxes(g, archDark, recesses);

  // Corner octagonal turrets with onion domes and finials.
  const domeGeo = new THREE.SphereGeometry(3.2, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const tx = sx * 27, tz = sz * 14;
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.4, 21, 8), brickDark);
      tower.position.set(tx, 10.5, tz);
      g.add(tower);
      const dome = new THREE.Mesh(domeGeo, stone);
      dome.position.set(tx, 21, tz);
      g.add(dome);
      box(g, unit, stone, tx, 24.2, tz, 0.35, 2.2, 0.35);
    }
  }
  // Central Mughal dome.
  const mainDome = new THREE.Mesh(new THREE.SphereGeometry(5.0, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), stone);
  mainDome.position.set(0, 21.4, 0);
  g.add(mainDome);
  box(g, unit, stone, 0, 26.2, 0, 0.45, 3.0, 0.45);
  return g;
}

/** Try to load a custom GLB for Shaheed Minar; otherwise use the procedural one. */
export async function createShaheedMinar(scene, opts = {}) {
  const { position = { x: 88, z: 88 }, modelUrl = '/models/dhaka/shaheed-minar.glb', fallback = null, onLoad } = opts;
  // Optional GLB override: load only when listed in the model manifest (no 404s).
  // Otherwise keep the already-placed procedural monument (no duplicate geometry).
  try {
    const name = String(modelUrl).split('/').pop();
    if (!(await availableDhakaModels()).has(name)) return fallback;
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
    const gltf = await new GLTFLoader().loadAsync(modelUrl);
    const root = gltf.scene;
    const b = new THREE.Box3().setFromObject(root);
    const size = b.getSize(new THREE.Vector3());
    const scale = 18 / Math.max(1, Math.max(size.x, size.y, size.z));
    root.scale.setScalar(scale);
    const b2 = new THREE.Box3().setFromObject(root);
    const c = b2.getCenter(new THREE.Vector3());
    root.position.set(position.x - c.x, -b2.min.y, position.z - c.z);
    root.rotation.y = Math.PI; // stepped front & sun disc face the spawn avenue on z = 0
    if (fallback) scene.remove(fallback);
    scene.add(root);
    onLoad?.(modelUrl);
    return root;
  } catch {
    return fallback;
  }
}

export { buildShaheedMinar, buildSangsadBhaban, buildHatirjheel, buildCurzonHall };

export function buildDhakaLandmarks(scene, cfg = {}) {
  const lm = cfg.landmarks || {};
  const placed = [];
  const add = (obj, x, z) => {
    obj.position.set(x, 0, z);
    scene.add(obj);
    placed.push(obj);
    return obj;
  };
  const hero = add(buildShaheedMinar(), lm.shaheedMinar?.x ?? 88, lm.shaheedMinar?.z ?? 88);
  hero.rotation.y = Math.PI; // plaza steps & crimson sun face the spawn avenue on z = 0
  add(buildSangsadBhaban(), lm.sangsadBhaban?.x ?? 616, lm.sangsadBhaban?.z ?? 88);
  add(buildHatirjheel(), lm.hatirjheel?.x ?? -88, lm.hatirjheel?.z ?? 616);
  add(buildCurzonHall(), lm.curzonHall?.x ?? -88, lm.curzonHall?.z ?? -88);
  return { hero, placed, maybeLoadShaheedMinar: () => createShaheedMinar(scene, {
    position: { x: lm.shaheedMinar?.x ?? 88, z: lm.shaheedMinar?.z ?? 88 },
    modelUrl: lm.shaheedMinar?.model || '/models/dhaka/shaheed-minar.glb',
    fallback: hero
  }) };
}
