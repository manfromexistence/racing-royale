// Generic multi-city district runtime for non-NYC cities.
//
// Builds a compact, fast procedural district from the imported Slop Cities
// city config (origin, places, districts, drive side), with WASM vehicle
// physics, persistent drift marks, pooled building-impact FX, engine audio,
// logo-free minimap and a city switcher. Entirely self-contained so switching
// cities can dispose all GPU resources and reload with ?city=<id>.

import * as THREE from 'three/webgpu';
import { initWasmPhysics } from './wasm-physics-bridge.js';
import { SkidMarks } from './skid-marks.js';
import { createSynthResources, createMotorVoice } from './audio-synthesis.js';
import { buildDhakaLandmarks } from './dhaka-landmarks.js';
import { createDhakaVehicleFactory } from './dhaka-vehicles.js';

const CELL = 176;
const ROAD_HALF = 11;
const LANE = 5.2;
const MPH_TO_MS = 0.44704;
const DEFAULT_CAP = 80 * MPH_TO_MS;

function mulberry32(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export async function initGenericCity(cityId, preloadedCity) {
  const container = document.getElementById('canvas-container');
  const loadingOverlay = document.getElementById('loading-overlay');
  const loadingStatus = document.getElementById('loading-status');
  const showStage = (msg) => { if (loadingStatus) loadingStatus.textContent = msg; };

  showStage(`Loading ${preloadedCity?.name || cityId}...`);
  const fetcher = globalThis.__nativeFetch || fetch;
  const city = preloadedCity && Array.isArray(preloadedCity.places)
    ? preloadedCity
    : await fetcher(`/cities/${cityId}/city.json`).then((r) => r.json());
  const isDhaka = cityId === 'dhaka' || city.engine === 'dhaka';
  const isNycFork = city.engine === 'nyc-fork';
  // Directly import NYC-lineage geodata/configs for the 20 forked cities.
  // The imported GEO frame/bounds complement city.json without bloating index.json.
  let importedGeo = null;
  if (isNycFork) {
    try {
      const geoMod = await import(`/cities/${cityId}/nyc-geodata.js`);
      importedGeo = geoMod.GEO || null;
    } catch { /* fall back to the mapped district config */ }
    try { await import(`/cities/${cityId}/city-config.js`); } catch { /* optional */ }
    if (importedGeo?.frame) city.bearingDeg = importedGeo.frame.bearingDeg ?? city.bearingDeg;
  }
  const palette = city.palette || { ground: 0x23272c, road: 0x14171b, sidewalk: 0x4d5158, building: [0xb8ada0, 0x8a6f5e, 0x6f7b88, 0x3d4956, 0x9aa6b2], accent: 0xffc21a };
  const driveSide = city.driveSide === 'left' ? 'left' : 'right';
  const keepSign = driveSide === 'left' ? 1 : -1; // lateral sign for +z heading

  // Normalize place/district coordinates into a compact playable radius.
  const rawPlaces = city.places || [];
  const rawDistricts = city.districts || [];
  let maxAbs = 300;
  for (const p of rawPlaces) maxAbs = Math.max(maxAbs, Math.abs(p.x), Math.abs(p.z));
  for (const d of rawDistricts) maxAbs = Math.max(maxAbs, Math.abs(d.x), Math.abs(d.z));
  const fit = isDhaka || maxAbs <= 720 ? 1 : 720 / maxAbs;
  const places = rawPlaces.map((p) => ({ ...p, x: p.x * fit, z: p.z * fit }));
  const districts = rawDistricts.map((d) => ({ ...d, x: d.x * fit, z: d.z * fit, r: (d.r || 400) * fit }));

  showStage('Initializing graphics...');
  const renderer = new THREE.WebGPURenderer({
    antialias: true,
    powerPreference: 'high-performance',
    reversedDepthBuffer: true
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.appendChild(renderer.domElement);
  await renderer.init();

  const scene = new THREE.Scene();
  const skyColor = isDhaka ? 0xf2b579 : 0xd9b48c;
  scene.background = new THREE.Color(skyColor);
  scene.fog = new THREE.Fog(skyColor, city.sky?.fogNear || 420, city.sky?.fogFar || 1450);

  const hemiLight = new THREE.HemisphereLight(isDhaka ? 0xffdfb8 : 0xe6f2ff, isDhaka ? 0x4a3c33 : 0x34383d, 1.45);
  scene.add(hemiLight);
  const sun = new THREE.DirectionalLight(isDhaka ? 0xffcf94 : 0xfff1d6, 2.1);
  sun.position.set(260, isDhaka ? 290 : 420, 140);
  scene.add(sun);

  const SKY_PRESETS = {
    golden: {
      sky: isDhaka ? (city.sky?.golden ?? 0xf2b579) : 0xd9b48c,
      sun: isDhaka ? 0xffcf94 : 0xffe0b2,
      hemiSky: isDhaka ? 0xffdfb8 : 0xf4e3c9,
      hemiGround: isDhaka ? 0x4a3c33 : 0x34383d,
      intensity: isDhaka ? 2.35 : 2.1,
      pos: [260, isDhaka ? 290 : 420, 180],
      fog: isDhaka ? 0xefb982 : 0xd9b28c
    },
    midday: {
      sky: isDhaka ? (city.sky?.day ?? 0x9fc6e8) : 0x9dc4e6,
      sun: 0xfff6e5, hemiSky: 0xe6f2ff, hemiGround: 0x34383d, intensity: 2.2,
      pos: [260, 460, 140], fog: 0x9dc4e6
    },
    twilight: {
      sky: isDhaka ? (city.sky?.twilight ?? 0x5b6d9e) : 0x52658f,
      sun: 0xffa06b, hemiSky: 0x8fa3d0, hemiGround: 0x222838, intensity: 1.1,
      pos: [-320, 140, -220], fog: 0x5b6d9e
    },
    midnight: {
      sky: isDhaka ? (city.sky?.night ?? 0x0c1426) : 0x0b1220,
      sun: 0x8fa8d8, hemiSky: 0x2b3c5c, hemiGround: 0x0a0d14, intensity: 0.45,
      pos: [-220, 320, -160], fog: 0x0c1426
    }
  };
  let timeOfDay = 'golden';
  function applyTimeOfDay(mode) {
    const p = SKY_PRESETS[mode] || SKY_PRESETS.golden;
    timeOfDay = mode;
    scene.background.setHex(p.sky);
    scene.fog.color.setHex(p.fog);
    hemiLight.color.setHex(p.hemiSky);
    hemiLight.groundColor.setHex(p.hemiGround);
    sun.color.setHex(p.sun);
    sun.intensity = p.intensity;
    sun.position.set(...p.pos);
    for (const b of document.querySelectorAll('.time-btn')) b.classList.toggle('active', b.dataset.time === mode);
  }

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 5000);

  // -------------------------------------------------------------------------
  // City geometry
  // -------------------------------------------------------------------------
  const extent = isDhaka ? 880 : Math.max(620, Math.ceil((maxAbs * fit + 200) / CELL) * CELL);
  const halfSpan = extent + CELL;
  const seedBase = hashString(cityId);
  const rand = mulberry32(seedBase);

  const mat = (opts) => new THREE.MeshStandardNodeMaterial({ roughness: 0.9, metalness: 0.05, ...opts });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000), mat({ color: 0x1b4c64, roughness: 0.35, metalness: 0.15 }));
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.45;
  scene.add(water);

  const land = new THREE.Mesh(new THREE.BoxGeometry((halfSpan + 120) * 2, 0.5, (halfSpan + 120) * 2), mat({ color: palette.ground, roughness: 0.96 }));
  land.position.y = -0.25;
  scene.add(land);

  const roadMat = mat({ color: palette.road, roughness: 0.92, metalness: 0.02 });
  const roadSpan = halfSpan * 2;
  const roadGeoV = new THREE.PlaneGeometry(ROAD_HALF * 2, roadSpan);
  roadGeoV.rotateX(-Math.PI / 2);
  const roadGeoH = new THREE.PlaneGeometry(roadSpan, ROAD_HALF * 2);
  roadGeoH.rotateX(-Math.PI / 2);
  const roadLines = [];
  for (let g = -extent; g <= extent; g += CELL) roadLines.push(g);
  for (const g of roadLines) {
    const v = new THREE.Mesh(roadGeoV, roadMat);
    v.position.set(g, 0.02, 0);
    scene.add(v);
    const h = new THREE.Mesh(roadGeoH, roadMat);
    h.position.set(0, 0.021, g);
    scene.add(h);
  }

  const lineMat = new THREE.MeshBasicNodeMaterial({ color: isDhaka ? 0xf4e3b0 : 0xe8c13a });
  const lineGeoV = new THREE.PlaneGeometry(0.35, roadSpan);
  lineGeoV.rotateX(-Math.PI / 2);
  const lineGeoH = new THREE.PlaneGeometry(roadSpan, 0.35);
  lineGeoH.rotateX(-Math.PI / 2);
  for (const g of roadLines) {
    const v = new THREE.Mesh(lineGeoV, lineMat); v.position.set(g, 0.035, 0); scene.add(v);
    const h = new THREE.Mesh(lineGeoH, lineMat); h.position.set(0, 0.036, g); scene.add(h);
  }
  // Drive-side lane discipline: dashed white divider marks the oncoming lane.
  const dashMat = new THREE.MeshBasicNodeMaterial({ color: 0xd8d3c6 });
  const dashCount = Math.floor(roadSpan / 16);
  const dashV = new THREE.PlaneGeometry(0.18, 5.5);
  dashV.rotateX(-Math.PI / 2);
  const dashH = new THREE.PlaneGeometry(5.5, 0.18);
  dashH.rotateX(-Math.PI / 2);
  const dashInstV = new THREE.InstancedMesh(dashV, dashMat, dashCount * roadLines.length);
  const dashInstH = new THREE.InstancedMesh(dashH, dashMat, dashCount * roadLines.length);
  const dashDummy = new THREE.Object3D();
  let dv = 0, dh = 0;
  const laneOffset = -keepSign * LANE; // oncoming side of the centre line
  for (const g of roadLines) {
    for (let i = 0; i < dashCount; i++) {
      const p = -halfSpan + 8 + i * 16;
      dashDummy.position.set(g + laneOffset, 0.038, p);
      dashDummy.updateMatrix();
      dashInstV.setMatrixAt(dv++, dashDummy.matrix);
      dashDummy.position.set(p, 0.039, g + laneOffset);
      dashDummy.updateMatrix();
      dashInstH.setMatrixAt(dh++, dashDummy.matrix);
    }
  }
  dashInstV.instanceMatrix.needsUpdate = true;
  dashInstH.instanceMatrix.needsUpdate = true;
  dashInstV.frustumCulled = false;
  dashInstH.frustumCulled = false;
  scene.add(dashInstV, dashInstH);

  // Dhaka tree-lined avenues: instanced rain trees along the boulevards.
  if (isDhaka) {
    const trunkGeo = new THREE.CylinderGeometry(0.28, 0.38, 3.6, 6);
    const crownGeo = new THREE.SphereGeometry(3.1, 8, 6);
    const trunkMat = mat({ color: 0x5c4632 });
    const crownMat = mat({ color: 0x2f6b3a, roughness: 0.95 });
    const spots = [];
    for (const g of roadLines) {
      for (let p = -extent; p <= extent; p += 34) {
        for (const side of [-1, 1]) {
          const off = side * (ROAD_HALF + 3.4);
          const a = [g + off, p, 0];
          const b = [p, g + off, 1];
          // Keep the Shaheed Minar hero plaza & its spawn approach clear of trees.
          const clear = (v) => !(v[0] > -35 && v[0] < 155 && v[1] > -60 && v[1] < 115);
          if (clear(a)) spots.push(a);
          if (clear(b)) spots.push(b);
        }
      }
    }
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, spots.length);
    const crowns = new THREE.InstancedMesh(crownGeo, crownMat, spots.length);
    spots.forEach(([x, z, vertical], i) => {
      dashDummy.position.set(x, 1.8, z);
      dashDummy.rotation.set(0, 0, 0);
      dashDummy.scale.set(1, 1, 1);
      dashDummy.updateMatrix();
      trunks.setMatrixAt(i, dashDummy.matrix);
      dashDummy.position.set(x, 5.6 + (i % 3) * 0.35, z);
      dashDummy.scale.set(1.05 + (i % 4) * 0.08, 0.82, 1.05 + (i % 4) * 0.08);
      dashDummy.updateMatrix();
      crowns.setMatrixAt(i, dashDummy.matrix);
    });
    trunks.instanceMatrix.needsUpdate = true;
    crowns.instanceMatrix.needsUpdate = true;
    trunks.frustumCulled = false;
    crowns.frustumCulled = false;
    scene.add(trunks, crowns);
  }

  const styleHeight = {
    'glass-towers': [70, 190],
    offices: [35, 105],
    midrise: [18, 48],
    housing: [12, 34],
    shophouses: [7, 18],
    lowrise: [5, 14]
  };
  const buildingColors = palette.building.map((h) => new THREE.Color(h));
  const accentColor = new THREE.Color(palette.accent);
  const tmpColor = new THREE.Color();
  const colliders = [];
  const buildingBoxes = [];
  const mapBlocks = [];
  const parkColor = new THREE.Color(0x355f3c);

  function districtStyleAt(x, z) {
    let best = null, bestScore = Infinity;
    for (const d of districts) {
      const dist = Math.hypot(x - d.x, z - d.z);
      const score = dist - (d.r || 400) * 0.35;
      if (dist <= (d.r || 400) * 1.25 && score < bestScore) { best = d; bestScore = score; }
    }
    return best;
  }

  const landmarkZones = isDhaka
    ? Object.values(city.landmarks || {}).map((l) => ({ x: l.x, z: l.z, r: 82 }))
    : [];
  const inLandmarkZone = (x, z) => landmarkZones.some((l) => Math.hypot(x - l.x, z - l.z) < l.r);

  const buildingEntries = [];
  for (let ix = -1; ix < Math.floor((extent * 2) / CELL); ix++) {
    for (let iz = -1; iz < Math.floor((extent * 2) / CELL); iz++) {
      const x0 = -extent + ix * CELL + ROAD_HALF + 3;
      const z0 = -extent + iz * CELL + ROAD_HALF + 3;
      const x1 = -extent + (ix + 1) * CELL - ROAD_HALF - 3;
      const z1 = -extent + (iz + 1) * CELL - ROAD_HALF - 3;
      if (x1 - x0 < 24 || z1 - z0 < 24) continue;
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      if (inLandmarkZone(cx, cz)) { mapBlocks.push({ x0, x1, z0, z1, park: true }); continue; }
      const roll = rand();
      if (roll < 0.10) {
        // Small neighborhood park.
        const park = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat({ color: 0x35613c, roughness: 1 }));
        park.rotation.x = -Math.PI / 2;
        park.position.set(cx, 0.03, cz);
        scene.add(park);
        const trunkGeo = new THREE.CylinderGeometry(0.28, 0.36, 3.2, 6);
        const crownGeo = new THREE.ConeGeometry(2.6, 6.0, 7);
        const trunkMat = mat({ color: 0x5a4330 });
        const crownMat = mat({ color: 0x2f6d35 });
        const trees = 5 + Math.floor(rand() * 5);
        for (let t = 0; t < trees; t++) {
          const tx = x0 + 8 + rand() * (x1 - x0 - 16);
          const tz = z0 + 8 + rand() * (z1 - z0 - 16);
          const tr = new THREE.Mesh(trunkGeo, trunkMat); tr.position.set(tx, 1.6, tz); scene.add(tr);
          const cr = new THREE.Mesh(crownGeo, crownMat); cr.position.set(tx, 5.4, tz); scene.add(cr);
        }
        mapBlocks.push({ x0, x1, z0, z1, park: true });
        continue;
      }
      const district = districtStyleAt(cx, cz);
      const style = district?.style || 'midrise';
      const [hMin, hMax] = styleHeight[style] || styleHeight.midrise;
      const cols = 2, rows = 2;
      const lotW = (x1 - x0) / cols, lotD = (z1 - z0) / rows;
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const lx0 = x0 + c * lotW + 3;
          const lx1 = x0 + (c + 1) * lotW - 3;
          const lz0 = z0 + r * lotD + 3;
          const lz1 = z0 + (r + 1) * lotD - 3;
          const bx = (lx0 + lx1) / 2, bz = (lz0 + lz1) / 2;
          const skipPark = rand() < 0.07;
          if (skipPark) continue;
          // Leave space around configured places for a landmark tower (snapped into the block).
          const snapC = (v) => Math.round((v - CELL / 2) / CELL) * CELL + CELL / 2;
          let nearPlace = null;
          for (const p of places) if (Math.hypot(snapC(p.x) - bx, snapC(p.z) - bz) < 34) { nearPlace = p; break; }
          if (nearPlace) continue;
          const h = hMin + (hMax - hMin) * Math.pow(rand(), 1.4);
          const w = Math.max(10, lx1 - lx0 - 2);
          const d = Math.max(10, lz1 - lz0 - 2);
          const colIdx = Math.floor(rand() * buildingColors.length);
          const col = tmpColor.copy(buildingColors[colIdx]).multiplyScalar(0.82 + rand() * 0.34);
          buildingEntries.push({ x: bx, z: bz, w, d, h, color: col.getHex() });
          colliders.push({ minX: bx - w / 2, maxX: bx + w / 2, minZ: bz - d / 2, maxZ: bz + d / 2, minY: 0, maxY: h, color: col.getHex() });
          mapBlocks.push({ x0: bx - w / 2, x1: bx + w / 2, z0: bz - d / 2, z1: bz + d / 2, h });
        }
      }
    }
  }

  // Landmark towers at imported places, snapped into the nearest block center
  // so they never sit on top of a road or the player spawn lane.
  // Dhaka instead places its four bespoke architectural monuments below.
  const snapBlockCenter = (v) => Math.round((v - CELL / 2) / CELL) * CELL + CELL / 2;
  for (const p of isDhaka ? [] : places) {
    const tx = snapBlockCenter(p.x), tz = snapBlockCenter(p.z);
    p.tx = tx; p.tz = tz;
    const district = districtStyleAt(tx, tz);
    const style = district?.style || 'glass-towers';
    const [, hMax] = styleHeight[style] || styleHeight['glass-towers'];
    const h = Math.max(65, Math.min(210, hMax * 1.05 + 20));
    const w = 28, d = 28;
    const col = tmpColor.copy(accentColor).lerp(buildingColors[0], 0.35);
    buildingEntries.push({ x: tx, z: tz, w, d, h, color: col.getHex(), landmark: true });
    colliders.push({ minX: tx - w / 2, maxX: tx + w / 2, minZ: tz - d / 2, maxZ: tz + d / 2, minY: 0, maxY: h, color: col.getHex() });
    mapBlocks.push({ x0: tx - w / 2, x1: tx + w / 2, z0: tz - d / 2, z1: tz + d / 2, h, landmark: true });
  }

  // One InstancedMesh for every building / landmark tower.
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  boxGeo.translate(0, 0.5, 0);
  const buildingMat = new THREE.MeshStandardNodeMaterial({ color: 0xffffff, roughness: 0.82, metalness: 0.08 });
  const buildingInst = new THREE.InstancedMesh(boxGeo, buildingMat, Math.max(1, buildingEntries.length));
  buildingInst.frustumCulled = false;
  const dummy = new THREE.Object3D();
  buildingEntries.forEach((b, i) => {
    dummy.position.set(b.x, 0, b.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(b.w, b.h, b.d);
    dummy.updateMatrix();
    buildingInst.setMatrixAt(i, dummy.matrix);
    buildingInst.setColorAt(i, tmpColor.setHex(b.color));
  });
  buildingInst.instanceMatrix.needsUpdate = true;
  if (buildingInst.instanceColor) buildingInst.instanceColor.needsUpdate = true;
  scene.add(buildingInst);

  // Dhaka rooftop water tanks + projecting concrete chajjas (instanced).
  if (isDhaka) {
    const tankGeo = new THREE.CylinderGeometry(0.85, 0.85, 1.5, 8);
    const chajjaGeo = new THREE.BoxGeometry(1, 0.18, 1);
    const tankMat = mat({ color: 0x2e6f9e, roughness: 0.65 });
    const chajjaMat = mat({ color: 0xcbbba2, roughness: 0.9 });
    const tankList = buildingEntries.filter((_, i) => i % 2 === 0);
    const tanks = new THREE.InstancedMesh(tankGeo, tankMat, Math.max(1, tankList.length));
    const chajjas = new THREE.InstancedMesh(chajjaGeo, chajjaMat, Math.max(1, buildingEntries.length));
    tankList.forEach((b, i) => {
      dummy.position.set(b.x + b.w * 0.22, b.h + 0.75, b.z - b.d * 0.18);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      tanks.setMatrixAt(i, dummy.matrix);
    });
    buildingEntries.forEach((b, i) => {
      dummy.position.set(b.x, 3.4, b.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(b.w + 1.2, 1, b.d + 1.2);
      dummy.updateMatrix();
      chajjas.setMatrixAt(i, dummy.matrix);
    });
    tanks.instanceMatrix.needsUpdate = true;
    chajjas.instanceMatrix.needsUpdate = true;
    tanks.frustumCulled = false;
    chajjas.frustumCulled = false;
    scene.add(tanks, chajjas);
  }

  // Dhaka architectural landmarks (Shaheed Minar hero + 3 set-pieces).
  let dhakaLandmarks = null;
  let vehicleFactory = null;
  if (isDhaka) {
    dhakaLandmarks = buildDhakaLandmarks(scene, city);
    vehicleFactory = await createDhakaVehicleFactory(city.vehicles);
    // Optional custom shaheed-minar.glb override (procedural monument is the instant fallback).
    dhakaLandmarks.maybeLoadShaheedMinar();
  }

  // -------------------------------------------------------------------------
  // Cars: player + correctly-sided ambient traffic
  // -------------------------------------------------------------------------
  const carGroup = new THREE.Group();
  scene.add(carGroup);
  const sportsVisual = new THREE.Group();
  carGroup.add(sportsVisual);
  const bodyMat = mat({ color: 0xd62828, roughness: 0.35, metalness: 0.4 });
  const glassMat = mat({ color: 0x152230, roughness: 0.15, metalness: 0.55 });
  const tireMat = mat({ color: 0x141518, roughness: 0.9, metalness: 0.05 });
  const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.5, 4.3), bodyMat);
  bodyMesh.position.y = 0.58;
  sportsVisual.add(bodyMesh);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.48, 2.05), glassMat);
  cabin.position.set(0, 1.02, -0.22);
  sportsVisual.add(cabin);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 1.75), bodyMat);
  roof.position.set(0, 1.3, -0.22);
  sportsVisual.add(roof);
  const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.26, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheels = [];
  const wheelCoords = [
    { x: -0.95, z: 1.35, front: true },
    { x: 0.95, z: 1.35, front: true },
    { x: -0.95, z: -1.35, front: false },
    { x: 0.95, z: -1.35, front: false }
  ];
  for (const wc of wheelCoords) {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(wc.x, 0.35, wc.z);
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    steerPivot.add(tire);
    sportsVisual.add(steerPivot);
    wheels.push({ steerPivot, tire, isFront: wc.front, side: wc.x < 0 ? -1 : 1, spin: 0 });
  }
  // Simple headlight glow.
  const lightMat = new THREE.MeshBasicNodeMaterial({ color: 0xfff3c4 });
  for (const sx of [-0.62, 0.62]) {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.06), lightMat);
    lamp.position.set(sx, 0.62, 2.16);
    sportsVisual.add(lamp);
  }

  // Dhaka playable vehicles: Green CNG and CC0 Cycle Rickshaw join the sports car.
  const PLAYABLE_NAMES = {
    sports: 'Dhaka Sports Car',
    cng: 'Dhaka Green CNG',
    rickshaw: 'Bangladeshi Cycle Rickshaw'
  };
  const playable = { sports: sportsVisual };
  let activeVehicle = 'sports';
  if (vehicleFactory) {
    playable.cng = vehicleFactory.make('cng');
    playable.rickshaw = vehicleFactory.make('rickshaw');
    playable.cng.visible = false;
    playable.rickshaw.visible = false;
    carGroup.add(playable.cng, playable.rickshaw);
  }
  function setPlayableVehicle(kind) {
    if (!playable[kind]) return;
    activeVehicle = kind;
    for (const [k, obj] of Object.entries(playable)) obj.visible = k === kind;
    for (const b of document.querySelectorAll('.vehicle-btn')) b.classList.toggle('active', b.dataset.vehicle === kind);
    const label = document.getElementById('hud-active-mode');
    if (label && isDhaka) label.textContent = PLAYABLE_NAMES[kind] || city.name;
  }

  // Ambient traffic on the correct side of each road.
  // Dhaka mixes Bangladeshi Cycle Rickshaws and Green CNGs in left-hand lanes.
  const TRAFFIC_COUNT = isDhaka ? 24 : 28;
  const trafficGeo = new THREE.BoxGeometry(1.8, 0.62, 4.0);
  const trafficMat = new THREE.MeshStandardNodeMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0.2 });
  const trafficInst = isDhaka ? null : new THREE.InstancedMesh(trafficGeo, trafficMat, TRAFFIC_COUNT);
  if (trafficInst) trafficInst.frustumCulled = false;
  const traffic = [];
  for (let i = 0; i < TRAFFIC_COUNT; i++) {
    const vertical = rand() < 0.5;
    const road = roadLines[Math.floor(rand() * roadLines.length)];
    const dir = rand() < 0.5 ? 1 : -1;
    const lateral = vertical ? keepSign * dir * LANE : -keepSign * dir * LANE;
    const t = {
      vertical, road, dir, lateral,
      pos: -halfSpan + rand() * roadSpan,
      speed: isDhaka ? 4 + rand() * 7 : 8 + rand() * 9,
      mesh: null
    };
    if (isDhaka && vehicleFactory) {
      const kind = rand() < 0.55 ? 'cng' : 'rickshaw';
      t.mesh = vehicleFactory.make(kind);
      t.mesh.name = `Ambient ${kind}`;
      scene.add(t.mesh);
    }
    traffic.push(t);
    trafficInst?.setColorAt(i, tmpColor.setHex(palette.building[Math.floor(rand() * palette.building.length)]));
  }
  if (trafficInst?.instanceColor) trafficInst.instanceColor.needsUpdate = true;
  if (trafficInst) scene.add(trafficInst);

  function updateTraffic(dt) {
    for (let i = 0; i < traffic.length; i++) {
      const t = traffic[i];
      t.pos += t.dir * t.speed * dt;
      if (t.pos > halfSpan) t.pos -= roadSpan;
      else if (t.pos < -halfSpan) t.pos += roadSpan;
      const ry = t.vertical
        ? (t.dir > 0 ? 0 : Math.PI)
        : (t.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
      if (t.mesh) {
        t.mesh.position.set(t.vertical ? t.road + t.lateral : t.pos, 0, t.vertical ? t.pos : t.road + t.lateral);
        t.mesh.rotation.y = ry;
      } else {
        dummy.position.set(t.vertical ? t.road + t.lateral : t.pos, 0.65, t.vertical ? t.pos : t.road + t.lateral);
        dummy.rotation.set(0, ry, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        trafficInst.setMatrixAt(i, dummy.matrix);
      }
    }
    if (trafficInst) trafficInst.instanceMatrix.needsUpdate = true;
  }

  // -------------------------------------------------------------------------
  // Persistent drift marks + pooled material-matched building impact FX
  // -------------------------------------------------------------------------
  const car = {
    type: 'car', isWrecked: false, mesh: carGroup, wheels,
    position: isDhaka
      // Spawn on the left-hand lane beside the Shaheed Minar hero plaza.
      ? new THREE.Vector3(10, 0, -keepSign * LANE)
      : new THREE.Vector3(keepSign * LANE, 0, -CELL * 0.6),
    heading: isDhaka
      ? Math.atan2((city.landmarks?.shaheedMinar?.z ?? 44) + keepSign * LANE, (city.landmarks?.shaheedMinar?.x ?? 88) - 10)
      : 0,
    speed: 0, speedMps: 0, vx: 0, vz: 0, driftAngle: 0,
    steerAngle: 0, handbrake: false, lateralAccel: 0, longAccel: 0
  };
  const mockController = {
    activeMode: 'car',
    entities: { car },
    getGroundHeight: () => 0
  };
  const skidMarks = new SkidMarks(scene, mockController);

  const MAX_SPARKS = 72, MAX_CHUNKS = 96;
  const zeroMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
  const sparkInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.06, 0.06, 0.52),
    new THREE.MeshBasicNodeMaterial({ color: 0xffffff }),
    MAX_SPARKS
  );
  sparkInst.frustumCulled = false;
  sparkInst.count = MAX_SPARKS;
  for (let i = 0; i < MAX_SPARKS; i++) sparkInst.setMatrixAt(i, zeroMatrix);
  scene.add(sparkInst);
  const chunkInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.26, 0.14, 0.22),
    new THREE.MeshStandardNodeMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0.02 }),
    MAX_CHUNKS
  );
  chunkInst.frustumCulled = false;
  chunkInst.count = MAX_CHUNKS;
  for (let i = 0; i < MAX_CHUNKS; i++) chunkInst.setMatrixAt(i, zeroMatrix);
  scene.add(chunkInst);

  const sparks = Array.from({ length: MAX_SPARKS }, () => ({ active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, age: 0, maxAge: 0.5, rot: 0 }));
  const chunks = Array.from({ length: MAX_CHUNKS }, () => ({ active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, age: 0, maxAge: 1.2, sx: 0.25, sy: 0.14, sz: 0.22, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0 }));
  let sparkCursor = 0, chunkCursor = 0, fxDirty = false;

  function spawnBuildingFx(x, y, z, nx, nz, speed, colorHex) {
    const impact = Math.max(2, speed);
    const col = tmpColor.setHex(colorHex || palette.building[0]);
    const sparkCount = Math.min(16, Math.max(6, Math.round(impact * 0.7)));
    const spread = Math.min(11, Math.max(3, impact * 0.45));
    for (let i = 0; i < sparkCount; i++) {
      const s = sparks[sparkCursor];
      sparkCursor = (sparkCursor + 1) % MAX_SPARKS;
      s.active = true;
      s.x = x; s.y = Math.max(0.3, y); s.z = z;
      s.vx = nx * spread * (0.4 + Math.random() * 0.8) + (Math.random() - 0.5) * spread;
      s.vy = 2 + Math.random() * 5;
      s.vz = nz * spread * (0.4 + Math.random() * 0.8) + (Math.random() - 0.5) * spread;
      s.age = 0; s.maxAge = 0.3 + Math.random() * 0.3; s.rot = Math.random() * 6.28;
      sparkInst.setColorAt(sparkCursor === 0 ? MAX_SPARKS - 1 : sparkCursor - 1, tmpColor.setHex(0xffd27a));
    }
    const chunkCount = Math.min(12, Math.max(4, Math.round(impact * 0.55)));
    for (let i = 0; i < chunkCount; i++) {
      const c = chunks[chunkCursor];
      chunkCursor = (chunkCursor + 1) % MAX_CHUNKS;
      c.active = true;
      c.x = x + (Math.random() - 0.5) * 0.6;
      c.y = Math.max(0.25, y);
      c.z = z + (Math.random() - 0.5) * 0.6;
      c.vx = nx * spread * (0.3 + Math.random() * 0.9) + (Math.random() - 0.5) * spread * 0.7;
      c.vy = 1.8 + Math.random() * 4;
      c.vz = nz * spread * (0.3 + Math.random() * 0.9) + (Math.random() - 0.5) * spread * 0.7;
      c.age = 0; c.maxAge = 0.9 + Math.random() * 0.8;
      c.sx = 0.14 + Math.random() * 0.2; c.sy = 0.08 + Math.random() * 0.12; c.sz = 0.14 + Math.random() * 0.18;
      c.rx = Math.random() * 6.28; c.ry = Math.random() * 6.28; c.rz = Math.random() * 6.28;
      c.wx = (Math.random() - 0.5) * 10; c.wy = (Math.random() - 0.5) * 10; c.wz = (Math.random() - 0.5) * 10;
      chunkInst.setColorAt(chunkCursor === 0 ? MAX_CHUNKS - 1 : chunkCursor - 1, col);
    }
    if (sparkInst.instanceColor) sparkInst.instanceColor.needsUpdate = true;
    if (chunkInst.instanceColor) chunkInst.instanceColor.needsUpdate = true;
    fxDirty = true;
    cameraTrauma = Math.min(0.85, cameraTrauma + 0.12 + impact * 0.012);
  }

  function updateFx(dt) {
    let moved = fxDirty; fxDirty = false;
    for (let i = 0; i < MAX_SPARKS; i++) {
      const s = sparks[i];
      if (!s.active) continue;
      moved = true;
      s.age += dt;
      if (s.age >= s.maxAge) { s.active = false; sparkInst.setMatrixAt(i, zeroMatrix); continue; }
      s.vy -= 16 * dt;
      s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
      if (s.y < 0.06) { s.y = 0.06; s.vy *= -0.3; s.vx *= 0.6; s.vz *= 0.6; }
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(0.9, s.rot + s.age * 9, 0.4);
      const fade = 1 - s.age / s.maxAge;
      dummy.scale.set(fade, fade, 0.6 + fade * 0.8);
      dummy.updateMatrix();
      sparkInst.setMatrixAt(i, dummy.matrix);
    }
    for (let i = 0; i < MAX_CHUNKS; i++) {
      const c = chunks[i];
      if (!c.active) continue;
      moved = true;
      c.age += dt;
      if (c.age >= c.maxAge) { c.active = false; chunkInst.setMatrixAt(i, zeroMatrix); continue; }
      c.vy -= 14 * dt;
      c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt;
      if (c.y < 0.08) { c.y = 0.08; c.vy *= -0.25; c.vx *= 0.5; c.vz *= 0.5; c.wx *= 0.4; c.wy *= 0.4; c.wz *= 0.4; }
      c.rx += c.wx * dt; c.ry += c.wy * dt; c.rz += c.wz * dt;
      const fade = Math.min(1, (c.maxAge - c.age) * 3);
      dummy.position.set(c.x, c.y, c.z);
      dummy.rotation.set(c.rx, c.ry, c.rz);
      dummy.scale.set(c.sx * fade, c.sy * fade, c.sz * fade);
      dummy.updateMatrix();
      chunkInst.setMatrixAt(i, dummy.matrix);
    }
    if (moved) {
      sparkInst.instanceMatrix.needsUpdate = true;
      chunkInst.instanceMatrix.needsUpdate = true;
    }
  }

  // -------------------------------------------------------------------------
  // WASM vehicle physics
  // -------------------------------------------------------------------------
  showStage('Preparing player vehicle...');
  const wasm = await initWasmPhysics(colliders);
  if (wasm) wasm.resetVehicle(car.position.x, car.position.z, car.heading);

  const keys = new Set();
  const keyAction = (e) => {
    switch (e.code) {
      case 'KeyW': case 'ArrowUp': return 'forward';
      case 'KeyS': case 'ArrowDown': return 'backward';
      case 'KeyA': case 'ArrowLeft': return 'left';
      case 'KeyD': case 'ArrowRight': return 'right';
      case 'Space': return 'handbrake';
      case 'ShiftLeft': case 'ShiftRight': return 'boost';
      default: return null;
    }
  };
  const onKeyDown = (e) => { const a = keyAction(e); if (a) { keys.add(a); if (e.code === 'Space') e.preventDefault(); } if (e.code === 'KeyM') toggleFullMap(); if (e.code === 'Escape') setFullMap(false); };
  const onKeyUp = (e) => { const a = keyAction(e); if (a) keys.delete(a); };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', () => keys.clear());

  // -------------------------------------------------------------------------
  // Audio: reuse the enhanced combustion engine voice at 5% default volume
  // -------------------------------------------------------------------------
  let audioCtx = null, engineVoice = null, audioResources = null, audioMaster = null;
  const audioParams = { speed: 0, load: 0, verticalSpeed: 0, doppler: 1, seed: 0 };
  function initAudio() {
    const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Ctx) return;
    try {
      audioCtx = new Ctx({ latencyHint: 'interactive' });
      audioResources = createSynthResources(audioCtx);
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 6; comp.attack.value = 0.005; comp.release.value = 0.22;
      const master = audioCtx.createGain();
      master.gain.value = 0.05;
      audioMaster = master;
      comp.connect(master).connect(audioCtx.destination);
      engineVoice = createMotorVoice(audioCtx, audioResources, 'sedan', comp);
      const unlock = () => { if (audioCtx?.state === 'suspended') audioCtx.resume().catch(() => {}); };
      window.addEventListener('pointerdown', unlock);
      window.addEventListener('keydown', unlock);
      unlock();
    } catch (err) {
      console.warn('[city audio] unavailable:', err);
    }
  }
  initAudio();

  // -------------------------------------------------------------------------
  // Minimap / full map
  // -------------------------------------------------------------------------
  const miniCanvas = document.getElementById('minimap-canvas');
  const miniCtx = miniCanvas ? miniCanvas.getContext('2d') : null;
  const mapStatic = document.createElement('canvas');
  mapStatic.width = 1024; mapStatic.height = 1024;
  {
    const m = mapStatic.getContext('2d');
    const size = 1024;
    const toPx = (v) => ((v + halfSpan) / (halfSpan * 2)) * size;
    m.fillStyle = '#123a4d'; m.fillRect(0, 0, size, size);
    m.fillStyle = '#2a2f34';
    m.fillRect(toPx(-halfSpan + 60), toPx(-halfSpan + 60), ((halfSpan - 60) * 2 / (halfSpan * 2)) * size, ((halfSpan - 60) * 2 / (halfSpan * 2)) * size);
    m.fillStyle = '#3a4248';
    const cellPx = (CELL / (halfSpan * 2)) * size;
    for (const b of mapBlocks) {
      m.fillStyle = b.park ? '#2f5d3a' : (b.landmark ? '#8a7a4a' : '#4b535a');
      m.fillRect(toPx(b.x0), toPx(b.z0), Math.max(1.5, toPx(b.x1) - toPx(b.x0)), Math.max(1.5, toPx(b.z1) - toPx(b.z0)));
    }
    m.strokeStyle = '#111418';
    m.lineWidth = Math.max(2, (ROAD_HALF * 2 / (halfSpan * 2)) * size);
    m.lineCap = 'butt';
    for (const g of roadLines) {
      const p = toPx(g);
      m.beginPath(); m.moveTo(p, 0); m.lineTo(p, size); m.stroke();
      m.beginPath(); m.moveTo(0, p); m.lineTo(size, p); m.stroke();
    }
    m.strokeStyle = '#e8c13a'; m.lineWidth = 1;
    for (const g of roadLines) {
      const p = toPx(g);
      m.beginPath(); m.moveTo(p, 0); m.lineTo(p, size); m.stroke();
      m.beginPath(); m.moveTo(0, p); m.lineTo(size, p); m.stroke();
    }
    m.fillStyle = '#ffd866';
    m.font = '600 13px Inter, Arial, sans-serif';
    for (const p of places) {
      const px = p.tx ?? p.x, pz = p.tz ?? p.z;
      m.beginPath(); m.arc(toPx(px), toPx(pz), 4, 0, Math.PI * 2); m.fill();
      m.fillStyle = 'rgba(255,255,255,0.86)';
      m.fillText(p.name, toPx(px) + 7, toPx(pz) + 4);
      m.fillStyle = '#ffd866';
    }
  }
  let miniCtxState = null;
  function renderMinimap() {
    if (!miniCtx || !miniCanvas) return;
    const rect = miniCanvas.getBoundingClientRect();
    const w = Math.max(120, Math.round(rect.width || 190));
    const h = Math.max(120, Math.round(rect.height || 190));
    if (miniCanvas.width !== w || miniCanvas.height !== h) { miniCanvas.width = w; miniCanvas.height = h; }
    miniCtx.clearRect(0, 0, w, h);
    miniCtx.fillStyle = '#0e1a22';
    miniCtx.fillRect(0, 0, w, h);
    miniCtx.save();
    miniCtx.beginPath();
    miniCtx.arc(w / 2, h / 2, Math.min(w, h) / 2 - 3, 0, Math.PI * 2);
    miniCtx.clip();
    const pxPerMeter = w / 380;
    const mapPxPerMeter = 1024 / (halfSpan * 2);
    const scale = pxPerMeter / mapPxPerMeter;
    miniCtx.translate(w / 2, h / 2);
    miniCtx.scale(scale, scale);
    miniCtx.translate(-((car.position.x + halfSpan) * mapPxPerMeter), -((car.position.z + halfSpan) * mapPxPerMeter));
    miniCtx.drawImage(mapStatic, 0, 0);
    miniCtx.restore();
    miniCtx.save();
    miniCtx.translate(w / 2, h / 2);
    miniCtx.rotate(Math.PI - car.heading);
    miniCtx.fillStyle = '#ffffff';
    miniCtx.strokeStyle = '#111111';
    miniCtx.lineWidth = 2;
    miniCtx.beginPath();
    miniCtx.moveTo(0, -10); miniCtx.lineTo(7, 8); miniCtx.lineTo(0, 4.5); miniCtx.lineTo(-7, 8); miniCtx.closePath();
    miniCtx.fill(); miniCtx.stroke();
    miniCtx.restore();
    const label = document.getElementById('hud-location');
    if (label) {
      let nearest = places[0] ? `${places[0].name} · ${city.name}` : city.name;
      let best = Infinity;
      for (const p of places) {
        const d = Math.hypot((p.tx ?? p.x) - car.position.x, (p.tz ?? p.z) - car.position.z);
        if (d < best) { best = d; nearest = `${p.name} · ${p.sub || city.name}`; }
      }
      if (label.textContent !== nearest) label.textContent = nearest;
    }
  }

  const fullModal = document.getElementById('fullmap-modal');
  const fullCanvas = document.getElementById('fullmap-canvas');
  let mapOpen = false;
  function renderFullMap() {
    if (!fullCanvas || !mapOpen) return;
    const w = window.innerWidth, h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (fullCanvas.width !== Math.floor(w * dpr) || fullCanvas.height !== Math.floor(h * dpr)) {
      fullCanvas.width = Math.floor(w * dpr); fullCanvas.height = Math.floor(h * dpr);
    }
    const ctx = fullCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0c141b'; ctx.fillRect(0, 0, w, h);
    const size = Math.min(w, h) * 0.86;
    const ox = (w - size) / 2, oy = (h - size) / 2;
    ctx.drawImage(mapStatic, ox, oy, size, size);
    const px = ox + ((car.position.x + halfSpan) / (halfSpan * 2)) * size;
    const pz = oy + ((car.position.z + halfSpan) / (halfSpan * 2)) * size;
    ctx.save();
    ctx.translate(px, pz);
    ctx.rotate(Math.PI - car.heading);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(9, 10); ctx.lineTo(0, 6); ctx.lineTo(-9, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    const info = document.getElementById('fullmap-player-info');
    if (info) info.textContent = `${city.name} · ${places[0]?.name || city.name}`;
  }
  function setFullMap(open) {
    mapOpen = !!open;
    if (!fullModal) return;
    fullModal.classList.toggle('hidden', !mapOpen);
    if (mapOpen) renderFullMap();
  }
  function toggleFullMap() { setFullMap(!mapOpen); }
  document.getElementById('minimap-card')?.addEventListener('click', () => setFullMap(true));
  document.getElementById('close-fullmap-btn')?.addEventListener('click', () => setFullMap(false));
  const fullSearch = document.getElementById('fullmap-search');
  if (fullSearch) fullSearch.addEventListener('input', () => {});
  const mapHint = document.getElementById('fullmap-hover-info');
  if (mapHint) mapHint.textContent = 'Click the minimap again to close · M / Esc';
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (mapOpen) renderFullMap();
  });

  // -------------------------------------------------------------------------
  // Camera controls + loop
  // -------------------------------------------------------------------------
  let orbitYaw = 0, orbitPitch = 0.22, dragging = false, lastX = 0, lastY = 0;
  let cameraTrauma = 0;
  const camPos = new THREE.Vector3(car.position.x, 4, car.position.z - 8);
  const camLook = new THREE.Vector3(car.position.x, 1, car.position.z);
  container.addEventListener('pointerdown', (e) => { if (e.target !== renderer.domElement) return; dragging = true; lastX = e.clientX; lastY = e.clientY; });
  window.addEventListener('pointerup', () => { dragging = false; });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    orbitYaw -= (e.clientX - lastX) * 0.005;
    orbitPitch = clamp(orbitPitch + (e.clientY - lastY) * 0.003, 0.06, 0.65);
    lastX = e.clientX; lastY = e.clientY;
  });
  container.addEventListener('wheel', (e) => { e.preventDefault(); orbitPitch = clamp(orbitPitch + e.deltaY * 0.0004, 0.06, 0.65); }, { passive: false });

  // -------------------------------------------------------------------------
  // Full HUD wiring (restored for World Edition)
  // -------------------------------------------------------------------------
  applyTimeOfDay('golden');
  for (const btn of document.querySelectorAll('.time-btn')) {
    btn.addEventListener('click', () => applyTimeOfDay(btn.dataset.time));
  }
  const hudToggleBtn = document.getElementById('btn-toggle-hud');
  const toggleHud = () => {
    const min = document.body.classList.toggle('hud-minimized');
    hudToggleBtn?.setAttribute('aria-pressed', String(min));
    hudToggleBtn?.setAttribute('aria-label', min ? 'Show HUD' : 'Hide HUD');
  };
  hudToggleBtn?.addEventListener('click', toggleHud);

  const soundBtn = document.getElementById('btn-sound');
  let soundOn = true;
  const toggleSound = () => {
    soundOn = !soundOn;
    if (audioMaster) audioMaster.gain.value = soundOn ? 0.05 : 0;
    soundBtn?.setAttribute('aria-pressed', String(soundOn));
    soundBtn?.style.setProperty('opacity', soundOn ? '1' : '0.45');
  };
  soundBtn?.addEventListener('click', toggleSound);

  const vehiclePanel = document.getElementById('vehicle-switcher');
  if (isDhaka && vehiclePanel) vehiclePanel.hidden = false;
  for (const btn of document.querySelectorAll('.vehicle-btn')) {
    btn.addEventListener('click', () => setPlayableVehicle(btn.dataset.vehicle));
  }
  if (isDhaka) setPlayableVehicle('sports');

  const speedPresets = { '80': 80, '100': 100, '300': 300, '500': 500, '1000': 1000, '10000': 10000 };
  let speedMphCap = 80;
  for (const btn of document.querySelectorAll('.speed-btn')) {
    btn.addEventListener('click', () => {
      for (const b of document.querySelectorAll('.speed-btn')) b.classList.toggle('active', b === btn);
      speedMphCap = speedPresets[btn.dataset.speedPreset] || 80;
      const badge = document.getElementById('hud-speed-preset-badge');
      if (badge) badge.textContent = `${speedMphCap.toLocaleString('en-US')} MPH`;
    });
  }

  // Populate the teleport popover with this city's real places.
  const tpPopover = document.getElementById('teleport-popover');
  if (tpPopover && places.length) {
    const title = tpPopover.querySelector('.pop-title');
    if (title) title.textContent = `Teleport in ${city.name}`;
    tpPopover.replaceChildren(title);
    for (const p of places.slice(0, 8)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pop-item tp-btn';
      const n = document.createElement('span'); n.className = 'pop-name'; n.textContent = p.name;
      const s = document.createElement('span'); s.className = 'pop-sub'; s.textContent = p.sub || city.name;
      b.append(n, s);
      b.addEventListener('click', () => {
        const tx = p.tx ?? p.x, tz = p.tz ?? p.z;
        car.position.set(tx + keepSign * LANE, 0, tz);
        car.speed = car.speedMps = 0;
        car.heading = 0;
        if (wasm) wasm.resetVehicle(car.position.x, car.position.z, car.heading);
        tpPopover.hidePopover?.();
      });
      tpPopover.appendChild(b);
    }
  }

  const modeLabel = document.getElementById('hud-active-mode');
  if (modeLabel) modeLabel.textContent = isDhaka ? PLAYABLE_NAMES.sports : `${city.name} · Driving`;
  const controlsHint = document.getElementById('hud-controls-hint');
  if (controlsHint) controlsHint.textContent = 'WASD / Arrows drive · Space handbrake · Shift boost · M full map · H hide HUD' + (isDhaka ? ' · C change vehicle' : '');
  document.getElementById('minimap-card')?.setAttribute('aria-label', `Live ${city.name} Street Radar Minimap`);

  const onHudKeyDown = (e) => {
    if (e.code === 'KeyH') toggleHud();
    if (e.code === 'KeyN') toggleSound();
    if (e.code === 'KeyC' && isDhaka) {
      const order = ['sports', 'cng', 'rickshaw'];
      setPlayableVehicle(order[(order.indexOf(activeVehicle) + 1) % order.length]);
    }
  };
  window.addEventListener('keydown', onHudKeyDown);

  // Dispose contract used by the city switcher before navigation: strictly
  // disposes every GPU geometry, material and texture (incl. GLB) so VRAM never
  // leaks on AMD iGPU when switching between cities.
  let disposed = false;
  window.__RRA_DISPOSE_CITY__ = () => {
    if (disposed) return;
    disposed = true;
    renderer.setAnimationLoop(null);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('keydown', onHudKeyDown);
    const geos = new Set(), mats = new Set(), textures = new Set();
    scene.traverse((obj) => {
      if (obj.geometry) geos.add(obj.geometry);
      const list = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of list) {
        if (!m) continue;
        mats.add(m);
        for (const key of Object.keys(m)) {
          const v = m[key];
          if (v && v.isTexture) textures.add(v);
        }
      }
    });
    for (const t of textures) t.dispose?.();
    for (const m of mats) m.dispose?.();
    for (const g of geos) g.dispose?.();
    renderer.dispose?.();
    renderer.domElement?.remove?.();
    try { audioCtx?.close?.(); } catch { /* ignore */ }
    window.__RRA_DISPOSE_STATS__ = {
      city: cityId,
      geometries: geos.size,
      materials: mats.size,
      textures: textures.size,
      rendererDisposed: true
    };
  };

  let lastTime = performance.now();
  let elapsed = 0;
  let audioAccum = 0;
  let miniAccum = 0;
  let firstFrame = true;

  function stepPhysics(dt) {
    const throttle = (keys.has('forward') ? 1 : 0) - (keys.has('backward') ? 1 : 0);
    const steer = (keys.has('left') ? 1 : 0) - (keys.has('right') ? 1 : 0);
    const handbrake = keys.has('handbrake');
    const cap = speedMphCap * MPH_TO_MS * (keys.has('boost') ? 1.25 : 1);
    if (wasm) {
      wasm.setSpeedCap(cap, 128, 160);
      wasm.setWrecked(false);
      wasm.setVehicleInput(throttle, steer, handbrake ? 1 : 0);
      wasm.step(dt);
      const st = wasm.vehicleState;
      car.position.x = st[0];
      car.position.z = st[2];
      car.heading = st[3];
      car.speed = st[4];
      car.vx = st[5];
      car.vz = st[6];
      car.engineRpm = st[8];
      car.gear = st[9];
      car.driftAngle = st[10];
      car.steerAngle = st[11];
      car.speedMps = st[14];
      car.longAccel = st[15];
      car.lateralAccel = st[16];
      car.handbrake = handbrake;
      for (let i = 0; i < 4; i++) {
        const w = wheels[i];
        const base = 20 + i * 8;
        w.slipRatio = st[base + 2];
        w.slipAngle = st[base + 3];
        w.slipIntensity = st[base + 4];
        w.steer = st[base + 7];
        w.spinAngle = st[base];
      }
      // Building impact events from the WASM spatial hash.
      const evCount = wasm.eventsCount();
      if (evCount > 0) {
        const ev = wasm.events;
        const stride = wasm.eventStride;
        for (let i = 0; i < evCount; i++) {
          const base = i * stride;
          const x = ev[base + 1], y = ev[base + 2], z = ev[base + 3];
          const nx = ev[base + 4], nz = ev[base + 5], impulse = ev[base + 6];
          const col = colliders[ev[base + 7] | 0];
          const speed = Math.min(120, Math.max(3, impulse * 0.014));
          if (speed >= 2.5) spawnBuildingFx(x, y, z, nx, nz, speed, col?.color);
        }
        wasm.clearEvents();
      }
    } else {
      // Minimal kinematic fallback if WASM is unavailable.
      const accel = throttle * (throttle > 0 ? 26 : 16);
      car.speed += accel * dt;
      car.speed *= Math.exp(-(throttle === 0 ? 0.6 : 0.06) * dt);
      car.speed = clamp(car.speed, -14, cap);
      car.steerAngle += (steer * 0.42 - car.steerAngle) * Math.min(1, dt * 10);
      car.heading += car.speed * Math.tan(car.steerAngle) / 2.8 * dt;
      car.position.x += Math.sin(car.heading) * car.speed * dt;
      car.position.z += Math.cos(car.heading) * car.speed * dt;
      car.speedMps = Math.abs(car.speed);
      car.driftAngle = 0;
      car.handbrake = handbrake;
      for (const w of wheels) { w.slipAngle = 0; w.slipRatio = handbrake ? 0.5 : 0; w.spinAngle = (w.spinAngle || 0) + car.speed * dt / 0.35; w.steer = w.isFront ? car.steerAngle : 0; }
    }
    // Keep the car inside the district bounds.
    const lim = halfSpan - 8;
    if (Math.abs(car.position.x) > lim || Math.abs(car.position.z) > lim) {
      car.position.x = clamp(car.position.x, -lim, lim);
      car.position.z = clamp(car.position.z, -lim, lim);
      if (wasm) { wasm.resetVehicle(car.position.x, car.position.z, car.heading); car.speed = car.speedMps = 0; }
    }
    // Visual car pose + wheel steering/spin + subtle chassis roll.
    carGroup.position.set(car.position.x, 0, car.position.z);
    carGroup.rotation.y = car.heading;
    bodyMesh.rotation.z = clamp(car.lateralAccel * 0.0045, -0.12, 0.12);
    for (const w of wheels) {
      w.tire.rotation.x = w.spinAngle || 0;
      if (w.isFront) w.steerPivot.rotation.y = w.steer || 0;
    }
    return throttle;
  }

  renderer.setAnimationLoop((now) => {
    if (disposed) return;
    const dt = Math.min(Math.max((now - lastTime) * 0.001, 0.001), 0.05);
    lastTime = now;
    elapsed += dt;
    const throttle = stepPhysics(dt);
    skidMarks.update();
    updateFx(dt);
    updateTraffic(dt);

    // Chase camera with orbit drag + impact trauma shake.
    const speedShake = Math.min(0.035, Math.abs(car.speedMps || 0) * 0.0008);
    const shake = Math.min(0.6, cameraTrauma) + speedShake;
    const yaw = car.heading + Math.PI + orbitYaw;
    const dist = isDhaka ? 10.5 : 7.6 + Math.min(2.4, Math.abs(car.speedMps || 0) * 0.04);
    const height = 2.8 + Math.sin(orbitPitch) * 6 + Math.cos(orbitPitch) * 1.2;
    const desiredX = car.position.x + Math.sin(yaw) * dist * Math.cos(orbitPitch);
    const desiredZ = car.position.z + Math.cos(yaw) * dist * Math.cos(orbitPitch);
    const desiredY = isDhaka
      ? Math.max(2.4, 2.8 + Math.sin(orbitPitch) * 3)
      : Math.max(1.4, Math.sin(orbitPitch) * dist + height);
    const k = 1 - Math.exp(-7.5 * dt);
    camPos.x += (desiredX - camPos.x) * k;
    camPos.y += (desiredY - camPos.y) * k;
    camPos.z += (desiredZ - camPos.z) * k;
    const lookAhead = isDhaka ? 14 : 3.0;
    const lookY = isDhaka ? 2.0 : 1.0;
    const tx = car.position.x + Math.sin(car.heading) * lookAhead;
    const tz = car.position.z + Math.cos(car.heading) * lookAhead;
    camLook.x += (tx - camLook.x) * Math.min(1, k * 1.4);
    camLook.y += (lookY - camLook.y) * Math.min(1, k * 1.4);
    camLook.z += (tz - camLook.z) * Math.min(1, k * 1.4);
    cameraTrauma = Math.max(0, cameraTrauma - dt * 1.8);
    const shakeX = Math.sin(elapsed * 53.0) * shake * 0.35;
    const shakeY = Math.cos(elapsed * 47.0) * shake * 0.25;
    camera.position.set(camPos.x + shakeX, camPos.y + shakeY, camPos.z);
    camera.lookAt(camLook);

    // Engine audio at control rate.
    audioAccum += dt;
    if (engineVoice && audioCtx && audioAccum >= 0.055) {
      audioAccum = 0;
      audioParams.speed = Math.abs(car.speedMps || 0);
      audioParams.load = throttle > 0 ? 1 : throttle < 0 ? 0.55 : 0;
      engineVoice.update(audioParams, audioCtx.currentTime);
    }

    miniAccum += dt;
    if (miniAccum >= 0.05) {
      miniAccum = 0;
      renderMinimap();
      if (mapOpen) renderFullMap();
      const elSpeed = document.getElementById('hud-speed');
      if (elSpeed) elSpeed.textContent = String(Math.round(Math.abs(car.speedMps || 0) / MPH_TO_MS));
      const elMeter = document.getElementById('hud-speed-meter');
      if (elMeter) elMeter.style.transform = `scaleX(${Math.min(1, Math.abs(car.speedMps || 0) / Math.max(1, speedMphCap * MPH_TO_MS))})`;
      const elFps = document.getElementById('hud-fps');
      if (elFps) elFps.textContent = String(Math.min(60, Math.round(1 / dt)));
    }

    renderer.render(scene, camera);
    if (firstFrame) {
      firstFrame = false;
      if (loadingOverlay) {
        loadingOverlay.classList.add('hidden');
        loadingOverlay.style.display = 'none';
      }
      window.__NYC_SIM__ = {
        genericCity: cityId, city, renderer, scene, camera, car,
        driveSide, engine: city.engine, importedGeo: !!importedGeo,
        vehicleFactory: vehicleFactory ? {
          rickshawSource: vehicleFactory.rickshawSource,
          cngSource: vehicleFactory.cngSource,
          sources: vehicleFactory.sources
        } : null,
        landmarks: dhakaLandmarks ? dhakaLandmarks.placed.map((o) => o.name) : [],
        setPlayableVehicle, timeOfDay
      };
    }
  });
}
