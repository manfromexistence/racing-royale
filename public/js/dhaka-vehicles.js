// Bangladeshi vehicles for Slop Dhaka: CC0 Cycle Rickshaw GLB + procedural
// high-detail Dhaka Green CNG Auto-Rickshaw (with optional cng.glb override).
// All models are normalized to +Z forward, Y up, wheels on y = 0.

import * as THREE from 'three/webgpu';

const mat = (opts) => new THREE.MeshStandardNodeMaterial({ roughness: 0.72, metalness: 0.12, ...opts });
const basic = (opts) => new THREE.MeshBasicNodeMaterial(opts);

function addBox(parent, geo, material, x, y, z, sx, sy, sz, ry = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.rotation.y = ry;
  parent.add(m);
  return m;
}

function wheel(parent, x, radius, width, z, tireMat, rimMat) {
  const pivot = new THREE.Group();
  pivot.position.set(x, radius, z);
  // Rounded tyre (torus) + alloy rim + hub, all spinning about the X axle.
  const tire = new THREE.Mesh(new THREE.TorusGeometry(radius - width * 0.42, width * 0.46, 8, 20), tireMat);
  tire.rotation.y = Math.PI / 2;
  pivot.add(tire);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, width * 0.62, 16), rimMat);
  rim.rotation.z = Math.PI / 2;
  pivot.add(rim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.2, radius * 0.2, width * 0.9, 10), chromeHubMat);
  hub.rotation.z = Math.PI / 2;
  pivot.add(hub);
  for (let i = 0; i < 5; i++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(width * 0.66, radius * 1.08, radius * 0.11), rimMat);
    spoke.rotation.x = (i / 5) * Math.PI;
    pivot.add(spoke);
  }
  parent.add(pivot);
  return pivot;
}
const chromeHubMat = mat({ color: 0x9aa2a8, roughness: 0.32, metalness: 0.8 });

function extrudeProfile(shape, depth, bevel = 0.05, bevelSegments = 3) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments, curveSegments: 10, steps: 1
  });
  geo.translate(0, 0, -depth / 2);
  geo.rotateY(-Math.PI / 2); // profile x -> world z (length), profile y -> world y, extrusion -> world x (width)
  geo.computeVertexNormals();
  return geo;
}

