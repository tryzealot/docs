---
sidebar_label: "ステップバイステップ"
---

# Docker デプロイガイド

Docker を用いた手軽なデプロイ手順であり、[オンプレミスデプロイガイド](/docs/self-hosted/deployment/docker)の詳細解説でもあります。

## バージョン

- 安定版（Stable） - 7.0.0/latest - `ghcr.io/tryzealot/zealot:latest`
- ナイトリー版（Nightly） - develop - `ghcr.io/tryzealot/zealot:nightly` - `develop` ブランチのコミットごとにビルドされます。

## レジストリ

- Docker Container Registry: https://hub.docker.com/r/tryzealot/zealot/
- Github Container Registry: https://github.com/tryzealot/zealot/pkgs/container/zealot (**推奨**)

## ステップバイステップ

### Docker のインストール

[公式チュートリアル](https://get.docker.com/)に従って Docker をインストールします。

### Docker-Compose のインストール

[公式チュートリアル](https://docs.docker.com/compose/install/)に従って docker-compose をインストールします。

### .env ファイルの設定

サンプルの [config.env](https://github.com/tryzealot/zealot-docker/blob/master/config.env) ファイルをダウンロードし、環境に合わせてカスタマイズします。

### サイトドメインの設定

未設定の場合、2 回目の確認時に再度リマインドされます。

### SSL 証明書の設定

以下の 3 つの方法を提供しています（最後の方法でも HTTPS プロトコルヘッダーが生成されます）。

- Let's Encrypt SSL を使用する
- 自己署名 SSL を使用する
- Zealot サービスを非 SSL で使用する（ゲートウェイまたはリバースプロキシ側で SSL を管理する必要があります）

### docker-compose.yml の生成

設定ファイルでは少なくとも 3 つのサービスが生成され、最初の 2 つの証明書方式を使用する場合は追加のサービスが構成されます。

- `zealot-zealot`: リバースプロキシゲートウェイサービス経由で中核の Web および API サービスを提供
- `zealot-postgres`: データベースサービス
- `zealot-web`: リバースプロキシゲートウェイサービス（サービスおよび証明書管理用、任意）

### 永続ストレージ用の Docker ボリューム作成

永続ストレージに保存されるデータ：

- `zealot-uploads`: アップロードされたアプリファイルと抽出されたアイコン、アップロードされたデバッグファイル
- `zealot-backup`: バックアップファイル
- `zealot-postgres`: 中核データベースデータ

### イメージのプル

初回利用時にはデータベースの初期化、サンプルアプリケーションデータの読み込み、管理者アカウントの作成が行われます。
これらは以降の Zealot アップデートでも必要になります。

```bash
docker-compose pull
```

### データベースの初期化またはアップグレード

コンテナの初回起動時に、データベースの初期化、サンプルアプリケーションデータの読み込み、管理者アカウントの作成が自動的に行われます。以降のリリースでも同じ起動処理で保留中のマイグレーションが適用されるため、新しいイメージをプルしてコンテナを再起動するだけでアップグレードが完了します。個別のコマンド実行は不要です。

`developer` がグローバルロールだったリリースからアップグレードする場合、7.0 の初回起動時に該当アカウントはアプリごとの `developer` 権限へ変換されます。事前に変更内容を確認するには `docker-compose exec zealot bin/rails zealot:permissions:backfill DRY_RUN=1` を実行するか、初回起動前に `ZEALOT_LEGACY_DEVELOPER_BACKFILL=off` を設定して変換をスキップしてください。変換を行わない場合、それらのアカウントは読み取り専用メンバーのままとなり、レガシー developer が残っている間は `zealot:permissions:check` が失敗します。

### docker-compose の起動

セキュリティ上の配慮およびユーザー独自の運用に合わせるため、サービスの起動は手動で実行します。

```bash
docker-compose up -d
```

## 高度な設定

### カスタムボリューム

パスをカスタマイズする方法は 2 つあります（カスタムパスを `/data/zealot` と仮定します）。

#### 1. カスタム Docker ボリュームを作成する

```sh
docker volume create --name zealot-uploads \
  --opt type=none \
  --opt o=bind \
  --opt device=/data/zealot/zealot-uploads

docker volume create --name zealot-backup \
  --opt type=none \
  --opt o=bind \
  --opt device=/data/zealot/zealot-backup

docker volume create --name zealot-postgres \
  --opt type=none \
  --opt o=bind \
  --opt device=/data/zealot/postgres
```

#### 2. docker-compose ファイルの volumes セクションを変更する

`docker-compose.yml` ファイルを開き、`volumes:` を以下のように編集します。

```yaml
volumes:
  zealot-uploads:
    driver: local
    driver_opts:
      o: bind
      type: none
      device: /data/zealot/uploads
  zealot-backup:
    driver: local
    driver_opts:
      o: bind
      type: none
      device: /data/zealot/backup
  zealot-postgres:
    driver: local
    driver_opts:
      o: bind
      type: none
      device: /data/zealot/postgres
```

## 完全な設定例

```yaml
version: "3.8"

x-restart-policy: &restart_policy
  restart: unless-stopped

x-defaults: &defaults
  <<: *restart_policy
  image: ghcr.io/tryzealot/zealot:nightly
  depends_on:
    - postgres
  env_file: .env
  volumes:
    - zealot-uploads:/app/public/uploads
    - zealot-backup:/app/public/backup
    - ./log:/app/log                        # Optional: persisting log files.
  healthcheck:
    test: ["CMD-SHELL", "wget -q --spider --proxy=off localhost/health || exit 1"]

services:
  postgres:
    <<: *restart_policy
    image: postgres:18-alpine
    volumes:
      - zealot-postgres:/var/lib/postgresql/data
    environment:
      PGDATA: /var/lib/postgresql/data/18
      POSTGRES_PASSWORD: ze@l0t
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "postgres"]
  zealot:
    <<: *defaults
    # Port mapping can be enabled without the need for reverse proxy,
    # mutually exclusive with the web reverse proxy service below.
    ports:
      - "80:80"
  # Optional: Use a reverse proxy to host SSL certificates and services.
  web:
    image: caddy:2-alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./caddy/etc/caddy/Caddyfile:/etc/caddy/Caddyfile:ro
      - ./caddy/etc/caddy/certs:/etc/caddy/certs:ro
    env_file: .env
    environment:
      ACME_AGREE: "true"

# There are three methods of persistence:
volumes:
  # 1. docker compose inside volumes
  - zealot-uploads
  - zealot-backup
  - zealot-postgres

  # 2. docker compose external volumes
  zealot-uploads:
    external: true
  zealot-backup:
    external: true
  zealot-postgres:
    external: true

  # 3. mount local path
  zealot-uploads:
    driver: local
    driver_opts:
      o: bind
      type: none
      device: /tmp/zealot/uploads
  zealot-backup:
    driver: local
    driver_opts:
      o: bind
      type: none
      device: /tmp/zealot/backup
  zealot-postgres:
    driver: local
    driver_opts:
      o: bind
      type: none
      device: /tmp/postgres
```

:::note PostgreSQL バージョン
新規インストールでは PostgreSQL 18 が使用され、データベースはバージョン別のディレクトリに保存されます。既存のデプロイメントではインストール時の PostgreSQL バージョンが維持されるため、既存データベースのアップグレードには別途データマイグレーションが必要です。
:::


## 既存デプロイメントの PostgreSQL アップグレード

新規インストールでは PostgreSQL 18 が使用されますが、既存のデプロイメントではインストール時のバージョンがそのまま維持されます。`./deploy` がデータベースイメージを自動的に変更することはありません。メジャーバージョンの変更はディスク上のフォーマットが変わるため、イメージの変更とあわせてデータマイグレーションを行う必要があります。

以下の手順では元のデータディレクトリを残したまま作業するため、ロールバックが可能です。まずはステージング環境で実施してください。なお、ここでは `config.env` のデフォルト認証情報（`postgres` / `zealot` / `ze@l0t`）と名前付きボリューム `zealot-postgres` を前提としています。変更している場合は適宜置き換えてください。

1. 稼働中のデータベースから論理ダンプを取得します。`pg_dump` は一貫性のあるスナップショットを読み取るため、この手順中はアプリを起動したままにできます。

```bash
docker compose exec -T postgres pg_dump -U postgres -Fc zealot > zealot-db.dump
```

2. 同じボリューム上に、バージョン別のデータディレクトリと別のホストポートを使って一時的な PostgreSQL 18 コンテナを起動します。古いデータディレクトリは `/var/lib/postgresql/data` にそのまま残り、新しいクラスタがその横に作成されます。

```bash
docker run -d --name zealot-postgres-migrate \
  -v zealot-postgres:/var/lib/postgresql/data \
  -e PGDATA=/var/lib/postgresql/data/18 \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=ze@l0t \
  -e POSTGRES_DB=zealot \
  -p 127.0.0.1:5433:5432 \
  postgres:18-alpine

# Wait until the new cluster is ready
docker exec zealot-postgres-migrate pg_isready -U postgres
```

3. 取得したダンプを新しいクラスタへリストアします。

```bash
docker exec -i zealot-postgres-migrate \
  pg_restore --no-owner -U postgres -d zealot < zealot-db.dump
```

4. スタックを停止し、compose ファイルで新しいバージョンを指定してコンテナを再作成します。

```yaml
services:
  postgres:
    image: postgres:18-alpine
    volumes:
      - zealot-postgres:/var/lib/postgresql/data
    environment:
      PGDATA: /var/lib/postgresql/data/18
```

```bash
docker compose down
docker compose up -d
```

5. 動作に問題がないことを確認したら、一時コンテナとローカルのダンプファイルを削除します。

```bash
docker rm -f zealot-postgres-migrate
rm zealot-db.dump
```

ロールバックする場合は、`docker-compose.yml` の `image` とマウントパスを元の設定に戻してコンテナを再作成してください。PostgreSQL 14 のデータディレクトリは削除されていません。

:::note
`./deploy` は既存の `docker-compose.yml` に記載されている PostgreSQL バージョンを保持するため、編集後のバージョンは次回以降の実行でも維持されます。
:::
