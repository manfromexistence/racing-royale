//! `wasm-physics` — Racing Royale simulation core.
//!
//! Owns the vehicle Pacejka solver, the collider spatial hash, and the building
//! destruction / debris rigid-body stepping. All JS interaction goes through flat
//! `Float32Array` buffers over WASM linear memory (zero per-frame allocations).

mod destruction;
mod spatial;
mod vehicle;

use destruction::DebrisField;
use glam::Vec3;
use spatial::{SpatialHash, FLAG_BUILDING};
use vehicle::{Vehicle, MASS, STATE_STRIDE};
use wasm_bindgen::prelude::*;

const FIXED_DT: f32 = 1.0 / 120.0;
const MAX_SUBSTEPS: u32 = 10;
const CAR_RADIUS: f32 = 1.15;
const EVENT_STRIDE: usize = 8;
const MAX_EVENTS: usize = 24;
const STATS_STRIDE: usize = 16;

/// Closing speed (m/s) at which a building wall starts to fracture.
const BREAK_SPEED: f32 = 5.0;
/// Closing speed (m/s) at which the whole building collapses top-down.
const COLLAPSE_SPEED: f32 = 24.0;

/// 2D swept ray vs AABB. Returns (t, nx, nz, inside_depth).
fn sweep_box(
    px: f32,
    pz: f32,
    dx: f32,
    dz: f32,
    minx: f32,
    maxx: f32,
    minz: f32,
    maxz: f32,
) -> Option<(f32, f32, f32, f32)> {
    if px >= minx && px <= maxx && pz >= minz && pz <= maxz {
        // The start point already overlaps this expanded AABB. Pick the face whose
        // outward normal opposes the travel direction (the face the vehicle came in
        // through / is driving into), otherwise the true smallest-penetration face.
        let dl = px - minx;
        let dr = maxx - px;
        let dt = pz - minz;
        let db = maxz - pz;
        let mv = (dx * dx + dz * dz).sqrt();
        let sides = [
            (dl, -1.0f32, 0.0f32),
            (dr, 1.0f32, 0.0f32),
            (dt, 0.0f32, -1.0f32),
            (db, 0.0f32, 1.0f32),
        ];
        let mut best_score = f32::INFINITY;
        let mut best_depth = f32::INFINITY;
        let mut nx = 0.0f32;
        let mut nz = 0.0f32;
        for &(depth, sx, sz) in sides.iter() {
            let opposing = mv > 1e-6 && (sx * dx + sz * dz) / mv < -0.2;
            let score = if opposing { depth * 0.2 } else { depth + 2.0 };
            if score < best_score {
                best_score = score;
                best_depth = depth;
                nx = sx;
                nz = sz;
            }
        }
        return Some((0.0, nx, nz, best_depth));
    }
    let mut tmin = 0.0f32;
    let mut tmax = 1.0f32;
    let mut nx = 0.0f32;
    let mut nz = 0.0f32;
    if dx.abs() < 1e-9 {
        if px < minx || px > maxx {
            return None;
        }
    } else {
        let inv = 1.0 / dx;
        let mut t1 = (minx - px) * inv;
        let mut t2 = (maxx - px) * inv;
        let mut n = -1.0f32;
        if t1 > t2 {
            core::mem::swap(&mut t1, &mut t2);
            n = 1.0;
        }
        if t1 > tmin {
            tmin = t1;
            nx = n;
            nz = 0.0;
        }
        if t2 < tmax {
            tmax = t2;
        }
        if tmin > tmax {
            return None;
        }
    }
    if dz.abs() < 1e-9 {
        if pz < minz || pz > maxz {
            return None;
        }
    } else {
        let inv = 1.0 / dz;
        let mut t1 = (minz - pz) * inv;
        let mut t2 = (maxz - pz) * inv;
        let mut n = -1.0f32;
        if t1 > t2 {
            core::mem::swap(&mut t1, &mut t2);
            n = 1.0;
        }
        if t1 > tmin {
            tmin = t1;
            nx = 0.0;
            nz = n;
        }
        if t2 < tmax {
            tmax = t2;
        }
        if tmin > tmax {
            return None;
        }
    }
    Some((tmin, nx, nz, 0.0))
}