function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// -----------------------------------------------------------------------------
// Procedural green CNG auto-rickshaw (Dhaka classic), ~2.6 m long, +Z forward.
// Smooth curved extruded monocoque body, yellow canopy, rounded wheels, chrome
// safety grille, windshield, headlamp & tail lamps (no blocky boxes).
// -----------------------------------------------------------------------------
export function createProceduralCNG() {
  const g = new THREE.Group();
  g.name = 'Dhaka Green CNG Auto-Rickshaw';

  const green = mat({ color: 0x0c5d34, roughness: 0.34, metalness: 0.38 });
  const greenDark = mat({ color: 0x083e23, roughness: 0.5, metalness: 0.25 });
  const yellow = mat({ color: 0xe9b71e, roughness: 0.36, metalness: 0.28 });
  const black = mat({ color: 0x16191b, roughness: 0.88, metalness: 0.04 });
  const chrome = mat({ color: 0xb8bfc4, roughness: 0.24, metalness: 0.78 });
  const glass = mat({ color: 0x1b3440, roughness: 0.12, metalness: 0.5, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
  const headlamp = basic({ color: 0xfff3c4 });
  const tail = basic({ color: 0xd6292b });
  const amber = basic({ color: 0xffa72b });

  // --- Smooth curved main body (side profile extruded across the width) ---
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-1.2, 0.34);
  bodyShape.lineTo(-1.27, 0.78);
  bodyShape.quadraticCurveTo(-1.3, 1.22, -1.05, 1.42);
  bodyShape.quadraticCurveTo(-0.78, 1.62, -0.32, 1.62);
  bodyShape.lineTo(0.14, 1.62);
  bodyShape.quadraticCurveTo(0.5, 1.58, 0.8, 1.2);
  bodyShape.quadraticCurveTo(1.0, 0.96, 1.2, 0.82);
  bodyShape.quadraticCurveTo(1.33, 0.72, 1.31, 0.52);
  bodyShape.quadraticCurveTo(1.26, 0.36, 1.04, 0.32);
  bodyShape.lineTo(-1.2, 0.34);
  const body = new THREE.Mesh(extrudeProfile(bodyShape, 1.04, 0.06, 4), green);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Lower dark-green sill / chassis skirt for visual grounding.
  const sill = new THREE.Mesh(extrudeProfile((() => {
    const s = new THREE.Shape();
    s.moveTo(-1.16, 0.28); s.lineTo(1.0, 0.28); s.quadraticCurveTo(1.14, 0.3, 1.14, 0.42);
    s.lineTo(-1.16, 0.42); s.closePath(); return s;
  })(), 1.14, 0.03, 2), greenDark);
  g.add(sill);

  // --- Yellow-trimmed canopy / roof (proud curved cap over the passenger cab) ---
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-1.14, 1.34);
  roofShape.quadraticCurveTo(-1.06, 1.68, -0.62, 1.74);
  roofShape.lineTo(0.1, 1.74);
  roofShape.quadraticCurveTo(0.46, 1.7, 0.68, 1.36);
  roofShape.lineTo(0.54, 1.28);
  roofShape.lineTo(-0.98, 1.28);
  roofShape.closePath();
  const roof = new THREE.Mesh(extrudeProfile(roofShape, 1.14, 0.04, 3), yellow);
  roof.castShadow = true;
  g.add(roof);

  // --- Glazing: raked front windshield, rear window & side passenger windows ---
  const windshieldGeo = new THREE.ShapeGeometry(roundedRectShape(0.94, 0.62, 0.12));
  const windshield = new THREE.Mesh(windshieldGeo, glass);
  windshield.position.set(0, 1.36, 0.7);
  windshield.rotation.x = -0.62;
  g.add(windshield);

  const rearWinGeo = new THREE.ShapeGeometry(roundedRectShape(0.88, 0.46, 0.1));
  const rearWin = new THREE.Mesh(rearWinGeo, glass);
  rearWin.position.set(0, 1.14, -1.275);
  rearWin.rotation.y = Math.PI;
  rearWin.rotation.x = 0.08;
  g.add(rearWin);

  const sideWinShape = roundedRectShape(1.0, 0.44, 0.12);
  for (const sx of [-0.612, 0.612]) {
    const win = new THREE.Mesh(new THREE.ShapeGeometry(sideWinShape), glass);
    win.rotation.y = Math.PI / 2;
    win.position.set(sx, 1.14, -0.42);
    g.add(win);
  }

  // Yellow windshield frame pillars (slim rounded tubes).
  for (const sx of [-0.52, 0.52]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.86, 10), yellow);
    pillar.position.set(sx, 1.33, 0.68);
    pillar.rotation.x = 0.52;
    g.add(pillar);
  }

  // --- Side metal safety grille: chrome bars in one InstancedMesh per side ---
  const barGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.62, 8);
  const barCount = 8 * 2;
  const bars = new THREE.InstancedMesh(barGeo, chrome, barCount);
  const dummy = new THREE.Object3D();
  let bi = 0;
  for (const sx of [-0.645, 0.645]) {
    for (let i = 0; i < 8; i++) {
      dummy.position.set(sx, 0.88, -1.02 + i * 0.17);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      bars.setMatrixAt(bi++, dummy.matrix);
    }
  }
  bars.instanceMatrix.needsUpdate = true;
  g.add(bars);
  // Horizontal grille rails (smooth tubes along Z).
  for (const sx of [-0.65, 0.65]) {
    for (const y of [0.6, 0.92, 1.2]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.24, 8), chrome);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(sx, y, -0.42);
      g.add(rail);
    }
  }

  // --- Front fork, handlebars, mudguard & single front wheel; two rear wheels ---
  const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.62, 10), chrome);
  fork.position.set(0, 0.68, 1.06);
  fork.rotation.x = 0.22;
  g.add(fork);
  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.74, 10), black);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 1.0, 1.0);
  g.add(handlebar);
  // Front mudguard (curved arc over the wheel).
  const frontGuard = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 6, 14, Math.PI * 0.85), yellow);
  frontGuard.rotation.y = Math.PI / 2;
  frontGuard.rotation.z = Math.PI * 0.08;
  frontGuard.position.set(0, 0.31, 1.02);
  g.add(frontGuard);

  const wheels = [
    wheel(g, 0, 0.31, 0.17, 1.02, black, chrome),
    wheel(g, -0.64, 0.31, 0.17, -0.9, black, chrome),
    wheel(g, 0.64, 0.31, 0.17, -0.9, black, chrome)
  ];
  // Rear mudguards.
  for (const sx of [-0.64, 0.64]) {
    const guard = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 6, 14, Math.PI * 0.75), yellow);
    guard.rotation.y = Math.PI / 2;
    guard.rotation.z = Math.PI * 0.12;
    guard.position.set(sx, 0.31, -0.9);
    g.add(guard);
  }

  // --- Front headlamp, indicators & rear tail lamps ---
  const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.1, 16), chrome);
  bezel.rotation.x = Math.PI / 2;
  bezel.position.set(0, 0.74, 1.29);
  g.add(bezel);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.05, 16), headlamp);
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, 0.74, 1.34);
  g.add(lens);
  for (const sx of [-0.46, 0.46]) {
    const ind = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), amber);
    ind.position.set(sx, 0.86, 1.18);
    g.add(ind);
    const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 12), tail);
    tl.rotation.x = Math.PI / 2;
    tl.position.set(sx, 0.8, -1.3);
    g.add(tl);
  }
  // Yellow route board on the rear roof.
  const board = new THREE.Mesh(extrudeProfile((() => {
    const s = new THREE.Shape();
    s.moveTo(-1.02, 1.52); s.lineTo(-0.52, 1.52); s.lineTo(-0.52, 1.72); s.lineTo(-1.02, 1.72); s.closePath(); return s;
  })(), 0.84, 0.02, 2), yellow);
  g.add(board);

  g.userData.wheels = wheels;
  return g;
}

