---
sidebar_label: "Render"
---

# Render への Zealot デプロイガイド

Zealot は `render.yaml` という名前の Render [Blueprint](https://render.com/docs/blueprint-spec) を使って [render.com](https://render.com/) へデプロイできます。

## Render へのデプロイ

* [Zealot Docker イメージ](https://ghcr.io/tryzealot/zealot) を使用します。
* アップロードされたファイルやコンテンツの永続 SSD ストレージとして [Render Disks](https://render.com/docs/disks) を使用します。
* バッキングデータベースとして [PostgreSQL](https://render.com/docs/databases) を使用します。

### インストールボタン

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/tryzealot/zealot)