#[wasm_bindgen]
pub struct PhysicsWorld {
    vehicle: Vehicle,
    spatial: SpatialHash,
    debris: DebrisField,
    accumulator: f32,
    state: Vec<f32>,
    events: Vec<f32>,
    event_count: u32,
    stats: Vec<f32>,
    candidates: Vec<u32>,
    total_impacts: u32,
    total_fractures: u32,
    total_resolves: u32,
    dbg_nx: f32,
    dbg_nz: f32,
    dbg_depth: f32,
    dbg_t: f32,
    dbg_closing: f32,
}

impl Default for PhysicsWorld {
    fn default() -> Self {
        Self::new()
    }
}

#[wasm_bindgen]
impl PhysicsWorld {
    #[wasm_bindgen(constructor)]
    pub fn new() -> PhysicsWorld {
        PhysicsWorld {
            vehicle: Vehicle::new(),
            spatial: SpatialHash::new(),
            debris: DebrisField::new(),
            accumulator: 0.0,
            state: vec![0.0; STATE_STRIDE],
            events: vec![0.0; MAX_EVENTS * EVENT_STRIDE],
            event_count: 0,
            stats: vec![0.0; STATS_STRIDE],
            candidates: Vec::new(),
            total_impacts: 0,
            total_fractures: 0,
            total_resolves: 0,
            dbg_nx: 0.0,
            dbg_nz: 0.0,
            dbg_depth: 0.0,
            dbg_t: 0.0,
            dbg_closing: 0.0,
        }
    }

    /// data = [minX, maxX, minZ, maxZ, minY, maxY, id, flags] repeated per collider.
    /// flags bit 0 = destructible building.
    pub fn set_colliders(&mut self, data: &[f32]) -> u32 {
        self.spatial.build(data);
        self.spatial.colliders.len() as u32
    }

    pub fn collider_count(&self) -> u32 {
        self.spatial.colliders.len() as u32
    }

    /// Move the vehicle without changing its velocity (used when JS clamps it at a boundary).
    pub fn sync_pose(&mut self, x: f32, z: f32, heading: f32) {
        self.vehicle.x = x;
        self.vehicle.z = z;
        self.vehicle.heading = heading;
        self.vehicle.prev_x = x;
        self.vehicle.prev_z = z;
        self.vehicle.prev_heading = heading;
    }

    pub fn reset_vehicle(&mut self, x: f32, z: f32, heading: f32) {
        self.vehicle.reset(x, z, heading);
        self.accumulator = 0.0;
        self.vehicle.write_state(&mut self.state, 1.0);
    }

    pub fn set_input(&mut self, throttle: f32, steer: f32, handbrake: f32) {
        self.vehicle.throttle = throttle.clamp(-1.0, 1.0);
        self.vehicle.steer_input = steer.clamp(-1.0, 1.0);
        self.vehicle.handbrake = handbrake.clamp(0.0, 1.0);
    }

    // Keep four tire force channels. A single wheel uses two coincident half-load contacts.
    pub fn set_axles(&mut self, wheelbase: f32, track: f32, count: u32) {
        self.vehicle.wheelbase = wheelbase.clamp(0.8, 8.0);
        self.vehicle.track = if count == 2 { 0.0 } else { track.clamp(0.4, 4.0) };
        self.vehicle.front_track = if count < 4 { 0.0 } else { self.vehicle.track };
    }

    pub fn set_wrecked(&mut self, wrecked: bool) {
        self.vehicle.is_wrecked = wrecked;
    }

