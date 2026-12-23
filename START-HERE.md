# 余白帖 v0.1.2　修正後の再レビュー

この ZIP は修正後のソース一式です。古いフォルダーに上書きせず、新しいディレクトリに展開してください。初回の Claude Code ログインが済んでいれば、展開先の yohaku で次の 2 行を順に実行します。

```bash
bash review.sh preview-recheck
bash review.sh recheck
```

1 行目は送信なしの確認です。2 行目で yes と入力すると対象ソースを Claude Code へ送り、利用枠を使います。結果は review-local/recheck-XXXXXXXX.md に保存されます。結果をこの会話に添付できます。初回のレポートを再度コピーする必要はありません。

今回は N-01、N-02 の再現と修正をまとめた review-guide/v0.1.2.md と、アプリ・テストの差分 review-guide/v0.1.2.patch を同梱しました。ファイルを自分で用意せずに 2 件を個別判定できます。対象を絞る場合は review-local/selected.md を作成するとそちらを優先します。実際の日記や秘密情報は記入しないでください。

## 初回のみ　Linux で Claude Code にログイン

Claude Code の公式インストーラーを使います。インストール済みなら最初の行は不要です。レビュー用スクリプトは --restricted に対応した v2.1.248 以降を想定しています。

```bash
curl -fsSL https://claude.ai/install.sh | bash
claude --version
claude auth login
claude auth status
```

初回のログインは案内に従ってブラウザーで完了します。ChatGPT Plus とは別に Claude Code を利用できる Claude の契約が必要です。このキットは個人向け Claude サブスクリプションで使う想定です。API 課金を希望しない場合は Console や API キーを選ばないでください。認証コードやキーをチャットに貼る必要はありません。

- claude が見つからない場合はターミナルを開き直し、必要なら `export PATH="$HOME/.local/bin:$PATH"` を実行します。古い版では `claude update` のあとにバージョンを確認します。
- ANTHROPIC_API_KEY、ANTHROPIC_AUTH_TOKEN、ANTHROPIC_BASE_URL が設定されているとスクリプトは停止します。設定を意図している場合は勝手に削除せず、利用先・課金方法を確認してください。個人のサブスクリプションを使う場合は、それらが設定されていないターミナルでログインしてください。
- 公式資料　[導入](https://code.claude.com/docs/en/quickstart) / [CLI](https://code.claude.com/docs/en/cli-reference) / [プロジェクト指示](https://code.claude.com/docs/en/memory) / [データの取り扱い](https://code.claude.com/docs/en/data-usage)

## テストと実機確認

仮想環境と Playwright を使う場合の手順です。インストール時にダウンロードがあります。

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install playwright
python -m playwright install chromium
python tests/ui.py
python review-guide/check_draft.py
```

両テストの期待結果は PASS です。Rust テストとビルドは README.md を参照してください。実機確認では空の専用フォルダーを利用してください。通常起動すると旧版と同じ保存先を使います。次のコマンドは AppImage を置いたディレクトリで実行します。試験用の記録だけを入力してください。

```bash
chmod +x Yohaku_0.1.2_amd64.AppImage
trial_dir="$(mktemp -d)" && XDG_DATA_HOME="$trial_dir" ./Yohaku_0.1.2_amd64.AppImage
```

同じターミナルで試験用の記録を開き直すときは、次の行を使います。

```bash
XDG_DATA_HOME="${trial_dir:?試験用フォルダーが未設定です}" ./Yohaku_0.1.2_amd64.AppImage
```

1. 新しい記録に「テスト」と入力。ウィンドウのタイトルバーの × →「キャンセル」で本文が残るか確認。もう一度 × →「保存せず終了」でアプリが終了すれば合格です。
2. 再起動後、横幅を広くして下書きを入力。編集画面の見出しをクリックして Shift＋Tab、Enter の順に押します。背後の書き出し画面が開かず、破棄の確認が出たらキャンセルで下書きに戻れることを確認します。プロフィールでも試します。
3. 先頭に空行を 2 行入れた本文を保存して再編集します。コピーの「本文のみ」で手動コピー画面が出た場合は、空行が 2 行残ることも確認します。自動コピーが成功した場合、手動コピーは未確認と記録してください。

## 公開判断

- [ ] 破棄を拒否した場合と確認に失敗した場合に、本文やプロフィールの変更が残る。
- [ ] 破棄を承認した場合だけ閉じる。Esc、閉じるボタン、ウィンドウを閉じる操作も確認した。
- [ ] 既存のテストと修正箇所のテストが成功し、実機で保存・再起動・復元・書き出しを確認した。
- [ ] 配布対象に未解決の重大な指摘がない。修正後のバイナリを新たにビルドし、版・チェックサム・ライセンス・公開範囲を確認した。

review-local/ は Git の除外対象です。ZIP を作る場合は自動的には除外されないため、レポートや .venv を含めないでください。この手順で GitHub 公開やリリースは行いません。
