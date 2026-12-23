fn main() {
    let manifest =
        tauri_build::AppManifest::new().commands(&["load_journal", "save_journal", "export_file"]);
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(manifest))
        .expect("Tauri build configuration");
}
