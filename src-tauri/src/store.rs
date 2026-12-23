use std::{
    fs::{self, File, OpenOptions},
    io::{self, Write},
    os::unix::fs::{DirBuilderExt, OpenOptionsExt, PermissionsExt},
    path::{Path, PathBuf},
};

pub struct Journal {
    pub dir: PathBuf,
    _lock: File,
}

fn check_regular(path: &Path) -> io::Result<()> {
    match fs::symlink_metadata(path) {
        Ok(m) if !m.is_file() => Err(io::Error::other("通常ファイルを指定してください。")),
        Err(e) if e.kind() != io::ErrorKind::NotFound => Err(e),
        _ => Ok(()),
    }
}

pub fn atomic_write(path: &Path, data: &str) -> io::Result<()> {
    check_regular(path)?;
    let parent = path
        .parent()
        .ok_or_else(|| io::Error::other("保存先が不正です。"))?;
    let mut tmp = tempfile::NamedTempFile::new_in(parent)?;
    tmp.as_file()
        .set_permissions(fs::Permissions::from_mode(0o600))?;
    tmp.write_all(data.as_bytes())?;
    tmp.as_file().sync_all()?;
    tmp.persist(path).map_err(|e| e.error)?;
    File::open(parent)?.sync_all()
}

impl Journal {
    pub fn open(dir: &Path) -> Result<Self, String> {
        fs::DirBuilder::new()
            .recursive(true)
            .mode(0o700)
            .create(dir)
            .map_err(|_| "保存フォルダーを作成できません。")?;
        if dir.is_symlink() {
            return Err("保存フォルダーがリンクです。".into());
        }
        let dir = dir.canonicalize().map_err(|_| "保存先を確認できません。")?;
        let path = dir.join("journal.lock");
        check_regular(&path).map_err(|e| e.to_string())?;
        let lock = OpenOptions::new()
            .create(true)
            .truncate(false)
            .read(true)
            .write(true)
            .mode(0o600)
            .open(path)
            .map_err(|_| "保存先に書き込み権限がありません。")?;
        lock.try_lock()
            .map_err(|_| "同じデータを使用中です。ほかの余白帖を閉じてください。")?;
        Ok(Self { dir, _lock: lock })
    }
    pub fn load(&self) -> Result<Option<String>, String> {
        let path = self.dir.join("journal.json");
        check_regular(&path).map_err(|e| e.to_string())?;
        match fs::read_to_string(path) {
            Ok(text) => {
                validate(&text)?;
                Ok(Some(text))
            }
            Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(None),
            Err(_) => Err("journal.json を読み取れません。".into()),
        }
    }
    pub fn save(&self, data: &str) -> Result<(), String> {
        validate(data)?;
        atomic_write(&self.dir.join("journal.json"), data).map_err(|e| e.to_string())
    }
    pub fn export(&self, path: &Path, ext: &str, data: &str) -> Result<(), String> {
        let parent = path
            .parent()
            .and_then(|p| p.canonicalize().ok())
            .ok_or("書き出し先を確認できません。")?;
        if parent.starts_with(&self.dir) {
            return Err("アプリの保存フォルダー以外を選択してください。".into());
        }
        if !matches!(ext, "json" | "txt" | "md")
            || path.extension().and_then(|x| x.to_str()) != Some(ext)
        {
            return Err(format!("ファイル名の末尾を .{ext} にしてください。"));
        }
        atomic_write(path, data).map_err(|e| e.to_string())
    }
}

fn validate(raw: &str) -> Result<(), String> {
    let v: serde_json::Value =
        serde_json::from_str(raw).map_err(|_| "JSON の形式を確認してください。")?;
    if v["format"] != "yohaku-self-memo"
        || v["version"] != 1
        || !v["posts"].is_array()
        || !v["profiles"].is_array()
        || !v["prefs"].is_object()
    {
        return Err("未対応のデータ形式またはバージョンです。".into());
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    const DATA: &str =
        r#"{"format":"yohaku-self-memo","version":1,"posts":[],"profiles":[],"prefs":{}}"#;
    #[test]
    fn reopen_and_lock() {
        let tmp = tempfile::tempdir().unwrap();
        let d = tmp.path().join("memo");
        let j = Journal::open(&d).unwrap();
        assert_eq!(j.load().unwrap(), None);
        assert!(Journal::open(&d).is_err());
        j.save(DATA).unwrap();
        assert_eq!(
            fs::metadata(d.join("journal.json"))
                .unwrap()
                .permissions()
                .mode()
                & 0o777,
            0o600
        );
        assert!(j.save("invalid").is_err());
        drop(j);
        assert_eq!(Journal::open(&d).unwrap().load().unwrap().unwrap(), DATA);
    }
    #[test]
    fn invalid_files_are_not_replaced() {
        let tmp = tempfile::tempdir().unwrap();
        let j = Journal::open(tmp.path()).unwrap();
        let path = tmp.path().join("journal.json");
        for s in ["", "{", &DATA.replace(":1", ":2")] {
            fs::write(&path, s).unwrap();
            assert!(j.load().is_err());
            assert_eq!(fs::read_to_string(&path).unwrap(), s);
        }
    }
    #[test]
    fn exports() {
        let tmp = tempfile::tempdir().unwrap();
        let j = Journal::open(&tmp.path().join("app")).unwrap();
        assert!(j
            .export(&j.dir.join("journal.json"), "json", "bad")
            .is_err());
        let out = tmp.path().join("記録.md");
        assert!(j.export(&out, "txt", "bad").is_err());
        for s in ["長い記録です", "短文"] {
            j.export(&out, "md", s).unwrap();
            assert_eq!(fs::read_to_string(&out).unwrap(), s);
        }
        let link = tmp.path().join("link.md");
        std::os::unix::fs::symlink(&out, &link).unwrap();
        assert!(j.export(&link, "md", "bad").is_err());
    }
}
