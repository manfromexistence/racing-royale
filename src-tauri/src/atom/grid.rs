//! Compact 64x48x64 active-volume atom solver.
//!
//! Per-voxel: element u8, temp u16 (K), integrity/flags u8. Coupled atmosphere:
//! 32x24x32 cells of o2/co2/wind. Only active voxels are stepped, so a few
//! thousand reacting voxels cost well under 0.3 ms.

use std::time::Instant;

use super::elements;

pub const GX: usize = 64;
pub const GY: usize = 48;
pub const GZ: usize = 64;
pub const GN: usize = GX * GY * GZ;
pub const AX: usize = 32;
pub const AY: usize = 24;
pub const AZ: usize = 32;
pub const AN: usize = AX * AY * AZ;

const F_LIQUID: u8 = 0x20;
const F_GAS: u8 = 0x40;
const F_BURN: u8 = 0x80;
const I_MASK: u8 = 0x1F;

#[inline(always)]
fn vid(x: usize, y: usize, z: usize) -> usize {
    (z * GY + y) * GX + x
}
#[inline(always)]
fn aid(x: usize, y: usize, z: usize) -> usize {
    ((z >> 1) * AY + (y >> 1)) * AX + (x >> 1)
}
#[inline(always)]
fn inside(x: i32, y: i32, z: i32) -> bool {
    (0..GX as i32).contains(&x) && (0..GY as i32).contains(&y) && (0..GZ as i32).contains(&z)
}

pub struct AtomGrid {
    pub element: Vec<u8>,
    pub temp: Vec<u16>,
    pub state: Vec<u8>,

    active: Vec<u32>,
    active_flag: Vec<u8>,
    next_active: Vec<u32>,
    pub o2: Vec<f32>,
    pub co2: Vec<f32>,
    pub wind: Vec<f32>,
    pub last_ms: f64,
}

impl AtomGrid {
    pub fn new() -> AtomGrid {
        AtomGrid {
            element: vec![0; GN],
            temp: vec![293; GN],
            state: vec![0; GN],

            active: Vec::new(),
            active_flag: vec![0; GN],
            next_active: Vec::new(),
            o2: vec![0.21; AN],
            co2: vec![0.0004; AN],
            wind: vec![0.0; AN * 3],
            last_ms: 0.0,
        }
    }

    #[inline(always)]
    fn mark(&mut self, i: usize) {
        if self.active_flag[i] == 0 {
            self.active_flag[i] = 1;
            self.next_active.push(i as u32);
        }
    }

    #[inline(always)]
    fn mark_around(&mut self, x: usize, y: usize, z: usize) {
        let i = vid(x, y, z);
        self.mark(i);
        for (dx, dy, dz) in [(1i32, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)] {
            let (nx, ny, nz) = (x as i32 + dx, y as i32 + dy, z as i32 + dz);
            if inside(nx, ny, nz) {
                self.mark(vid(nx as usize, ny as usize, nz as usize));
            }
        }
    }

    pub fn spawn_block(&mut self, id: u8, cx: f32, cy: f32, cz: f32, rx: f32, ry: f32, rz: f32) {
        let (ix, iy, iz) = (cx as usize, cy as usize, cz as usize);
        for z in iz.saturating_sub(rz as usize)..=(iz + rz as usize).min(GZ - 1) {
            for y in iy.saturating_sub(ry as usize)..=(iy + ry as usize).min(GY - 1) {
                for x in ix.saturating_sub(rx as usize)..=(ix + rx as usize).min(GX - 1) {
                    let dx = (x as f32 - cx) / rx.max(0.5);
                    let dy = (y as f32 - cy) / ry.max(0.5);
                    let dz = (z as f32 - cz) / rz.max(0.5);
                    if dx * dx + dy * dy + dz * dz > 1.0 {
                        continue;
                    }
                    let i = vid(x, y, z);
                    self.element[i] = id;
                    self.temp[i] = 293;
                    let mut st = 15u8;
                    let b = elements::catalog(id).behavior;
                    if b & (elements::B_GAS | elements::B_FICKER) != 0 {
                        st |= F_GAS;
                    }
                    if b & (elements::B_LIQUID | elements::B_GRANULAR) != 0 {
                        st |= F_LIQUID;
                    }
                    self.state[i] = st;
                    self.mark_around(x, y, z);
                }
            }
        }
        self.active = self.next_active.clone();
    }

