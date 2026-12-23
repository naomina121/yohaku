# 余白帖 / Yohaku for Linux

**v0.1.2・初期公開版（Linux x86_64）**　複数のプロフィールでメモを残せる、端末内のタイムラインです。元の「余白帖」HTML 版をもとに制作しました。ローカル保存に対応し、アカウント登録や外部サーバーへの接続を必要としません。

- 企画・仕様・公開管理　naomina121
- 実装・テスト・アイコン・説明文の作成　生成 AI（ChatGPT）を使用
- コードレビュー　Claude Code を使用
- Linux 実機での確認　naomina121

依存ライブラリは各開発者の成果物です。

## v0.1.2 の変更

編集中は背後のボタンを操作できないようにしました。バックアップの読み込み中に別の画面を開いた場合は復元を中止します。必要なら改めてファイルを選んでください。自動コピーに失敗したときの手動コピー画面でも、本文先頭の空行を保持します。保存先・JSON 形式・通信設定の変更はありません。

## v0.1.1 の変更

本文とプロフィールの破棄・保存失敗後の終了確認を編集欄から分離しました。破棄を拒否したときは編集中の内容が残ります。ウィンドウの終了を承認した場合はアプリを終了します。先頭の空行と、日時だけ変更したときの元の改行コードを保持します。下書きの自動保存はありません。再レビューの手順は START-HERE.md にあります。

## 試す

Linux x86_64 用です。Debian 13 上でビルドしました。他のディストリビューションや古い glibc での互換性は未確認です。AppImage と deb のどちらか一方を選んでください。ビルド済みファイルを配布する場合は、このリポジトリの Releases に掲載します。リリース署名・自動更新はありません。ダウンロードしたファイルは添付の SHA256SUMS と照合できます。ハッシュの一致はファイルの整合性確認であり、署名による配布元の認証ではありません。

### AppImage

ダウンロードしたディレクトリで実行します。

```sh
chmod +x Yohaku_0.1.2_amd64.AppImage
./Yohaku_0.1.2_amd64.AppImage
```

FUSE が利用できない場合は、同じディレクトリで `./Yohaku_0.1.2_amd64.AppImage --appimage-extract-and-run` を試せます。

### Debian パッケージ

```sh
sudo apt install ./Yohaku_0.1.2_amd64.deb
yohaku
```

アプリの起動には sudo を付けません。削除は `sudo apt remove yohaku` です。アプリの削除後も個人の記録は端末に残ります。

## 記録と移行

- 初回起動時に空の記録を作成します。すでに記録があれば起動時に読み込みます。投稿・編集・プロフィール・設定などの確定操作ごとに保存します。編集中の下書きは自動保存されません。
- 通常の保存先は `~/.local/share/com.naomina121.yohaku/journal.json` です。XDG_DATA_HOME が設定されている場合は、その下の `com.naomina121.yohaku/` を使います。AppImage と deb は同じユーザーなら保存先を共有します。同時に編集できるのは一つのプロセスだけです。journal.lock はアプリが自動管理します。
- HTML 版をこれまで利用していたブラウザーで開き、設定・バックアップ → バックアップ → JSON を選択します。アプリ版の設定・バックアップ → 復元からファイルを選択し、件数を確認します。全体復元はアプリ版の現データを置き換えます。プロフィール単位の復元は追加扱いです。復元後は再起動して内容を確かめ、元のバックアップも残してください。
- JSON（全体・個別）、Markdown、TXT は Tauri の保存ダイアログで書き出します。拡張子は小文字の .json / .md / .txt のままにしてください。アプリ専用フォルダー外の通常ファイルに書き出します。Markdown と TXT は閲覧用です。
- コピー後は、貼り付け先で内容が正しくコピーされていることをご確認ください。
- **記録、写真、バックアップは平文です。** アカウントを共有している人・同じユーザーの権限で動くプログラム・OS のバックアップなどから参照できる場合があります。履歴の自動保管やクラウド同期はありません。書き出し先やクリップボードの扱いにもご注意ください。
- 保存時は一時ファイル（0600）を同期してから差し替えます。書き込みエラー時は再保存、または別の場所へ JSON を書き出してください。読み込み失敗時は上書きせず停止します。二重起動と権限を確認し、破損時は終了後に元ファイルを別の場所へ退避し、再起動して正常なバックアップを復元します。
- 現在は変更ごとに JSON 全体を保存します。写真や投稿が増えて遅くなった場合は、実測をもとに SQLite への移行を検討します。現時点では自動移行しません。

