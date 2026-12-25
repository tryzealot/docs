---
sidebar_label: "システム要件"
---

# Zealot セルフホスト要件

このページでは、サーバーに Zealot をインストールして稼働させるために必要な要件を説明します。

## オペレーティングシステム

Zealot はほとんどの Linux 環境にインストール可能ですが、OS ごとの公式サポートは提供していません。

## ハードウェア要件

### アーキテクチャ

Zealot は現在、x86_64 (amd64) または arm64 (armv8/aarch64) ベースの主要な Linux OS（Debian、Ubuntu、CentOS、Arch Linux、Armbian など）で動作します。

### CPU

CPU 要件は利用状況と想定されるワークロードによって異なります。ワークロードには、アップロード・解析されるアプリやデバッグファイルの数、アプリのダウンロード回数、トリガーされる Webhook の回数、Apple Developer のテストデバイス同期頻度、スケジュールバックアップの容量や頻度などが影響します。

以下は、Zealot の想定規模に応じた推奨最小 CPU ハードウェアの目安です。

- **1 コア** が**必須**の最小コア数です。

### メモリ

メモリ要件も利用状況と想定されるワークロードによって異なります。ワークロードには、アップロード・解析されるアプリやデバッグファイルの数、アプリのダウンロード回数、トリガーされる Webhook の回数、Apple Developer のテストデバイス同期頻度、スケジュールバックアップの容量や頻度などが影響します。

以下は、Zealot の想定規模に応じた推奨最小メモリ容量の目安です。

- **512MB RAM** が**必須**の最小メモリサイズです。

### ストレージ

必要なディスク容量は、アップロードされるアプリやデバッグファイルのサイズと数、およびバックアップファイルに大きく依存します。

## ソフトウェア要件

### Ruby バージョン

- Ruby 3.1 以上が必要です。

標準の MRI 実装の Ruby を使用する必要があります。Zealot はネイティブ拡張を含む複数の Gem を必要とします。

### Node.js バージョン

Zealot はフロントエンドアセットのコンパイルに [esbuild](https://esbuild.github.io/) と [sass](https://sass-lang.com/) を使用します。

より高速に動作するため、Node 18.x 以上を推奨します。

現在実行中のバージョンは `node -v` で確認できます。`18.x` 未満のバージョンを使用している場合は、
新しいバージョンへアップデートしてください。コミュニティメンテナンスパッケージからのインストール方法やソースからのコンパイル手順は、[Node.js ウェブサイト](https://nodejs.org/en/download/)で確認できます。

## データベース

サポートされているデータベースは PostgreSQL のみです。現時点で他の代替データベースをサポートする予定はありません。

### PostgreSQL 要件

PostgreSQL を稼働させるサーバーには、_少なくとも_ 5〜10 GB の空きストレージが必要です。
ただし、正確な要件は Zealot インスタンスの利用状況によって異なります。

開発およびテストで使用されている最新の安定版 PostgreSQL の利用を強く推奨します。

## バックグラウンド処理

GoodJob はマルチスレッドプロセスでバックグラウンドジョブを処理します。
このプロセスは Rails スタック全体とともに起動するため、メモリリーク等により時間経過とともにメモリ使用量が増加することがあります。
非常にアクティブなサーバーでは、GoodJob プロセスが 1GB 以上のメモリを使用する場合があります。

## サポートされている Web ブラウザ

:::tip

ブラウザで JavaScript が無効になっている環境での Zealot の利用はサポートしていません。

:::

Zealot は以下の Web ブラウザをサポートしています。

- [x] [Mozilla Firefox](https://www.mozilla.org/en-US/firefox/new/)
- [x] [Google Chrome](https://www.google.com/chrome/)
- [x] [Chromium](https://www.chromium.org/getting-involved/dev-channel)
- [x] [Apple Safari](https://www.apple.com/safari/)
- [x] [Microsoft Edge](https://www.microsoft.com/en-us/edge)