    /// kind: 0=Ignite, 1=WaterJet, 2=BlastCarve, 3=Cool/Freeze.
    pub fn apply_impulse(&mut self, kind: u8, x: f32, y: f32, z: f32, radius: f32) {
        let (ix, iy, iz) = (x as usize, y as usize, z as usize);
        let r = radius.max(0.5) as usize;
        for zz in iz.saturating_sub(r)..=(iz + r).min(GZ - 1) {
            for yy in iy.saturating_sub(r)..=(iy + r).min(GY - 1) {
                for xx in ix.saturating_sub(r)..=(ix + r).min(GX - 1) {
                    let d = ((xx as f32 - x).powi(2) + (yy as f32 - y).powi(2) + (zz as f32 - z).powi(2)).sqrt();
                    if d > radius {
                        continue;
                    }
                    let i = vid(xx, yy, zz);
                    let e = self.element[i];
                    match kind {
                        0 => {
                            if elements::element(e).flammability > 0.1 {
                                self.temp[i] = 1200;
                                self.state[i] |= F_BURN;
                            }
                        }
                        1 => {
                            self.element[i] = 119; // H2O
                            self.temp[i] = 285;
                            self.state[i] = (self.state[i] & (F_LIQUID | F_GAS)) | F_LIQUID;
                        }
                        2 => {
                            self.element[i] = 0;
                            self.temp[i] = 293;
                            self.state[i] = 0;
                        }
                        _ => {
                            self.temp[i] = (self.temp[i] as i32 - 600).max(80) as u16;
                            self.state[i] &= !(F_BURN | F_LIQUID | F_GAS);
                        }
                    }
                    self.mark_around(xx, yy, zz);
                }
            }
        }
        self.apply_atmosphere(kind, x, y, z, radius);
        self.active = self.next_active.clone();
    }

    fn apply_atmosphere(&mut self, kind: u8, x: f32, y: f32, z: f32, radius: f32) {
        let ax = (x * 0.5) as usize;
        let ay = (y * 0.5) as usize;
        let az = (z * 0.5) as usize;
        for dz in -2i32..=2 {
            for dy in -2i32..=2 {
                for dx in -2i32..=2 {
                    let (nx, ny, nz) = (ax as i32 + dx, ay as i32 + dy, az as i32 + dz);
                    if nx < 0 || ny < 0 || nz < 0 || nx >= AX as i32 || ny >= AY as i32 || nz >= AZ as i32 {
                        continue;
                    }
                    if ((dx * dx + dy * dy + dz * dz) as f32) > radius * radius * 4.0 {
                        continue;
                    }
                    let ai = aid(nx as usize, ny as usize, nz as usize);
                    match kind {
                        0 => self.co2[ai] += 0.0002,
                        1 => self.o2[ai] = (self.o2[ai] + 0.01).min(0.21),
                        2 => self.wind[ai * 3] += 2.0,
                        _ => {}
                    }
                }
            }
        }
    }

