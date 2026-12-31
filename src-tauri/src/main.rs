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
    let builder = tauri::Builder::default().register_uri_scheme_protocol("fleet", |_, req| {
        let asset = req.uri().path().trim_start_matches('/');
        let (slug, file) = asset.split_once('/').unwrap_or_default();
        let mime = match file {
            "model.glb" | "raw.glb" => "model/gltf-binary",
            "meta.json" | "collider.json" => "application/json",
            _ => "",
        };
        let data = if !mime.is_empty() && include_str!("../../public/models/fleet.txt").lines().any(|s| s == slug) {
            let path = match (slug, file) {
                ("yaiba-arv-q340-semimaru-2077", "raw.glb") => Some(std::path::PathBuf::from("F:/downloads/yaiba_arv-q340_semimaru_2077.glb")),
                ("yaiba-kusanagi-mizuchi-2077", "raw.glb") => Some(std::path::PathBuf::from("F:/downloads/yaiba_kusanagi_mizuchi_2077.glb")),
                ("1966-shelby-ac-cobra-427", "raw.glb") => Some(std::path::PathBuf::from("F:/downloads/1966_shelby_ac_cobra_427.glb")),
                ("2010-ariel-atom-500-v8", "raw.glb") => Some(std::path::PathBuf::from("F:/downloads/2010_ariel_atom_500_v8.glb")),
                ("2013-ariel-atom-3-5", "raw.glb") => Some(std::path::PathBuf::from("F:/downloads/2013_ariel_atom_3.5.glb")),
                ("2010-porsche-911-gt3-cup", "raw.glb") => Some(std::path::PathBuf::from("F:/downloads/2010_porsche_911_gt3_cup.glb")),
                ("2011-nissan-sumo-power-gt-gt-r-gt1", "raw.glb") => Some(std::path::PathBuf::from("F:/downloads/2011_nissan_sumo_power_gt_gt-r_gt1.glb")),
                ("2012-lamborghini-murcielago-lp-670-r-sv-gt1", "raw.glb") => Some(std::path::PathBuf::from("F:/downloads/2012_lamborghini_murcielago_lp_670_r-sv_gt1.glb")),
                ("2013-audi-r8-v10-coupe", "raw.glb") => Some(std::path::PathBuf::from("F:/downloads/2013_audi_r8_v10_coupe.glb")),
                ("2018-ferrari-488-gt3", "raw.glb") => Some(std::path::PathBuf::from("F:/downloads/2018_ferrari_488_gt3.glb")),
                ("2019-aston-martin-vantage", "raw.glb") => Some(std::path::PathBuf::from("F:/downloads/2019_aston_martin_vantage.glb")),
                ("2023-radical-sr10-xxr", "raw.glb") => Some(std::path::PathBuf::from("F:/downloads/2023_radical_sr10_xxr.glb")),
                (_, "raw.glb") => None,
                _ => {
                    let category = if slug.starts_with("boeing-") { "prop" } else { "car" };
                    Some(std::path::Path::new("F:/forge-assets").join(category).join(slug).join(file))
                }
            };
            path.and_then(|p| std::fs::read(p).ok())
        } else { None };
        tauri::http::Response::builder()
            .status(if data.is_some() {200} else {404})
            .header("Content-Type", if mime.is_empty() {"text/plain"} else {mime})
            .header("Access-Control-Allow-Origin", "*")
            .header("Cache-Control", "no-store")
            .body(data.unwrap_or_default()).unwrap()
    });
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