// -----------------------------------------------------------------------------
// Procedural Bangladeshi cycle rickshaw fallback (~1.9 m long, +Z forward).
// -----------------------------------------------------------------------------
export function createProceduralRickshaw() {
  const g = new THREE.Group();
  g.name = 'Bangladeshi Cycle Rickshaw';

  const frame = mat({ color: 0x1e5aa8, roughness: 0.45, metalness: 0.35 });
  const hood = mat({ color: 0xd8332f, roughness: 0.75 });
  const hoodTrim = mat({ color: 0xf5c33a, roughness: 0.72 });
  const seatMat = mat({ color: 0x6a3c24, roughness: 0.85 });
  const black = mat({ color: 0x17191c, roughness: 0.88, metalness: 0.05 });
  const chrome = mat({ color: 0xb5bcc2, roughness: 0.3, metalness: 0.72 });
  const unit = new THREE.BoxGeometry(1, 1, 1);
  unit.translate(0, 0.5, 0);

  // Main chassis / rear axle frame.
  addBox(g, unit, frame, 0, 0.42, -0.22, 0.86, 0.08, 1.45);
  addBox(g, unit, frame, 0, 0.7, 0.55, 0.08, 0.62, 0.08); // front fork
  addBox(g, unit, chrome, 0, 0.98, 0.62, 0.56, 0.045, 0.045); // handlebars

  // Passenger seat + decorative backrest.
  addBox(g, unit, seatMat, 0, 0.62, -0.36, 0.92, 0.16, 0.7);
  addBox(g, unit, seatMat, 0, 0.82, -0.74, 0.92, 0.46, 0.1);

  // Iconic curved / striped canopy hood over rear passenger area.
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 1.02, 12, 1, true, 0, Math.PI), hood);
  canopy.rotation.z = Math.PI / 2;
  canopy.rotation.y = Math.PI / 2;
  canopy.position.set(0, 1.15, -0.38);
  g.add(canopy);
  for (const sx of [-0.49, 0.49]) {
    addBox(g, unit, hoodTrim, sx, 0.98, -0.38, 0.05, 0.55, 1.02);
    addBox(g, unit, frame, sx, 0.86, -0.38, 0.05, 0.05, 1.05);
  }
  // Decorative front hood arch & rear art panel.
  addBox(g, unit, hoodTrim, 0, 1.51, -0.38, 1.02, 0.07, 0.1);
  addBox(g, unit, hood, 0, 0.95, -0.92, 0.94, 0.42, 0.06);
  addBox(g, unit, hoodTrim, 0, 0.95, -0.95, 0.78, 0.26, 0.03);

  // Pedal crank and chain guard.
  addBox(g, unit, chrome, 0, 0.34, 0.16, 0.44, 0.04, 0.04, 0.4);
  addBox(g, unit, frame, 0.22, 0.36, 0.16, 0.04, 0.24, 0.04);

  const wheels = [
    wheel(g, 0, 0.34, 0.07, 0.62, black, chrome),
    wheel(g, -0.52, 0.34, 0.07, -0.58, black, chrome),
    wheel(g, 0.52, 0.34, 0.07, -0.58, black, chrome)
  ];
  // Mudguards over rear wheels.
  for (const sx of [-0.52, 0.52]) {
    addBox(g, unit, hoodTrim, sx, 0.72, -0.58, 0.11, 0.05, 0.62);
  }
  // Front lamp.
  addBox(g, unit, basic({ color: 0xfff1c2 }), 0, 0.92, 0.72, 0.12, 0.1, 0.06);

  g.userData.wheels = wheels;
  return g;
}

