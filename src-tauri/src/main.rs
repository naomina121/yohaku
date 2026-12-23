mod store;
use std::sync::Mutex;
use store::Journal;
use tauri::{
    webview::NewWindowResponse, Manager, State, WebviewUrl, WebviewWindow, WebviewWindowBuilder,
};
use tauri_plugin_dialog::DialogExt;

type Session = Mutex<Option<Journal>>;

#[tauri::command]
fn load_journal(
    app: tauri::AppHandle,
    session: State<'_, Session>,
) -> Result<Option<String>, String> {
    let mut guard = session.lock().map_err(|_| "保存処理を再開できません。")?;
    if let Some(j) = guard.as_ref() {
        return j.load();
    }
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|_| "保存先を取得できません。")?;
    let j = Journal::open(&dir)?;
    let result = j.load()?;
    *guard = Some(j);
    Ok(result)
}

#[tauri::command]
async fn save_journal(session: State<'_, Session>, data: String) -> Result<(), String> {
    let guard = session.lock().map_err(|_| "保存処理を再開できません。")?;
    guard
        .as_ref()
        .ok_or("起動処理が完了していません。")?
        .save(&data)
}

#[tauri::command]
async fn export_file(
    window: WebviewWindow,
    session: State<'_, Session>,
    name: String,
    data: String,
) -> Result<bool, String> {
    if name.contains(['/', '\\'])
        || name.chars().any(char::is_control)
        || !name.starts_with("yohaku-")
    {
        return Err("ファイル名が不正です。".into());
    }
    let ext = name.rsplit('.').next().unwrap_or_default();
    let label = match ext {
        "md" => "Markdown",
        "txt" => "テキスト",
        "json" => "JSON",
        _ => return Err("未対応の書き出し形式です。".into()),
    };
    let dialog = window
        .dialog()
        .file()
        .set_parent(&window)
        .set_title("余白帖から書き出す")
        .add_filter(label, &[ext])
        .set_file_name(name.clone());
    let Some(file) = dialog.blocking_save_file() else {
        return Ok(false);
    };
    let path = file
        .into_path()
        .map_err(|_| "ローカルファイルを選択してください。")?;
    let guard = session.lock().map_err(|_| "保存処理を再開できません。")?;
    guard
        .as_ref()
        .ok_or("起動処理が完了していません。")?
        .export(&path, ext, &data)?;
    Ok(true)
}

fn main() {
    tauri::Builder::default()
        .manage(Session::default())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            load_journal,
            save_journal,
            export_file
        ])
        .setup(|app| {
            WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()))
                .title("余白帖 — 自分だけのタイムライン")
                .inner_size(1140., 780.)
                .min_inner_size(380., 480.)
                .on_navigation(|url| {
                    url.scheme() == "tauri"
                        && url.host_str() == Some("localhost")
                        && matches!(url.path(), "/" | "/index.html")
                })
                .on_new_window(|_, _| NewWindowResponse::Deny)
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("余白帖を起動できませんでした");
}
