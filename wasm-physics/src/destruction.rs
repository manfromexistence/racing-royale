//! Impact fracture + instanced debris solver.
//!
//! - Building walls fracture into structural slab / panel / pillar chunks laid out
//!   deterministically along the impacted wall span (not uniform cubes).
//! - All debris is a fixed pool of `DEBRIS_CAP` rigid bodies (FIFO recycling), stepped
//!   at the same 120 Hz fixed timestep and put to sleep as soon as it settles.
//! - Rendering data is exported as a flat matrix/color/uv buffer for one InstancedMesh.

use glam::{Mat4, Quat, Vec3};

pub const DEBRIS_CAP: usize = 384;

const GRAVITY: f32 = 9.81;
const SLEEP_LIN2: f32 = 0.05 * 0.05;
const SLEEP_ANG2: f32 = 0.10 * 0.10;
const SLEEP_TIME: f32 = 0.10;

struct Rng(u32);

impl Rng {
    fn new(seed: u32) -> Self {
        Rng(if seed == 0 { 0x9e3779b9 } else { seed })
    }
    #[inline]
    fn next(&mut self) -> u32 {
        let mut x = self.0;
        x ^= x << 13;
        x ^= x >> 17;
        x ^= x << 5;
        self.0 = x;
        x
    }
    #[inline]
    fn f(&mut self) -> f32 {
        (self.next() >> 8) as f32 / 16777216.0
    }
    #[inline]
    fn range(&mut self, a: f32, b: f32) -> f32 {
        a + (b - a) * self.f()
    }
}

#[derive(Clone)]
struct Debris {
    active: bool,
    sleeping: bool,
    pos: Vec3,
    vel: Vec3,
    rot: Quat,
    ang_vel: Vec3,
    half: Vec3,
    mass: f32,
    inv_mass: f32,
    sleep_timer: f32,
    color: [f32; 3],
    uv: [f32; 2],
    age: f32,
}

impl Debris {
    fn empty() -> Self {
        Self {
            active: false,
            sleeping: false,
            pos: Vec3::ZERO,
            vel: Vec3::ZERO,
            rot: Quat::IDENTITY,
            ang_vel: Vec3::ZERO,
            half: Vec3::splat(0.5),
            mass: 1.0,
            inv_mass: 1.0,
            sleep_timer: 0.0,
            color: [0.5, 0.5, 0.5],
            uv: [0.0, 0.0],
            age: 0.0,
        }
    }
}

struct PendingSpawn {
    delay: f32,
    axis: u8,
    face: f32,
    u_min: f32,
    u_max: f32,
    y0: f32,
    y1: f32,
    nx: f32,
    nz: f32,
    impact: Vec3,
    vel: Vec3,
    eject: f32,
    seed: u32,
}

pub struct DebrisField {
    bodies: Vec<Debris>,
    next: usize,
    pub matrices: Vec<f32>,
    pub colors: Vec<f32>,
    pub uvs: Vec<f32>,
    pub count: u32,
    pub awake_count: u32,
    pub sleeping_count: u32,
    rng: Rng,
    pending: Vec<PendingSpawn>,
}

impl DebrisField {
    pub fn new() -> Self {
        Self {
            bodies: vec![Debris::empty(); DEBRIS_CAP],
            next: 0,
            matrices: vec![0.0; DEBRIS_CAP * 16],
            colors: vec![0.0; DEBRIS_CAP * 3],
            uvs: vec![0.0; DEBRIS_CAP * 2],
            count: 0,
            awake_count: 0,
            sleeping_count: 0,
            rng: Rng::new(0x1234_5678),
            pending: Vec::new(),
        }
    }

    #[allow(dead_code)]
    pub fn clear(&mut self) {
        for b in self.bodies.iter_mut() {
            b.active = false;
            b.sleeping = false;
        }
        self.next = 0;
        self.pending.clear();
        self.count = 0;
        self.awake_count = 0;
        self.sleeping_count = 0;
    }

