# Fastlane プラグイン

## Zealot プラグインの追加

> [fastlane](https://fastlane.tools) は、Android および iOS のデプロイを簡素化することを目的としたオープンソースプラットフォームです。
> fastlane を使用すると、開発からリリースまでのワークフローのあらゆる側面を自動化し、
> コミュニティによって構築された数百もの fastlane アクションやプラグインを使用してデプロイワークフローをカスタマイズできます。

[fastlane-plugin-zealot](https://github.com/tryzealot/fastlane-plugin-zealot) は、Zealot 向けのアプリアップロード、`debug_file`、およびバージョンチェックの各アクションを提供します。シェルで次のようにインストールしてください。

```bash
$ fastlane add_plugin zealot
```

## その他の便利なプラグイン

さらに、本プロジェクトの作者がオープンソースとして公開している他の fastlane プラグインも多数あります。きっと役立つものが見つかるはずです。

プラグイン | 説明 |
---|---
[fastlane-plugin-ci_changelog](https://github.com/icyleaf/fastlane-plugin-ci_changelog) | CI サービス上で、SCM の前回コミットから最新コミットまでの変更履歴（Changelog）を自動生成します。
[fastlane-plugin-update_jenkins_build](https://github.com/icyleaf/fastlane-plugin-update_jenkins_build)  | Jenkins のビルド説明を更新します。
[fastlane-plugin-humanable_build_number](https://github.com/icyleaf/fastlane-plugin-humanable_build_number)  | 一意で人間にとって読みやすいアプリのビルド番号を自動生成します。
[fastlane-plugin-app_info](https://github.com/icyleaf/fastlane-plugin-app_info) | モバイルアプリ（ipa、apk、aab ファイル）の解析（Teardown）ツール。バージョン、アプリ名、アイコンなどのメタデータを解析します。
[fastlane-plugin-android_channels](https://github.com/icyleaf/fastlane-plugin-android_channels)  | チャンネル付きで未署名 APK をパッケージ化し、一般的な方法で `META-INF` にチャンネル用の空ファイルを書き込みます。
[fastlane-plugin-ram_disk](https://github.com/icyleaf/fastlane-plugin-ram_disk)  | 仮想 RAM ディスクを使用して各種処理を実行します。