/** Normalize a loaded GLB: target horizontal length, +Z forward, minY = 0, centered X/Z. */
export function normalizeVehicleGLB(root, targetLength = 1.9, forwardZ = true) {
  const b = new THREE.Box3().setFromObject(root);
  const size = b.getSize(new THREE.Vector3());
  const horiz = Math.max(size.x, size.z, 0.001);
  const scale = targetLength / horiz;
  root.scale.multiplyScalar(scale);
  if (!forwardZ && size.x > size.z) root.rotation.y = Math.PI / 2;
  root.updateMatrixWorld(true);
  const b2 = new THREE.Box3().setFromObject(root);
  const c = b2.getCenter(new THREE.Vector3());
  root.position.set(root.position.x - c.x, root.position.y - b2.min.y, root.position.z - c.z);
  root.updateMatrixWorld(true);
  return root;
}

let manifestPromise = null;
/** Optional GLBs present in public/models/dhaka/ (refreshed by build-city-registry.py). */
export async function availableDhakaModels() {
  if (!manifestPromise) {
    const fetcher = globalThis.__nativeFetch || fetch;
    manifestPromise = fetcher('/models/dhaka/manifest.json')
      .then((r) => (r.ok ? r.json() : { models: [] }))
      .catch(() => ({ models: [] }));
  }
  const data = await manifestPromise;
  return new Set(data.models || []);
}

/** Load an optional GLB without emitting 404 errors; returns null if absent. */
export async function tryLoadGLB(url) {
  try {
    const name = String(url).split('/').pop();
    if (!(await availableDhakaModels()).has(name)) return null;
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
    const gltf = await new GLTFLoader().loadAsync(url);
    return gltf.scene;
  } catch {
    return null;
  }
}

/**
 * Build the Dhaka vehicle fleet. The CC0 rickshaw.glb is used as the primary
 * cycle rickshaw model with a procedural fallback; cng.glb is optional with a
 * high-detail procedural green CNG as an instant fallback.
 */
export async function createDhakaVehicleFactory(cfg = {}) {
  const rickUrl = cfg.rickshaw || '/models/dhaka/rickshaw.glb';
  const cngUrl = cfg.cng || '/models/dhaka/cng.glb';

  const glbRickshaw = await tryLoadGLB(rickUrl);
  const rickshawTemplate = glbRickshaw
    ? normalizeVehicleGLB(glbRickshaw, 1.9, true)
    : createProceduralRickshaw();

  const glbCNG = await tryLoadGLB(cngUrl);
  const cngTemplate = glbCNG
    ? normalizeVehicleGLB(glbCNG, 2.6, true)
    : createProceduralCNG();

  const make = (kind) => {
    const tpl = kind === 'cng' ? cngTemplate : rickshawTemplate;
    const clone = tpl.clone(true);
    clone.userData.kind = kind;
    if (kind === 'cng' && !glbCNG && clone.userData.wheels) {
      clone.userData.wheels = [...clone.userData.wheels];
    }
    return clone;
  };

  return {
    make,
    rickshawTemplate,
    cngTemplate,
    rickshawSource: glbRickshaw ? 'glb' : 'procedural',
    cngSource: glbCNG ? 'glb' : 'procedural',
    sources: { rickshaw: rickUrl, cng: cngUrl }
  };
}