    #[allow(dead_code)]
    pub fn active_count(&self) -> u32 {
        self.bodies.iter().filter(|b| b.active).count() as u32
    }

    #[allow(dead_code)]
    pub fn sleeping_count(&self) -> u32 {
        self.bodies.iter().filter(|b| b.active && b.sleeping).count() as u32
    }

    fn palette(rng: &mut Rng) -> [f32; 3] {
        // Brick, limestone, concrete, sandstone tones
        let tones = [
            [0.52, 0.30, 0.23],
            [0.62, 0.59, 0.53],
            [0.50, 0.50, 0.49],
            [0.66, 0.55, 0.42],
            [0.42, 0.42, 0.45],
        ];
        let base = tones[(rng.next() as usize) % tones.len()];
        let j = rng.range(0.88, 1.08);
        [base[0] * j, base[1] * j, base[2] * j]
    }

    fn spawn(
        &mut self,
        pos: Vec3,
        half: Vec3,
        vel: Vec3,
        ang_vel: Vec3,
        color: [f32; 3],
        uv: [f32; 2],
    ) {
        // FIFO ring buffer: recycles the oldest slot once the pool is full.
        let idx = self.next;
        self.next = (self.next + 1) % DEBRIS_CAP;
        let vol = 8.0 * half.x * half.y * half.z;
        let mass = (vol * 190.0).max(3.0);
        let b = &mut self.bodies[idx];
        b.active = true;
        b.sleeping = false;
        b.pos = pos;
        b.vel = vel;
        b.rot = Quat::from_euler(
            glam::EulerRot::XYZ,
            self.rng.range(-0.35, 0.35),
            self.rng.range(-0.6, 0.6),
            self.rng.range(-0.35, 0.35),
        );
        b.ang_vel = ang_vel;
        b.half = half;
        b.mass = mass;
        b.inv_mass = 1.0 / mass;
        b.sleep_timer = 0.0;
        b.color = color;
        b.uv = uv;
        b.age = 0.0;
    }

    #[allow(dead_code)]
    fn wake_near(&mut self, center: Vec3, radius: f32) {
        let r2 = radius * radius;
        for b in self.bodies.iter_mut() {
            if b.active && b.sleeping && b.pos.distance_squared(center) < r2 {
                b.sleeping = false;
                b.sleep_timer = 0.0;
            }
        }
    }