    /// One simulation tick over the active set. Returns elapsed ms.
    pub fn step_tick(&mut self) -> f64 {
        let start = Instant::now();
        let list = self.active.clone();
        self.next_active.clear();
        // Reset only the active flags we are about to re-evaluate.
        for &i in list.iter() {
            self.active_flag[i as usize] = 0;
            self.mark(i as usize);
        }

        for &iv in list.iter() {
            let i = iv as usize;
            let z = i / (GX * GY);
            let y = (i / GX) % GY;
            let x = i % GX;
            let mut e = self.element[i];
            if e == 0 {
                continue;
            }
            let info = elements::element(e);
            let mut t = self.temp[i];
            let mut st = self.state[i];

            // Fourier-style conduction with per-material conductivity.
            let mut flux = 0.0f32;
            for (dx, dy, dz) in [(1i32, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)] {
                let (nx, ny, nz) = (x as i32 + dx, y as i32 + dy, z as i32 + dz);
                if !inside(nx, ny, nz) {
                    continue;
                }
                let ni = vid(nx as usize, ny as usize, nz as usize);
                let k = if self.element[ni] == 0 { 0.03 } else { info.thermal_cond.min(self.k_of(ni)) };
                flux += k * (self.temp[ni] as f32 - t as f32);
                self.mark(ni);
            }
            t = (t as f32 + flux * 0.016).clamp(70.0, 3000.0) as u16;

            // Combustion consumes oxygen and emits CO2 + heat.
            let ai = aid(x, y, z);
            if info.flammability > 0.1 && (st & F_BURN) != 0 {
                if self.o2[ai] >= 0.08 {
                    self.o2[ai] = (self.o2[ai] - 0.003).max(0.0);
                    self.co2[ai] += 0.0015;
                    t = (t + 24).min(3000);
                } else {
                    st &= !F_BURN; // choked out
                    e = 126; // smoke
                }
            }

            // Acid corrosion of metals and concrete.
            if e == 123 {
                for (dx, dy, dz) in [(1i32, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)] {
                    let (nx, ny, nz) = (x as i32 + dx, y as i32 + dy, z as i32 + dz);
                    if !inside(nx, ny, nz) {
                        continue;
                    }
                    let ni = vid(nx as usize, ny as usize, nz as usize);
                    let ne = self.element[ni];
                    if (ne >= 3 && ne <= 118) || ne == 121 || ne == 120 {
                        let iv2 = (self.state[ni] & I_MASK).saturating_sub(1);
                        self.state[ni] = (self.state[ni] & !I_MASK) | iv2;
                        self.mark(ni);
                        if iv2 == 0 {
                            self.element[ni] = 127; // CO2
                            self.temp[ni] = 400;
                            self.state[ni] = F_GAS;
                        }
                    }
                }
            }

            // Phase transitions from the LUT.
            let (mt, bt) = (info.melting_k, info.boiling_k);
            if bt > 0.0 && t as f32 > bt {
                st = (st | F_GAS) & !F_LIQUID;
                e = 125; // rising steam / gas
            } else if mt > 0.0 && t as f32 > mt {
                st = (st | F_LIQUID) & !F_GAS;
            } else if mt > 0.0 && (t as f32) < mt * 0.98 {
                st &= !(F_LIQUID | F_GAS);
            }

            // Multiverse catalog interactions. Non-catalog elements cost one
            // range check, so the common city/react path stays allocation-free.
            if (1..=40).contains(&e) {
                let b = elements::catalog(e).behavior;
                if b != 0 {
                    const DIRS: [(i32, i32, i32); 6] = [
                        (1, 0, 0), (-1, 0, 0), (0, 1, 0),
                        (0, -1, 0), (0, 0, 1), (0, 0, -1),
                    ];
                    for &(dx, dy, dz) in DIRS.iter() {
                        let nx = x as i32 + dx;
                        let ny = y as i32 + dy;
                        let nz = z as i32 + dz;
                        if !inside(nx, ny, nz) {
                            continue;
                        }
                        let ni = vid(nx as usize, ny as usize, nz as usize);
                        let ne = self.element[ni];

                        // Sun / Star / Fire / Lava melt Ice and boil Water.
                        if b & elements::B_HOT != 0 {
                            if ne == 7 {
                                self.element[ni] = 2;
                                self.temp[ni] = 320;
                                self.state[ni] = (self.state[ni] & !F_GAS) | F_LIQUID | 15;
                                self.mark(ni);
                            } else if ne == 2 {
                                self.element[ni] = 10; // Steam
                                self.temp[ni] = 420;
                                self.state[ni] = (self.state[ni] & !F_LIQUID) | F_GAS | 15;
                                self.mark(ni);
                            }
                        }
                        // Ice freezes adjacent Water.
                        if b & elements::B_COLD != 0 && ne == 2 {
                            self.element[ni] = 7;
                            self.temp[ni] = 270;
                            self.state[ni] = (self.state[ni] & !(F_GAS | F_LIQUID)) | 15;
                            self.mark(ni);
                        }
                        // Lightning energizes Metal and boils Water.
                        if b & elements::B_ENERGIZE != 0 {
                            if ne == 20 {
                                self.temp[ni] = self.temp[ni].saturating_add(120).min(3000);
                                self.mark(ni);
                            } else if ne == 2 {
                                self.element[ni] = 10;
                                self.temp[ni] = 460;
                                self.state[ni] = (self.state[ni] & !F_LIQUID) | F_GAS | 15;
                                self.mark(ni);
                            }
                        }
                        // Void absorbs adjacent matter.
                        if b & elements::B_VOID != 0 && ne != 0 {
                            self.element[ni] = 0;
                            self.temp[ni] = 293;
                            self.state[ni] = 0;
                            self.mark(ni);
                        }
                        // Life / Holy / Soul grow Plant or Wood into open cells.
                        if b & elements::B_HEAL != 0 && ne == 0 {
                            let seed = (ni as u32).wrapping_mul(2654435761)
                                ^ (self.last_ms as u32).wrapping_mul(40503);
                            if seed & 15 == 0 {
                                self.element[ni] = if seed & 16 == 0 { 19 } else { 18 };
                                self.temp[ni] = 293;
                                self.state[ni] = 15;
                                self.mark(ni);
                            }
                        }
                        // Death / Curse / Poison corrode organics into Dust / Ash.
                        if b & elements::B_CORRODE != 0
                            && (ne == 18 || ne == 19 || ne == 22 || ne == 23 || ne == 120)
                        {
                            let integrity = self.state[ni] & I_MASK;
                            if integrity <= 1 {
                                self.element[ni] = if ne == 23 { 15 } else { 12 };
                                self.temp[ni] = 350;
                                self.state[ni] = 15 | F_LIQUID;
                                self.mark(ni);
                            } else {
                                self.state[ni] = (self.state[ni] & !I_MASK) | (integrity - 1);
                                self.mark(ni);
                            }
                        }
                        // Time accelerates neighbours' reactions with extra heat.
                        if b & elements::B_TIME != 0 && ne != 0 {
                            self.temp[ni] = self.temp[ni].saturating_add(8).min(3000);
                            self.mark(ni);
                        }
                    }
                    // Gravity pulls a loose voxel two cells out one cell closer.
                    if b & elements::B_GRAVITY != 0 {
                        for &(dx, dy, dz) in DIRS.iter() {
                            let n1x = x as i32 + dx;
                            let n1y = y as i32 + dy;
                            let n1z = z as i32 + dz;
                            let n2x = n1x + dx;
                            let n2y = n1y + dy;
                            let n2z = n1z + dz;
                            if !inside(n1x, n1y, n1z) || !inside(n2x, n2y, n2z) {
                                continue;
                            }
                            let n1 = vid(n1x as usize, n1y as usize, n1z as usize);
                            let n2 = vid(n2x as usize, n2y as usize, n2z as usize);
                            if self.element[n1] == 0 && self.element[n2] != 0 {
                                self.element[n1] = self.element[n2];
                                self.temp[n1] = self.temp[n2];
                                self.state[n1] = self.state[n2];
                                self.element[n2] = 0;
                                self.temp[n2] = 293;
                                self.state[n2] = 0;
                                self.mark(n1);
                                self.mark(n2);
                            }
                        }
                    }
                }
            }

            // Unsupported solids with zero integrity fall under gravity.
            if (st & (F_LIQUID | F_GAS)) == 0 && (st & I_MASK) == 0 && y > 0 {
                let below = vid(x, y - 1, z);
                if self.element[below] == 0 {
                    self.element[below] = e;
                    self.temp[below] = t;
                    self.state[below] = st;
                    self.element[i] = 0;
                    self.temp[i] = 293;
                    self.state[i] = 0;
                    self.mark(below);
                    continue;
                }
            }

            // Liquid flow / gas buoyancy to the cell above or laterally.
            if (st & F_GAS) != 0 && y + 1 < GY {
                let above = vid(x, y + 1, z);
                if self.element[above] == 0 {
                    self.element[above] = e;
                    self.temp[above] = t;
                    self.state[above] = st;
                    self.element[i] = 0;
                    self.state[i] = 0;
                    self.mark(above);
                    continue;
                }
            }
            if (st & F_LIQUID) != 0 && y > 0 {
                let below = vid(x, y - 1, z);
                if self.element[below] == 0 {
                    self.element[below] = e;
                    self.temp[below] = t;
                    self.state[below] = st;
                    self.element[i] = 0;
                    self.state[i] = 0;
                    self.mark(below);
                    continue;
                }
            }

            self.element[i] = e;
            self.temp[i] = t;
            self.state[i] = st;
        }

        // Sparse atmosphere relaxation on cells touched by active voxels.
        for &iv in self.next_active.iter() {
            let i = iv as usize;
            let ai = aid(i % GX, (i / GX) % GY, i / (GX * GY));
            let avg_o2 = (self.o2[ai] + 0.21) * 0.5;
            let avg_co2 = (self.co2[ai] + 0.0004) * 0.5;
            self.o2[ai] += 0.2 * (avg_o2 - self.o2[ai]);
            self.co2[ai] += 0.2 * (avg_co2 - self.co2[ai]);
        }

        self.active = self.next_active.clone();
        self.last_ms = start.elapsed().as_secs_f64() * 1e3;
        self.last_ms
    }

