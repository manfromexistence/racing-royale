//! Static AABB colliders + uniform spatial hash for the city block colliders.
//!
//! Untouched buildings cost one AABB entry and one hash lookup cell; nothing is
//! allocated per query (the candidate list is reused).

use std::collections::HashMap;

const CELL: f32 = 32.0;
pub const FLAG_BUILDING: u32 = 1;

#[derive(Clone, Copy)]
pub struct Breach {
    /// 0 = breach spans along X (wall normal is +/- X), 1 = along Z.
    pub axis: u8,
    pub u_min: f32,
    pub u_max: f32,
    pub y_min: f32,
    pub y_max: f32,
}

#[derive(Clone)]
pub struct Collider {
    pub min_x: f32,
    pub max_x: f32,
    pub min_z: f32,
    pub max_z: f32,
    pub min_y: f32,
    pub max_y: f32,
    pub id: u32,
    pub flags: u32,
    pub destroyed: bool,
    pub breaches: Vec<Breach>,
}

pub struct BreachOpening {
    pub axis: u8,
    /// World coordinate of the impacted wall plane.
    pub face: f32,
    pub u_min: f32,
    pub u_max: f32,
    pub y_min: f32,
    pub y_max: f32,
    pub top: f32,
}

pub struct SpatialHash {
    pub colliders: Vec<Collider>,
    cells: HashMap<i64, Vec<u32>>,
    stamp: Vec<u32>,
    current_stamp: u32,
    scratch: Vec<u32>,
}

impl SpatialHash {
    pub fn new() -> Self {
        Self {
            colliders: Vec::new(),
            cells: HashMap::new(),
            stamp: Vec::new(),
            current_stamp: 0,
            scratch: Vec::new(),
        }
    }

    #[inline]
    fn key(ix: i32, iz: i32) -> i64 {
        ((ix as i64) << 32) ^ (iz as i64 & 0xffff_ffff)
    }

    pub fn clear(&mut self) {
        self.colliders.clear();
        self.cells.clear();
        self.stamp.clear();
    }

    /// data = [minX, maxX, minZ, maxZ, minY, maxY, id, flags] per collider.
    pub fn build(&mut self, data: &[f32]) {
        self.clear();
        let count = data.len() / 8;
        self.colliders.reserve(count);
        self.stamp.resize(count, 0);
        for i in 0..count {
            let b = &data[i * 8..i * 8 + 8];
            let col = Collider {
                min_x: b[0].min(b[1]),
                max_x: b[0].max(b[1]),
                min_z: b[2].min(b[3]),
                max_z: b[2].max(b[3]),
                min_y: b[4],
                max_y: b[5],
                id: b[6] as u32,
                flags: b[7] as u32,
                destroyed: false,
                breaches: Vec::new(),
            };
            if col.max_x - col.min_x <= 0.0 || col.max_z - col.min_z <= 0.0 {
                continue;
            }
            let idx = self.colliders.len() as u32;
            let ix0 = (col.min_x / CELL).floor() as i32;
            let ix1 = (col.max_x / CELL).floor() as i32;
            let iz0 = (col.min_z / CELL).floor() as i32;
            let iz1 = (col.max_z / CELL).floor() as i32;
            // Guard against absurd huge colliders (e.g. whole-map bounds) blowing up the grid
            if (ix1 - ix0) > 512 || (iz1 - iz0) > 512 {
                self.colliders.push(col);
                continue;
            }
            for ix in ix0..=ix1 {
                for iz in iz0..=iz1 {
                    self.cells.entry(Self::key(ix, iz)).or_default().push(idx);
                }
            }
            self.colliders.push(col);
        }
    }

    pub fn debug_cell_count(&self, x: f32, z: f32) -> u32 {
        let ix = (x / CELL).floor() as i32;
        let iz = (z / CELL).floor() as i32;
        self.cells.get(&Self::key(ix, iz)).map(|v| v.len() as u32).unwrap_or(0)
    }

    pub fn debug_has_id(&self, id: u32) -> bool {
        self.colliders.iter().any(|c| c.id == id)
    }

    /// Gather unique collider indices overlapping the world-space AABB.
    pub fn query(&mut self, min_x: f32, max_x: f32, min_z: f32, max_z: f32) -> &[u32] {
        self.scratch.clear();
        self.current_stamp = self.current_stamp.wrapping_add(1);
        if self.current_stamp == 0 {
            for s in self.stamp.iter_mut() {
                *s = 0;
            }
            self.current_stamp = 1;
        }
        let stamp = self.current_stamp;
        let ix0 = (min_x / CELL).floor() as i32;
        let ix1 = (max_x / CELL).floor() as i32;
        let iz0 = (min_z / CELL).floor() as i32;
        let iz1 = (max_z / CELL).floor() as i32;
        // Clamp extreme queries (high-speed sweeps) to a sane cell count.
        if (ix1 - ix0) > 256 {
            return &self.scratch;
        }
        if (iz1 - iz0) > 256 {
            return &self.scratch;
        }
        for ix in ix0..=ix1 {
            for iz in iz0..=iz1 {
                if let Some(list) = self.cells.get(&Self::key(ix, iz)) {
                    for &ci in list.iter() {
                        let i = ci as usize;
                        if self.stamp[i] != stamp {
                            self.stamp[i] = stamp;
                            self.scratch.push(ci);
                        }
                    }
                }
            }
        }
        &self.scratch
    }

    /// True when a contact at (x, y, z) falls inside an already-opened breach on this collider.
    pub fn is_breached(col: &Collider, x: f32, y: f32, z: f32) -> bool {
        for b in col.breaches.iter() {
            let u = if b.axis == 0 { z } else { x };
            if y >= b.y_min && y <= b.y_max && u >= b.u_min && u <= b.u_max {
                return true;
            }
        }
        false
    }

    /// Punch a breach opening into the collider and return the clamped wall span for chunk generation.
    pub fn open_breach(&mut self, ci: usize, nx: f32, nz: f32, x: f32, y: f32, z: f32, half_w: f32) -> BreachOpening {
        let col = &mut self.colliders[ci];
        // Normal points along X or Z. Wall runs perpendicular to the hit normal.
        let axis = if nx.abs() >= nz.abs() { 0u8 } else { 1u8 };
        let (u_min, u_max) = if axis == 0 {
            (col.min_z, col.max_z)
        } else {
            (col.min_x, col.max_x)
        };
        let face = if axis == 0 {
            if nx >= 0.0 { col.max_x } else { col.min_x }
        } else if nz >= 0.0 {
            col.max_z
        } else {
            col.min_z
        };
        let center_u = if axis == 0 { z } else { x };
        let lo = (center_u - half_w).max(u_min);
        let hi = (center_u + half_w).min(u_max);
        let y_min = (y - 1.4).max(0.0);
        let y_max = (y + 2.4).min(col.max_y);
        col.breaches.push(Breach {
            axis,
            u_min: lo,
            u_max: hi,
            y_min,
            y_max,
        });
        BreachOpening {
            axis,
            face,
            u_min: lo,
            u_max: hi,
            y_min,
            y_max,
            top: col.max_y,
        }
    }

    pub fn mark_destroyed(&mut self, ci: usize) {
        if let Some(c) = self.colliders.get_mut(ci) {
            c.destroyed = true;
        }
    }
}
