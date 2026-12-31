#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod atom;

// Dev-only helpers write to `<repo>/dev-mcp/`, relative to this crate so no
// machine-specific absolute paths are needed.
#[cfg(debug_assertions)]
fn dev_mcp_path(file: &str) -> std::path::PathBuf {
    std::path::Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../../dev-mcp")
        .join(file)
}

#[cfg(debug_assertions)]
#[tauri::command]
fn dev_wave_requested() -> bool {
    let request = dev_mcp_path("wave-request.json");
    if request.exists() {
        let _ = std::fs::remove_file(request);
        true
    } else {
        false
    }
}

#[cfg(debug_assertions)]
#[tauri::command]
fn dev_report_error(message: String) {
    use std::io::Write;
    if let Ok(mut file) = std::fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(dev_mcp_path("dev-errors.log"))
    {
        let _ = writeln!(file, "{message}");
    }
}

#[cfg(debug_assertions)]
#[tauri::command]
fn dev_report_state(json: String) {
    if json.len() > 64 * 1024 { return; }
    let target = dev_mcp_path("state.json");
    let temp = target.with_extension("json.tmp");
    if std::fs::write(&temp, json).is_ok() {
        let _ = std::fs::rename(temp, target);
    }
}

fn main() {
    // Vehicle, boat and plane models are served as static web assets from
    // `public/models/<slug>/` (relative URLs in public/js/vehicle-fleet.js),
    // so Tauri and Google AI Studio's browser preview share the exact same path.
    #[cfg(debug_assertions)]
    let builder = tauri::Builder::default().invoke_handler(tauri::generate_handler![
        atom::atom_spawn_block,
        atom::atom_apply_impulse,
        atom::atom_step_and_pack,
        atom::atom_probe,
        dev_report_state,
        dev_report_error,
        dev_wave_requested
    ]);
    #[cfg(not(debug_assertions))]
    let builder = tauri::Builder::default().invoke_handler(tauri::generate_handler![
        atom::atom_spawn_block,
        atom::atom_apply_impulse,
        atom::atom_step_and_pack,
        atom::atom_probe
    ]);
    builder
        .run(tauri::generate_context!())
        .expect("error while running the Racing Royale Auto Tauri application");
}