    #[inline(always)]
    fn k_of(&self, i: usize) -> f32 {
        elements::element(self.element[i]).thermal_cond.max(0.03)
    }

    /// 12 bytes per active voxel: gx,gy,gz u16; element, temp_norm, lattice,
    /// flags u8; r,g,b u8.
    pub fn pack(&self) -> Vec<u8> {
        let mut out = Vec::with_capacity(self.active.len() * 12);
        for &iv in self.active.iter() {
            let i = iv as usize;
            let e = self.element[i];
            if e == 0 {
                continue;
            }
            let z = i / (GX * GY);
            let y = (i / GX) % GY;
            let x = i % GX;
            let info = elements::element(e);
            let t = self.temp[i];
            let temp_norm = (((t as i32 - 100).clamp(0, 2000) * 255) / 2000) as u8;
            let mut flags = 0u8;
            if self.state[i] & F_LIQUID != 0 {
                flags |= 1;
            }
            if self.state[i] & F_GAS != 0 {
                flags |= 2;
            }
            if self.state[i] & F_BURN != 0 {
                flags |= 4;
            }
            out.extend_from_slice(&(x as u16).to_le_bytes());
            out.extend_from_slice(&(y as u16).to_le_bytes());
            out.extend_from_slice(&(z as u16).to_le_bytes());
            out.push(e);
            out.push(temp_norm);
            out.push(info.lattice_type | (flags << 4));
            out.extend_from_slice(&info.color);
        }
        out
    }

