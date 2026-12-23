"""UI regression test using Playwright with a stubbed Tauri IPC boundary."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
conf = json.loads((root / "src-tauri/tauri.conf.json").read_text())
csp = conf['app']['security']['csp']
assert "connect-src ipc:;" in csp
assert "localStorage" not in (root / "web/app.js").read_text()

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None)
    page = browser.new_page(viewport={"width": 1200, "height": 800})
    page.set_default_timeout(4000)
    errors, exports, network = [], [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda req: network.append(req.url) if req.url.startswith("http") else None)
    store = {"raw": None, "fail": False, "cancel": False}
    def invoke(cmd, args):
        if cmd == "load_journal":
            return store["raw"]
        if cmd == "save_journal":
            if store["fail"]:
                raise RuntimeError("test write failure")
            store["raw"] = args["data"]
            return None
        if cmd == "export_file":
            if store["cancel"]:
                return False
            exports.append(args)
            return True
        raise AssertionError(cmd)
    page.expose_function("ipc", invoke)
    page.add_init_script("""window.__TAURI__ = {
      core:{invoke:(cmd,args={}) => ipc(cmd,args)},
      window:{getCurrentWindow:()=>({onCloseRequested:fn=>{window.closeCheck=fn}})}
    }""")
    page.goto((root / "web/index.html").as_uri())
    page.wait_for_selector("#journal:not([hidden])", state="attached")
    page.click("#newPost")
    page.fill("#composeBody","余白帖の試験 **太字** [外部](https://example.org) ![画像](https://example.org/x)")
    page.press("#composeBody","Control+Enter")
    page.get_by_text("記録を保存しました",exact=True).wait_for()
    assert len(json.loads(store["raw"])["posts"]) == 1
    page.reload()
    page.wait_for_selector(".post")
    assert page.locator(".post a,.post img").count() == 0
    assert "余白帖の試験" in page.locator(".post").inner_text()
    page.click("#settings")
    page.click("#doBackup")
    page.get_by_text("書き出しました",exact=True).wait_for()
    backup = json.loads(exports[-1]["data"])
    assert backup["format"] == "yohaku-self-memo"
    page.click("#doText")
    for ext in ["MD","TXT"]:
        page.click("#scope"+ext)
        page.wait_for_function("document.querySelector('#toast').textContent==='書き出しました'")
        assert exports[-1]["name"].endswith("."+ext.lower())
        assert "余白帖の試験" in exports[-1]["data"]
    store["cancel"] = True
    page.click("#scopeJSON")
    page.get_by_text("書き出しをキャンセルしました",exact=True).wait_for()
    assert len(exports)==3
    page.click("#closeScope")
    backup["posts"][0]["body"]="復元テスト"
    page.set_input_files("#importFile", {"name":"backup.json","mimeType":"application/json","buffer":json.dumps(backup).encode()})
    page.click("#confirmRestore")
    page.get_by_text("バックアップを復元しました",exact=True).wait_for()
    assert json.loads(store["raw"])["posts"][0]["body"]=="復元テスト"
    store["fail"]=True
    page.click("#themeBtn")
    page.wait_for_selector("#storageWarning")
    assert page.evaluate("() => {let blocked=false;window.closeCheck({preventDefault(){blocked=true}});return blocked}")
    page.click("#keepEditing")
    store["fail"]=False
    page.click("#retrySave")
    page.wait_for_selector("#storageWarning",state="hidden")
    store["raw"]="{"
    page.reload()
    page.wait_for_function("document.getElementById('startupMessage').textContent.includes('既存ファイル')")
    assert store["raw"]=="{" and not errors and not network, (errors,network)
    browser.close()
    print("PASS: create, reload, inert links, JSON/MD/TXT, cancel, restore, save failure, close guard, retry, malformed JSON")
