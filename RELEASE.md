# 公開と配布の確認事項

## ソースコードの公開

- MIT License はこのプロジェクトについて配布者が許諾できる部分に適用します。商用利用・改変・再配布も認めるライセンスです。採用にあたり、元の HTML、コード、アイコンなどについて公開・許諾できることを確認してください。
- `LICENSE`、`README.md`、`THIRD-PARTY.txt`、依存バージョンを固定したロックファイルを残します。第三者のライセンス表記は削除しません。
- Git に追加するファイルを確認してください。実際の journal.json、書き出したバックアップ、画像、レビューのローカル出力、認証情報、環境設定ファイルなどは対象外です。`.gitignore` は既に追跡されたファイルや任意の名前に変更したバックアップまで自動的に除外しません。公開する Git の履歴も確認します。

## ビルド済みファイルの配布

ソースの公開とバイナリの再配布にはそれぞれ確認事項があります。アプリ本体の MIT License だけで、AppImage に含まれる他のソフトウェアの条件まで満たせるとは限りません。

- 配布用に改めてビルドし、AppImage と deb 内の `usr/share/doc/yohaku/` に LICENSE と THIRD-PARTY.txt があることを確認します。従来の v0.1.2 動作確認用ファイルにはアプリ本体の LICENSE が入っていません。
- deb は主に OS の依存パッケージを利用します。deb 自体に含まれる Rust 依存物やその他のバイナリ、素材のライセンスを確認します。
- AppImage は WebKitGTK、GTK、GLib などのライブラリと Type 2 runtime も同梱します。AppImage の展開結果を基に、同梱するファイルの由来・正確なバージョン・ライセンス・必要な著作権表示を確認します。開発用の npm 依存物と、実行時の同梱物を区別します。既存の THIRD-PARTY.txt と Debian の copyright 資料は確認の出発点です。
- GPL/LGPL/MPL 等、該当するライセンスの条件に従い、必要となる対応ソース（同梱バージョンのもの、適用したパッチ、必要なビルド手順を含む）、ライセンス文書、ライブラリ交換・再リンクなどの手段を利用者に用意します。必要なソースの配布方法は各条件に合わせます。特に Type 2 runtime は libfuse 等を静的リンクする構成があるため、runtime 自体とその依存物も確認対象です。アプリ本体の GitHub URL だけで完了とはみなしません。
- 新しい配布物で起動・保存・復元・書き出し・終了時の確認を行います。保存データはテスト用を使います。
- 確認済みバイナリと対応するソースのタグを揃え、GitHub Releases に掲載します。最終ファイルから SHA256SUMS を生成します。

```bash
sha256sum Yohaku_0.1.2_amd64.AppImage Yohaku_0.1.2_amd64.deb > SHA256SUMS
sha256sum -c SHA256SUMS
```

両方を同時に公開できない場合は、先にソースや条件を確認済みのパッケージだけ公開する選択もできます。掲載するファイルだけでチェックサムを作成してください。未確認の同梱物については、確認後に追加配布できます。

参考資料

- [GitHub のライセンスガイド](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository)
- [MIT License](https://opensource.org/license/mit)
- [GNU LGPL 2.1](https://www.gnu.org/licenses/old-licenses/lgpl-2.1.html)
- [AppImage Type 2 runtime](https://github.com/AppImage/type2-runtime)
- [Tauri のバンドル設定](https://v2.tauri.app/reference/config/#bundleconfig)
- [文化庁 AI と著作権について](https://www.bunka.go.jp/seisaku/chosakuken/aiandcopyright.html)
