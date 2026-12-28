#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod atom;

#[cfg(debug_assertions)]
#[tauri::command]
fn dev_wave_requested() -> bool {
    let request = std::path::PathBuf::from(r"G:\Dx\multiverse\app\dev-mcp\wave-request.json");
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
        .open(r"G:\Dx\multiverse\app\dev-mcp\dev-errors.log")
    {
        let _ = writeln!(file, "{message}");
    }
}

#[cfg(debug_assertions)]
#[tauri::command]
fn dev_report_state(json: String) {
    if json.len() > 64 * 1024 { return; }
    let target = std::path::PathBuf::from(r"G:\Dx\multiverse\app\dev-mcp\state.json");
    let temp = target.with_extension("json.tmp");
    if std::fs::write(&temp, json).is_ok() {
        let _ = std::fs::rename(temp, target);
    }
}

fn main() {
    let builder = tauri::Builder::default();
    #[cfg(debug_assertions)]
    let builder = builder.invoke_handler(tauri::generate_handler![
        atom::atom_spawn_block,
        atom::atom_apply_impulse,
        atom::atom_step_and_pack,
        atom::atom_probe,
        dev_report_state,
        dev_report_error,
        dev_wave_requested
    ]);
    #[cfg(not(debug_assertions))]
    let builder = builder.invoke_handler(tauri::generate_handler![
        atom::atom_spawn_block,
        atom::atom_apply_impulse,
        atom::atom_step_and_pack,
        atom::atom_probe
    ]);
    builder
        .run(tauri::generate_context!())
        .expect("error while running the Racing Royale Auto Tauri application");
}