## 実装と通信範囲

同梱の HTML / CSS / JavaScript を直接使用します。Vite や TypeScript、開発用 HTTP サーバーは不要です。web/app.js が画面と書き込み順を管理し、src-tauri/src/store.rs がファイルを管理します。src-tauri/src/main.rs がウィンドウと Rust コマンドを定義します。Linux 専用コードが含まれます。

- 実行時の WebView は CSP で接続先を Tauri 内部の ipc: に限定します。外部サイトへの遷移や新しいウィンドウを拒否します。リンクは文字だけで、外部画像は読み込みません。端末から選択したプロフィール画像のみアプリ内で加工します。
- アプリのコマンドは load_journal / save_journal / export_file のみです。一般的なファイル操作、シェル、HTTP、ダイアログの権限をフロントに渡しません。書き出し先は Rust がネイティブダイアログで受け取ります。既存の画像選択と JSON 復元にはファイル入力を使います。
- 外部 API、アクセス解析、広告、エラー送信、自動更新は組み込んでいません。OS、入力メソッド、同期フォルダー、ファイル選択画面などの通信を遮断する仕組みはありません。ビルド時は依存物の取得にネットワークが必要です。

## ソースからビルド

Node.js 24、npm、Rust stable（File::try_lock 対応の 1.89 以上で、ロック済み依存が動く最新版を推奨）、WebKitGTK 4.1 を使います。Ubuntu 24.04 系での準備例です。

```sh
sudo apt update
sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev patchelf
npm ci
npm run dev
```

データを分けて試すには、上の npm run dev の代わりに `XDG_DATA_HOME="$(mktemp -d)" npm run dev` を使います。通常の開発起動は配布版と保存先を共有します。

```sh
npm test
npm run build
```

生成先は src-tauri/target/release/bundle/ の deb/ と appimage/ です。片方だけの場合は `npm run tauri -- build --bundles deb -- --locked` または deb を appimage に変えて実行します。GitHub Actions の Linux test builds は手動実行専用です。成果物をアップロードしますが、リリースの公開は行いません。

今回の作業環境では AppImage のランタイム自動取得に失敗したため、Tauri が生成した Yohaku.AppDir に依存物のライセンス資料を加え、公式の Type 2 runtime を取得して appimagetool の --runtime-file でパッケージ化しました。ツールや配布環境によって生成物のハッシュは異なります。

## 動作確認

- Rust のテストで新規保存、開き直し、権限、ロック、異常データ、書き出し先の保護を確認しました。画面は Playwright + Chromium で Tauri の呼び出しをテスト用に置き換えて検証しました。再実行する場合は Python 仮想環境で `pip install playwright`、`python -m playwright install chromium`、`python tests/ui.py`、`python review-guide/check_draft.py` を順に実行します。
- Claude Code による静的レビューと指摘箇所の修正を行いました。作者の Linux 実機では動作とバックアップからの復元を確認しています。
- 全 Linux ディストリビューション、すべての入力環境、実際のディスク容量不足、通信の網羅的な監査は検証していません。

## ライセンスと利用上の注意

本プロジェクトのうち配布者が許諾できる部分は [MIT License](LICENSE) の下で提供します。第三者のライブラリ・ランタイム・素材にはそれぞれのライセンスが適用されます。Rust 依存物のライセンス資料は [THIRD-PARTY.txt](THIRD-PARTY.txt) に記載しています。ビルド済みパッケージを再配布する場合の確認事項は [RELEASE.md](RELEASE.md) を参照してください。

本アプリは無保証で提供します。大切な記録は定期的に JSON で書き出して、別の安全な場所にバックアップしてください。

不具合の報告や改善提案は GitHub Issues（有効な場合）をご利用ください。報告にはアプリのバージョン、Linux ディストリビューション、問題が発生した手順を添えてください。実際の日記本文やプロフィール写真、バックアップ、認証情報などの個人情報は掲載しないでください。

[Tauri Linux 環境の準備](https://v2.tauri.app/start/prerequisites/) · [AppImage](https://v2.tauri.app/distribute/appimage/) · [ダイアログ](https://v2.tauri.app/plugin/dialog/)