    /// Fracture one wall slice [y0..y1] of a breach into structural chunks.
    ///
    /// axis: 0 => wall normal is along X (wall runs along Z, `face` is the X plane),
    ///       1 => wall normal is along Z (wall runs along X, `face` is the Z plane).
    #[allow(clippy::too_many_arguments)]
    pub fn fracture_slice(
        &mut self,
        axis: u8,
        face: f32,
        u_min: f32,
        u_max: f32,
        y0: f32,
        y1: f32,
        nx: f32,
        nz: f32,
        impact: Vec3,
        car_vel: Vec3,
        eject: f32,
        seed: u32,
    ) {
        let width = (u_max - u_min).max(0.8);
        let height = (y1 - y0).max(0.6);
        // Aim for ~10-16 chunks per slice: 2-4 columns x 2-4 rows, with jitter.
        let cols = ((width / 1.7).ceil() as i32).clamp(2, 4);
        let rows = ((height / 1.15).ceil() as i32).clamp(2, 4);
        let thick = Vec3::splat(0.0); // placeholder for type clarity
        let _ = thick;
        let wall_thick = 0.42_f32;
        let mut rng = Rng::new(seed);

        // Outer shell split into panels: jitter the split lines so the fragments
        // read as real masonry breakage rather than a uniform grid.
        let mut u_cuts: Vec<f32> = Vec::with_capacity(cols as usize + 1);
        for c in 0..=cols {
            let t = c as f32 / cols as f32;
            let jitter = if c == 0 || c == cols { 0.0 } else { rng.range(-0.12, 0.12) };
            u_cuts.push(u_min + width * (t + jitter / cols as f32));
        }
        let mut y_cuts: Vec<f32> = Vec::with_capacity(rows as usize + 1);
        for r in 0..=rows {
            let t = r as f32 / rows as f32;
            let jitter = if r == 0 || r == rows { 0.0 } else { rng.range(-0.12, 0.12) };
            y_cuts.push(y0 + height * (t + jitter / rows as f32));
        }

        for r in 0..rows as usize {
            for c in 0..cols as usize {
                let uc0 = u_cuts[c];
                let uc1 = u_cuts[c + 1];
                let yc0 = y_cuts[r];
                let yc1 = y_cuts[r + 1];
                let cu = (uc0 + uc1) * 0.5;
                let cy = (yc0 + yc1) * 0.5;
                let du = (uc1 - uc0).max(0.25);
                let dv = (yc1 - yc0).max(0.25);
                let dd = wall_thick * rng.range(0.75, 1.15);

                // ~1 in 5 chunks is a thin pilaster / slab piece for structural variety
                let (su, sv) = if rng.next() % 5 == 0 {
                    (du * 0.42, dv * 1.05)
                } else {
                    (du * 0.94, dv * 0.92)
                };

                // Outward offset from the wall plane
                let outward = wall_thick * 0.5 + 0.06;
                let pos = if axis == 0 {
                    Vec3::new(face + nx * outward, cy, cu)
                } else {
                    Vec3::new(cu, cy, face + nz * outward)
                };
                let half = if axis == 0 {
                    Vec3::new(dd * 0.5, sv * 0.5, su * 0.5)
                } else {
                    Vec3::new(su * 0.5, sv * 0.5, dd * 0.5)
                };

                // Eject with the car's velocity, burst outward from the wall plane,
                // and radiate slightly from the impact point (stress-joint transfer).
                let to_chunk = (pos - impact).normalize_or_zero();
                let spread = rng.range(0.35, 0.95);
                let radial = to_chunk * eject * spread * 0.45;
                let outward_v = Vec3::new(nx, 0.0, nz) * eject * rng.range(0.35, 0.85);
                let up_v = Vec3::new(0.0, rng.range(0.2, 1.6) * (eject * 0.16).clamp(0.4, 3.0), 0.0);
                let vel = car_vel * rng.range(0.30, 0.62) + radial + outward_v + up_v;

                let ang_vel = Vec3::new(
                    rng.range(-2.6, 2.6),
                    rng.range(-1.8, 1.8),
                    rng.range(-2.6, 2.6),
                ) * (0.5 + eject * 0.04).clamp(0.5, 2.5);

                let color = Self::palette(&mut rng);
                // UV offset keeps whatever facade window tiling the material uses continuous.
                let uv = [cu / 3.2, cy / 3.2];

                self.spawn(pos, half, vel, ang_vel, color, uv);
            }
        }
    }

    /// Queue a progressive top-down collapse: one slice per floor, staggered in time.
    #[allow(clippy::too_many_arguments)]
    pub fn queue_collapse(
        &mut self,
        axis: u8,
        face: f32,
        u_min: f32,
        u_max: f32,
        from_y: f32,
        top_y: f32,
        nx: f32,
        nz: f32,
        impact: Vec3,
        car_vel: Vec3,
        eject: f32,
        seed: u32,
    ) {
        let floor_h = 3.2_f32;
        let mut y = top_y;
        let mut delay = 0.05_f32;
        let mut s = seed.wrapping_add(0x51ed);
        while y > from_y + 0.5 && self.pending.len() < 16 {
            let y0 = (y - floor_h).max(from_y);
            self.pending.push(PendingSpawn {
                delay,
                axis,
                face,
                u_min,
                u_max,
                y0,
                y1: y,
                nx,
                nz,
                impact,
                vel: car_vel,
                eject: eject * 0.75,
                seed: s,
            });
            delay += 0.075;
            s = s.wrapping_mul(1664525).wrapping_add(1013904223);
            y -= floor_h;
        }
    }

