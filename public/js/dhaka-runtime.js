// Dhaka gameplay runtime for the full NYC WebGPU engine:
// - Playable Bangladeshi Cycle Rickshaw (CC0 rickshaw.glb) & Dhaka Green CNG
// - Ambient left-hand fleet of rickshaws + CNGs following the real OSM road network

import * as THREE from 'three/webgpu';
import { createDhakaVehicleFactory } from './dhaka-vehicles.js';
import { GEO } from '../cities/dhaka/dhaka-geodata.js';

const VEHICLE_NAMES = {
  sports: 'Dhaka Sports Car',
  cng: 'Dhaka Green CNG',
  rickshaw: 'Bangladeshi Cycle Rickshaw'
};

export async function initDhakaRuntime({ scene, controllerManager, trafficSystem }) {
  const carEntity = controllerManager.entities.car;
  const factory = await createDhakaVehicleFactory({
    rickshaw: '/models/dhaka/rickshaw.glb',
    cng: '/models/dhaka/cng.glb'
  });

  // Playable vehicle swap: keep the engine's physics/controller entity, swap its visual.
  const defaultChildren = [...carEntity.mesh.children];
  const playable = {
    sports: null,
    cng: factory.make('cng'),
    rickshaw: factory.make('rickshaw')
  };
  playable.cng.visible = false;
  playable.rickshaw.visible = false;
  carEntity.mesh.add(playable.cng, playable.rickshaw);
  let active = 'sports';

  function setVehicle(kind) {
    if (!kind || kind === active || (kind !== 'sports' && !playable[kind])) return;
    active = kind;
    for (const c of defaultChildren) c.visible = kind === 'sports';
    playable.cng.visible = kind === 'cng';
    playable.rickshaw.visible = kind === 'rickshaw';
    for (const b of document.querySelectorAll('.vehicle-btn')) b.classList.toggle('active', b.dataset.vehicle === kind);
    const el = document.getElementById('hud-active-mode');
    if (el) el.textContent = VEHICLE_NAMES[kind];
    document.documentElement.dataset.vehicle = kind;
  }

  const vehiclePanel = document.getElementById('vehicle-switcher');
  if (vehiclePanel) vehiclePanel.hidden = false;
  for (const btn of document.querySelectorAll('.vehicle-btn')) {
    btn.addEventListener('click', () => setVehicle(btn.dataset.vehicle));
  }
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'KeyC') return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
    const order = ['sports', 'cng', 'rickshaw'];
    setVehicle(order[(order.indexOf(active) + 1) % order.length]);
  });

  // Parked rickshaws & CNGs beside the Central Shaheed Minar plaza (spawn vista).
  const fleetGroup = new THREE.Group();
  fleetGroup.name = 'DhakaFleet';
  scene.add(fleetGroup);
  const parked = [
    { kind: 'cng', x: -109.5, z: -34, ry: 0 },
    { kind: 'rickshaw', x: -109.5, z: -18, ry: 0 },
    { kind: 'rickshaw', x: -109.5, z: 4, ry: 0 }
  ];
  for (const p of parked) {
    const mesh = factory.make(p.kind);
    mesh.position.set(p.x, 0, p.z);
    mesh.rotation.y = p.ry;
    fleetGroup.add(mesh);
  }

  // Ambient fleet along the real OSM road graph (left-hand lanes); fall back to the
  // engine road network edges if the graph is unavailable.
  const edges = [];
  {
    const RG = GEO.roadGraph;
    if (RG && RG.nodes && RG.links) {
      for (const [a, b, ni, w, , , inner] of RG.links) {
        const pts = [[RG.nodes[a * 2], RG.nodes[a * 2 + 1]]];
        for (let k = 0; k + 1 < (inner?.length || 0); k += 2) pts.push([inner[k], inner[k + 1]]);
        pts.push([RG.nodes[b * 2], RG.nodes[b * 2 + 1]]);
        for (let k = 0; k + 1 < pts.length; k++) {
          const [x0, z0] = pts[k], [x1, z1] = pts[k + 1];
          const len = Math.hypot(x1 - x0, z1 - z0);
          if (len < 8) continue;
          const dx = (x1 - x0) / len, dz = (z1 - z0) / len;
          edges.push({
            sx: x0, sz: z0, dx, dz, len,
            rx: dz, rz: -dx, // left-hand normal
            lanes: [Math.min(2.4, Math.max(1.5, w * 0.18))]
          });
        }
      }
    }
    if (edges.length < 40) {
      for (const e of trafficSystem?.network?.edges || []) {
        if (e.len > 16 && e.lanes && e.lanes.length) edges.push(e);
      }
    }
  }
  const FLEET_COUNT = 22;
  const fleet = [];
  for (let i = 0; i < FLEET_COUNT; i++) {
    const kind = i % 2 === 0 ? 'cng' : 'rickshaw';
    const mesh = factory.make(kind);
    mesh.name = `DhakaAmbient_${kind}_${i}`;
    mesh.visible = false;
    fleetGroup.add(mesh);
    fleet.push({
      kind, mesh, edge: null, lane: 0, s: 0,
      speed: kind === 'cng' ? 5.5 + Math.random() * 3.5 : 3.0 + Math.random() * 1.8
    });
  }

  function pickEdge(px, pz) {
    if (!edges.length) return null;
    for (let tries = 0; tries < 40; tries++) {
      const e = edges[Math.floor(Math.random() * edges.length)];
      const mx = e.sx + e.dx * e.len * 0.5;
      const mz = e.sz + e.dz * e.len * 0.5;
      const d = Math.hypot(mx - px, mz - pz);
      if (d > 35 && d < 300) return e;
    }
    return edges[Math.floor(Math.random() * edges.length)];
  }

  function placeFleet(v, px, pz, initial) {
    const e = pickEdge(px, pz);
    if (!e) { v.edge = null; return; }
    v.edge = e;
    // Left-hand traffic: use the leftmost valid lane offset (lanes are sorted left to right).
    v.lane = e.lanes[0] ?? 0;
    v.s = initial ? Math.random() * Math.max(1, e.len - 4) : 0;
  }

  const spawnPos = carEntity.position;
  for (const v of fleet) placeFleet(v, spawnPos.x, spawnPos.z, true);

  function update(dt) {
    const labelEl = document.getElementById('hud-active-mode');
    if (controllerManager.activeMode === 'car' && !carEntity.fleet && labelEl && labelEl.textContent !== VEHICLE_NAMES[active]) labelEl.textContent = VEHICLE_NAMES[active];
    const p = controllerManager.getActiveEntity()?.position || carEntity.position;
    for (const v of fleet) {
      if (!v.edge) { placeFleet(v, p.x, p.z, false); continue; }
      let e = v.edge;
      v.s += v.speed * dt;
      const cx = e.sx + e.dx * Math.min(v.s, e.len);
      const cz = e.sz + e.dz * Math.min(v.s, e.len);
      if (v.s >= e.len || Math.hypot(cx - p.x, cz - p.z) > 380) {
        placeFleet(v, p.x, p.z, false);
        if (!v.edge) { v.mesh.visible = false; continue; }
        e = v.edge;
      }
      const x = e.sx + e.dx * v.s + e.rx * v.lane;
      const z = e.sz + e.dz * v.s + e.rz * v.lane;
      v.mesh.visible = true;
      v.mesh.position.set(x, 0, z);
      v.mesh.rotation.y = Math.atan2(e.dx, e.dz);
    }
  }

  setVehicle('cng');
  return {
    factory, setVehicle, update,
    get active() { return active; },
    stats: {
      rickshawSource: factory.rickshawSource,
      cngSource: factory.cngSource,
      ambientCount: fleet.length,
      parkedCount: parked.length,
      networkEdges: edges.length,
      sources: factory.sources
    }
  };
}