    /// Sync the HUD speed preset: top speed cap (m/s) and braking/power scale.
    pub fn set_speed_cap(&mut self, cap_ms: f32, accel: f32, brake: f32) {
        self.vehicle.speed_cap = cap_ms.max(1.0);
        self.vehicle.accel_scale = accel.max(1.0);
        self.vehicle.brake_scale = brake.max(1.0);
    }

    /// Advance the simulation by `dt` seconds of real time. Internally fixed 120 Hz.
    pub fn step(&mut self, dt: f32) {
        self.events.fill(0.0);
        self.event_count = 0;

        self.accumulator += dt.clamp(0.0, 0.12);
        let mut steps = 0u32;
        while self.accumulator >= FIXED_DT && steps < MAX_SUBSTEPS {
            self.fixed_step(FIXED_DT);
            self.accumulator -= FIXED_DT;
            steps += 1;
        }
        if steps == MAX_SUBSTEPS {
            self.accumulator = 0.0;
        }
        let alpha = (self.accumulator / FIXED_DT).clamp(0.0, 1.0);
        self.vehicle.write_state(&mut self.state, alpha);
        self.debris.export();

        self.stats[0] = self.debris.count as f32;
        self.stats[1] = self.debris.sleeping_count as f32;
        self.stats[2] = self.debris.awake_count as f32;
        self.stats[3] = self.total_impacts as f32;
        self.stats[4] = self.total_fractures as f32;
        self.stats[5] = self.spatial.colliders.len() as f32;
        self.stats[6] = self.total_resolves as f32;
        self.stats[7] = self.dbg_closing;
        self.stats[8] = self.dbg_nx;
        self.stats[9] = self.dbg_nz;
        self.stats[10] = self.dbg_depth;
        self.stats[11] = self.dbg_t;
    }

    // ---- Flat buffer accessors (ptr into WASM linear memory, stable for the world's lifetime) ----

    pub fn vehicle_state_ptr(&self) -> u32 {
        self.state.as_ptr() as u32
    }

    pub fn vehicle_state_len(&self) -> u32 {
        self.state.len() as u32
    }

    pub fn debris_matrices_ptr(&self) -> u32 {
        self.debris.matrices.as_ptr() as u32
    }

    pub fn debris_colors_ptr(&self) -> u32 {
        self.debris.colors.as_ptr() as u32
    }

    pub fn debris_uvs_ptr(&self) -> u32 {
        self.debris.uvs.as_ptr() as u32
    }

    pub fn debris_count(&self) -> u32 {
        self.debris.count
    }

    pub fn debris_capacity(&self) -> u32 {
        destruction::DEBRIS_CAP as u32
    }

    pub fn events_ptr(&self) -> u32 {
        self.events.as_ptr() as u32
    }

    pub fn events_count(&self) -> u32 {
        self.event_count
    }

    pub fn events_stride(&self) -> u32 {
        EVENT_STRIDE as u32
    }

    pub fn clear_events(&mut self) {
        self.event_count = 0;
    }

    pub fn stats_ptr(&self) -> u32 {
        self.stats.as_ptr() as u32
    }

    pub fn stats_len(&self) -> u32 {
        self.stats.len() as u32
    }

