// Thin JS bridge over the `wasm-physics` crate (app/public/wasm/wasm_physics.js).
//
// All data crossing the boundary is a flat Float32Array view into WASM linear
// memory, refreshed only when the memory grows. No per-frame objects are made.

import init, { PhysicsWorld } from '../wasm/wasm_physics.js';

const COLLIDER_STRIDE = 8;
const MAX_COLLIDER_SPAN = 120.0; // ignore whole-map / oversized AABBs

export class WasmPhysicsBridge {
  constructor(world, memory, allColliders) {
    this.world = world;
    this.memory = memory;
    this.colliders = allColliders || [];
    this._buffer = null;
    this.vehicleState = null;
    this.debrisMatrices = null;
    this.debrisColors = null;
    this.debrisUvs = null;
    this.events = null;
    this.stats = null;
    this.capacity = world.debris_capacity();
    this.eventStride = world.events_stride();
    this._refreshViews();
  }

  _refreshViews() {
    const buf = this.memory.buffer;
    if (buf === this._buffer) return;
    this._buffer = buf;
    const cap = this.capacity;
    this.vehicleState = new Float32Array(buf, this.world.vehicle_state_ptr(), this.world.vehicle_state_len());
    this.debrisMatrices = new Float32Array(buf, this.world.debris_matrices_ptr(), cap * 16);
    this.debrisColors = new Float32Array(buf, this.world.debris_colors_ptr(), cap * 3);
    this.debrisUvs = new Float32Array(buf, this.world.debris_uvs_ptr(), cap * 2);
    this.events = new Float32Array(buf, this.world.events_ptr(), 24 * this.eventStride);
    this.stats = new Float32Array(buf, this.world.stats_ptr(), this.world.stats_len());
  }

  setColliders(allColliders) {
    const list = allColliders || this.colliders;
    const out = [];
    let id = 0;
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      if (!c || c.obb) continue;
      const minX = c.minX, maxX = c.maxX, minZ = c.minZ, maxZ = c.maxZ;
      const minY = c.minY ?? 0;
      const maxY = c.maxY ?? c.origMaxY ?? 0;
      if (!Number.isFinite(minX) || !Number.isFinite(maxX) || !Number.isFinite(minZ) || !Number.isFinite(maxZ)) continue;
      if (maxX - minX > MAX_COLLIDER_SPAN || maxZ - minZ > MAX_COLLIDER_SPAN) continue;
      if (maxY - minY < 1.0) continue;
      // Buildings are solid, unbreakable static colliders: never flag them for WASM fracture/collapse.
      const flags = 0;
      out.push(minX, maxX, minZ, maxZ, minY, maxY, i, flags);
      id++;
    }
    const data = new Float32Array(out);
    this.count = this.world.set_colliders(data);
    this._refreshViews();
    return this.count;
  }

  // ---- Vehicle API ----
  resetVehicle(x, z, heading) {
    this.world.reset_vehicle(x, z, heading);
    this._refreshViews();
  }

  syncPose(x, z, heading) {
    this.world.sync_pose(x, z, heading);
    this._refreshViews();
  }

  setVehicleInput(throttle, steer, handbrake) {
    this.world.set_input(throttle, steer, handbrake);
  }

  setWrecked(wrecked) {
    this.world.set_wrecked(!!wrecked);
  }

  setAxles(profile) {
    if (this.axles === profile?.id) return;
    this.world.set_axles(profile?.wheelbase ?? 2.76, profile?.track ?? 1.56, profile?.wheelCount ?? 4);
    this.axles = profile?.id;
  }

  setSpeedCap(capMs, accel, brake) {
    this.world.set_speed_cap(capMs, accel, brake);
  }

  step(dt) {
    this.world.step(dt);
    this._refreshViews();
  }

  // ---- Debris/event accessors ----
  debrisCount() {
    return this.world.debris_count();
  }

  eventsCount() {
    return this.world.events_count();
  }

  clearEvents() {
    this.world.clear_events();
  }
}

/**
 * Load the wasm module and build a physics world fed with the city colliders.
 * Returns `null` (and logs) if the WASM package is missing — the arcade fallback stays active.
 */
export async function initWasmPhysics(allColliders) {
  let timer;
  try {
    const wasm = await Promise.race([
      init(),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('WASM physics init timed out')), 6000);
      })
    ]);
    clearTimeout(timer);
    const memory = wasm.memory;
    const world = new PhysicsWorld();
    const bridge = new WasmPhysicsBridge(world, memory, allColliders);
    const count = bridge.setColliders(allColliders);
    console.info(`[wasm-physics] loaded: ${count} colliders registered`);
    return bridge;
  } catch (err) {
    clearTimeout(timer);
    console.warn('[wasm-physics] unavailable, using JS arcade fallback:', err);
    return null;
  }
}