    pub fn step(&mut self, dt: f32) {
        // Pending collapse batches (top-down)
        if !self.pending.is_empty() {
            let mut i = 0;
            while i < self.pending.len() {
                self.pending[i].delay -= dt;
                if self.pending[i].delay <= 0.0 {
                    let p = self.pending.remove(i);
                    self.fracture_slice(
                        p.axis, p.face, p.u_min, p.u_max, p.y0, p.y1, p.nx, p.nz, p.impact,
                        p.vel, p.eject, p.seed,
                    );
                } else {
                    i += 1;
                }
            }
        }

        // Integrate awake debris bodies
        let dt2 = dt * dt;
        let _ = dt2;
        for b in self.bodies.iter_mut() {
            if !b.active || b.sleeping {
                continue;
            }
            b.age += dt;
            b.vel.y -= GRAVITY * dt;

            // Semi-implicit Euler + quaternion rotation
            b.pos += b.vel * dt;
            let ang_len = b.ang_vel.length();
            if ang_len > 1e-4 {
                let dq = Quat::from_axis_angle(b.ang_vel / ang_len, ang_len * dt);
                b.rot = (dq * b.rot).normalize();
            }

            // Ground plane (y = 0) contact
            let ground_y = b.half.y;
            let mut grounded = false;
            if b.pos.y < ground_y {
                b.pos.y = ground_y;
                grounded = true;
                if b.vel.y < 0.0 {
                    b.vel.y = -b.vel.y * 0.22;
                    if b.vel.y < 0.35 {
                        b.vel.y = 0.0;
                    }
                }
                // Ground friction
                let fr = (-5.5 * dt).exp();
                b.vel.x *= fr;
                b.vel.z *= fr;
                b.ang_vel.x *= (-6.0 * dt).exp();
                b.ang_vel.z *= (-6.0 * dt).exp();
                b.ang_vel.y *= (-3.0 * dt).exp();
            } else {
                // Air drag (small)
                let ad = (-0.15 * dt).exp();
                b.vel.x *= ad;
                b.vel.z *= ad;
            }

            // Immediate sleep once linear + angular energy fall under threshold on the ground
            if grounded
                && b.vel.length_squared() < SLEEP_LIN2
                && b.ang_vel.length_squared() < SLEEP_ANG2
            {
                b.sleep_timer += dt;
                if b.sleep_timer >= SLEEP_TIME {
                    b.sleeping = true;
                    b.vel = Vec3::ZERO;
                    b.ang_vel = Vec3::ZERO;
                }
            } else {
                b.sleep_timer = 0.0;
            }
        }
    }

    /// Compact the active bodies into flat buffers for the InstancedMesh (no allocations).
    pub fn export(&mut self) {
        let mut n = 0usize;
        let mut awake = 0u32;
        let mut sleeping = 0u32;
        for b in self.bodies.iter() {
            if !b.active {
                continue;
            }
            if n >= DEBRIS_CAP {
                break;
            }
            let size = Vec3::new(b.half.x * 2.0, b.half.y * 2.0, b.half.z * 2.0);
            let m = Mat4::from_scale_rotation_translation(size, b.rot, b.pos);
            let arr = m.to_cols_array();
            let base = n * 16;
            self.matrices[base..base + 16].copy_from_slice(&arr);
            let cbase = n * 3;
            self.colors[cbase] = b.color[0];
            self.colors[cbase + 1] = b.color[1];
            self.colors[cbase + 2] = b.color[2];
            let ubase = n * 2;
            self.uvs[ubase] = b.uv[0];
            self.uvs[ubase + 1] = b.uv[1];
            if b.sleeping {
                sleeping += 1;
            } else {
                awake += 1;
            }
            n += 1;
        }
        self.count = n as u32;
        self.awake_count = awake;
        self.sleeping_count = sleeping;
    }
}