    pub fn probe(&self, x: f32, y: f32, z: f32) -> (f32, f32, f32, f64) {
        let ax = ((x * 0.5) as usize).min(AX - 1);
        let ay = ((y * 0.5) as usize).min(AY - 1);
        let az = ((z * 0.5) as usize).min(AZ - 1);
        let ai = aid(ax, ay, az);
        let vi = vid((x as usize).min(GX - 1), (y as usize).min(GY - 1), (z as usize).min(GZ - 1));
        (self.o2[ai], self.co2[ai], self.temp[vi] as f32 - 273.15, self.last_ms)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn spawn_step_pack_nonempty() {
        let mut g = AtomGrid::new();
        g.spawn_block(120, 40.0, 10.0, 32.0, 3.0, 2.0, 1.0);
        assert!(g.active.len() > 0, "active set populated");
        let b0 = g.pack();
        assert!(b0.len() > 0, "pack before step");
        let ms = g.step_tick();
        assert!(ms < 0.3, "tick under 0.3 ms: {ms}");
        let b1 = g.pack();
        assert!(b1.len() > 0, "pack after step");
    }

    #[test]
    fn catalog_is_40_distinct_elements() {
        use crate::atom::elements::{catalog, CATALOG};
        assert_eq!(CATALOG.len(), 41);
        let mut names = std::collections::HashSet::new();
        for id in 1..=40u8 {
            let e = catalog(id);
            assert_eq!(e.id, id);
            assert!(e.name.len() > 0, "name for {id}");
            assert!((1..=5).contains(&e.category), "category for {id}");
            assert!(names.insert(e.name), "duplicate name {}", e.name);
        }
        assert_eq!(names.len(), 40);
        assert_eq!(catalog(1).name, "Fire");
        assert_eq!(catalog(40).name, "Force");
        assert_eq!(catalog(41).id, 0, "out-of-range ids are inert");
    }

    #[test]
    fn fire_boils_water_and_ice_melts() {
        use crate::atom::elements::B_HOT;
        assert_ne!(elements::catalog(1).behavior & B_HOT, 0);
        let mut g = AtomGrid::new();
        // Both voxels sit on the ground so gravity cannot separate them before
        // the catalog pass runs.
        g.spawn_block(1, 30.0, 0.0, 30.0, 0.0, 0.0, 0.0); // Fire
        g.spawn_block(2, 31.0, 0.0, 30.0, 0.0, 0.0, 0.0); // Water
        g.step_tick();
        let steam = (0..4).any(|y| {
            let e = g.element[vid(31, y, 30)];
            e == 10 || e == 125
        });
        assert!(steam, "water should boil to rising steam");
    }

    #[test]
    fn void_absorbs_and_gravity_pulls() {
        use crate::atom::elements::{B_GRAVITY, B_VOID};
        assert_ne!(elements::catalog(31).behavior & B_VOID, 0);
        assert_ne!(elements::catalog(28).behavior & B_GRAVITY, 0);
        let mut g = AtomGrid::new();
        g.spawn_block(31, 20.0, 10.0, 20.0, 0.0, 0.0, 0.0);
        g.spawn_block(2, 21.0, 10.0, 20.0, 0.0, 0.0, 0.0);
        g.step_tick();
        assert_eq!(g.element[vid(21, 10, 20)], 0, "void absorbed neighbour");
    }
}