    /// Read-only diagnostic: run the same swept query as the collision solver.
    pub fn debug_sweep(&mut self, px: f32, pz: f32, cx: f32, cz: f32) -> Vec<f32> {
        let dx = cx - px;
        let dz = cz - pz;
        let min_x = px.min(cx) - CAR_RADIUS;
        let max_x = px.max(cx) + CAR_RADIUS;
        let min_z = pz.min(cz) - CAR_RADIUS;
        let max_z = pz.max(cz) + CAR_RADIUS;
        self.candidates.clear();
        {
            let list = self.spatial.query(min_x, max_x, min_z, max_z);
            self.candidates.extend_from_slice(list);
        }
        let cand = self.candidates.clone();
        let mut hits = 0.0f32;
        let mut skipped = 0.0f32;
        let mut best_t = f32::INFINITY;
        let mut best_id = -1.0f32;
        for &ci in cand.iter() {
            let col = &self.spatial.colliders[ci as usize];
            if col.destroyed || col.max_y < 0.15 || col.min_y > 1.5 {
                skipped += 1.0;
                continue;
            }
            let bx0 = col.min_x - CAR_RADIUS;
            let bx1 = col.max_x + CAR_RADIUS;
            let bz0 = col.min_z - CAR_RADIUS;
            let bz1 = col.max_z + CAR_RADIUS;
            if let Some((t, _nx, _nz, _d)) = sweep_box(px, pz, dx, dz, bx0, bx1, bz0, bz1) {
                hits += 1.0;
                if t < best_t {
                    best_t = t;
                    best_id = col.id as f32;
                }
            }
        }
        vec![
            cand.len() as f32,
            hits,
            skipped,
            if best_t.is_finite() { best_t } else { -1.0 },
            best_id,
        ]
    }

    pub fn debug_cell_count(&self, x: f32, z: f32) -> u32 {
        self.spatial.debug_cell_count(x, z)
    }

    pub fn debug_has_id(&self, id: u32) -> bool {
        self.spatial.debug_has_id(id)
    }
}

impl PhysicsWorld {
    fn fixed_step(&mut self, dt: f32) {
        self.vehicle.step(dt);
        self.resolve_vehicle_collisions();
        self.debris.step(dt);
    }

    fn push_event(&mut self, kind: u32, x: f32, y: f32, z: f32, nx: f32, nz: f32, impulse: f32, id: u32) {
        let idx = self.event_count as usize;
        if idx >= MAX_EVENTS {
            return;
        }
        let base = idx * EVENT_STRIDE;
        self.events[base] = kind as f32;
        self.events[base + 1] = x;
        self.events[base + 2] = y;
        self.events[base + 3] = z;
        self.events[base + 4] = nx;
        self.events[base + 5] = nz;
        self.events[base + 6] = impulse;
        self.events[base + 7] = id as f32;
        self.event_count += 1;
    }

    fn resolve_vehicle_collisions(&mut self) {
        for _ in 0..3 {
            if !self.resolve_one_hit() {
                break;
            }
        }
    }

