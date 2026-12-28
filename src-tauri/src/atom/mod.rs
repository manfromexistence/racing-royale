//! Native atom lab: periodic-table solver + Tauri raw-binary bridge.

pub mod elements;
pub mod grid;

use std::sync::{Mutex, OnceLock};

use grid::AtomGrid;

static ATOMS: OnceLock<Mutex<AtomGrid>> = OnceLock::new();

fn state() -> &'static Mutex<AtomGrid> {
    ATOMS.get_or_init(|| Mutex::new(AtomGrid::new()))
}

#[tauri::command]
pub fn atom_spawn_block(element_id: u8, cx: f32, cy: f32, cz: f32, rx: f32, ry: f32, rz: f32) {
    if let Ok(mut g) = state().lock() {
        g.spawn_block(element_id, cx, cy, cz, rx, ry, rz);
    }
}

/// kind: 0=Ignite, 1=WaterJet, 2=BlastCarve, 3=Cool/Freeze.
#[tauri::command]
pub fn atom_apply_impulse(kind: u8, x: f32, y: f32, z: f32, radius: f32) {
    if let Ok(mut g) = state().lock() {
        g.apply_impulse(kind, x, y, z, radius);
    }
}

/// Runs one tick and returns the packed active-voxel buffer as raw bytes.
#[tauri::command]
pub fn atom_step_and_pack() -> tauri::ipc::Response {
    let mut bytes = Vec::new();
    if let Ok(mut g) = state().lock() {
        g.step_tick();
        bytes = g.pack();
    }
    tauri::ipc::Response::new(bytes)
}

/// Local o2 fraction, co2 fraction, temperature C, and last Rust tick ms.
#[tauri::command]
pub fn atom_probe(x: f32, y: f32, z: f32) -> (f32, f32, f32, f64) {
    state().lock().map(|g| g.probe(x, y, z)).unwrap_or((0.0, 0.0, 20.0, 0.0))
}