    /// Sweep the vehicle centre segment (expanded by the car radius) against nearby
    /// colliders, resolve the earliest hit, and trigger destruction when it qualifies.
    fn resolve_one_hit(&mut self) -> bool {
        let px = self.vehicle.prev_x;
        let pz = self.vehicle.prev_z;
        let cx = self.vehicle.x;
        let cz = self.vehicle.z;
        let dx = cx - px;
        let dz = cz - pz;

        // Vehicle vertical span ~0..1.5 m; skip overhead/no-floor colliders.
        let min_x = px.min(cx) - CAR_RADIUS;
        let max_x = px.max(cx) + CAR_RADIUS;
        let min_z = pz.min(cz) - CAR_RADIUS;
        let max_z = pz.max(cz) + CAR_RADIUS;

        self.candidates.clear();
        {
            let list = self.spatial.query(min_x, max_x, min_z, max_z);
            self.candidates.extend_from_slice(list);
        }
        if self.candidates.is_empty() {
            return false;
        }

        // Find the earliest hit across candidates.
        let mut best_t = f32::INFINITY;
        let mut best_nx = 0.0f32;
        let mut best_nz = 0.0f32;
        let mut best_depth = 0.0f32;
        let mut best_ci: i32 = -1;

        let n = self.candidates.len();
        for k in 0..n {
            let ci = self.candidates[k] as usize;
            let col = &self.spatial.colliders[ci];
            if col.destroyed || col.max_y < 0.15 || col.min_y > 1.5 {
                continue;
            }
            let bx0 = col.min_x - CAR_RADIUS;
            let bx1 = col.max_x + CAR_RADIUS;
            let bz0 = col.min_z - CAR_RADIUS;
            let bz1 = col.max_z + CAR_RADIUS;
            if let Some((t, nx, nz, depth)) = sweep_box(px, pz, dx, dz, bx0, bx1, bz0, bz1) {
                let hx = px + dx * t;
                let hz = pz + dz * t;
                if SpatialHash::is_breached(col, hx, 0.7, hz) {
                    continue;
                }
                if t < best_t {
                    best_t = t;
                    best_nx = nx;
                    best_nz = nz;
                    best_depth = depth;
                    best_ci = ci as i32;
                }
            }
        }

        if best_ci < 0 {
            return false;
        }

        let ci = best_ci as usize;
        let (col_id, col_flags, col_destroyed) = {
            let c = &self.spatial.colliders[ci];
            (c.id, c.flags, c.destroyed)
        };
        if col_destroyed {
            return false;
        }

        self.total_resolves += 1;
        let nx = best_nx;
        let nz = best_nz;
        let hx = px + dx * best_t;
        let hz = pz + dz * best_t;

        // Push the car out of the collider.
        if best_depth > 0.0 {
            self.vehicle.x = px + nx * (best_depth + 0.02);
            self.vehicle.z = pz + nz * (best_depth + 0.02);
        } else {
            self.vehicle.x = hx + nx * 0.05;
            self.vehicle.z = hz + nz * 0.05;
        }

        // Reflect velocity along the contact normal.
        let (vx, vz) = self.vehicle.world_velocity();
        let vn = vx * nx + vz * nz;
        let closing = (-vn).max(0.0);
        self.dbg_nx = nx;
        self.dbg_nz = nz;
        self.dbg_depth = best_depth;
        self.dbg_t = best_t;
        self.dbg_closing = closing;
        if vn < 0.0 {
            let e = 0.10f32;
            let vx2 = vx - (1.0 + e) * vn * nx;
            let vz2 = vz - (1.0 + e) * vn * nz;
            let (sh, ch) = self.vehicle.heading.sin_cos();
            self.vehicle.v_long = vx2 * sh + vz2 * ch;
            self.vehicle.v_lat = vx2 * ch - vz2 * sh;
            self.vehicle.yaw_rate *= 0.62;
        }

        if closing > 0.65 {
            let impulse = MASS * closing;
            let is_building = (col_flags & FLAG_BUILDING) != 0;
            let contact = Vec3::new(hx, 0.7, hz);
            let car_vel = Vec3::new(vx, 0.0, vz);
            let mut kind = 2u32;

            if is_building && closing > BREAK_SPEED {
                let half_w = (1.2 + closing * 0.14).clamp(1.7, 5.5);
                let open = self.spatial.open_breach(ci, nx, nz, hx, 0.7, hz, half_w);
                let eject = closing.clamp(1.0, 60.0);
                let seed = col_id
                    .wrapping_mul(2654435761)
                    ^ (hx * 13.0) as u32
                    ^ ((hz * 17.0) as u32).wrapping_mul(97);
                self.debris.fracture_slice(
                    open.axis, open.face, open.u_min, open.u_max, open.y_min, open.y_max, nx, nz,
                    contact, car_vel, eject, seed,
                );
                self.total_fractures += 1;

                if closing > COLLAPSE_SPEED {
                    kind = 1;
                    self.spatial.mark_destroyed(ci);
                    self.debris.queue_collapse(
                        open.axis, open.face, open.u_min, open.u_max, open.y_max, open.top, nx, nz,
                        contact, car_vel, eject * 0.8, seed.wrapping_add(7),
                    );
                } else {
                    kind = 0;
                }
            }

            self.total_impacts += 1;
            self.push_event(kind, hx, 0.7, hz, nx, nz, impulse, col_id);
        }
        true
    }
}
