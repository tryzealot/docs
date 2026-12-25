# 環境変数

## .env ファイル

以下のオプションに従って適切な値を設定できます。値を設定したら、サーバーを起動する前にファイル名を `.env` に変更してください。

## HTTPS (SSL) の設定

**Apple の規定により、オンライン配布およびダウンロードサービスには HTTPS が必須となっているため**、
再デプロイ時にアプリケーションのダウンロードは強制的に HTTPS プロトコルで行われます。

単一マシンでのスタンドアロン構成でデプロイする場合は、Let's Encrypt の無料 SSL 証明書を有効にすることをおすすめします。

```bash
ZEALOT_CERT_EMAIL=zealot@example.com
```

> 以下の自己署名証明書ファイル名とは同時に設定できません。

デプロイ先のマシンで自己署名証明書しか使用できない場合は、以下のように設定する必要があります。
ただし、iOS でダウンロード・インストールを許可するには、あらかじめ iOS デバイス側で自己署名証明書を信頼する設定が必要な点に注意してください（非推奨）。

```bash
ZEALOT_CERT=zealot.example.com.pem
ZEALOT_CERT_KEY=zealot.example.com-key.pem
```

## URL (ドメイン) の設定

必ず設定してください。未設定の場合、ダウンロードされたアプリケーションや一部の静的リソースに正しくアクセスできません。

```bash
# http:// や https:// は不要です
ZEALOT_DOMAIN=zealot.example.com
```

### サブドメインルーティング (Pro)

`ZEALOT_DOMAIN` は正規のベースホスト（例: `zealot.example.com`）であり、ワイルドカードルート（`example.com`）ではありません。`Pro` では組織を `<slug>.<base-host>` としてルーティングします（スラッグ `acme` は `acme.zealot.example.com` に解決されます）。パススラッグで明示的に別の組織が指定されない限り、ベースホストはデフォルト組織に解決されます。

組織のサブドメインを使用するには、以下を設定してください。

- 同じデプロイメントを指す `*.<base-host>`（例: `*.zealot.example.com`）のワイルドカード DNS
- `<base-host>` と `*.<base-host>` の両方をカバーするワイルドカード TLS 証明書（または同等の SAN を持つ証明書）
- 元の `Host` ヘッダーを変更せずに転送するリバースプロキシ（`acme.zealot.example.com` をベースホストに書き換えないでください）

`www` の扱い、ホスト/パスのフォールバック、ダウングレード後の 404 動作については、[組織とロール](/docs/user-guide/organizations)を参照してください。

## データベース設定

既存の PostgreSQL サービスを再利用できる場合は、
docker-compose でデフォルト構成されるサービスを使用する代わりに、カスタム設定で接続することもできます。

### Postgres

```bash
# URL 形式の変数を使用する場合
ZEALOT_DATABASE_URL="postgresql://postgres:ze@l0t@127.0.0.1:5432/zealot?sslmode=disable"

# 個別の変数を使用する場合
ZEALOT_POSTGRES_HOST=127.0.0.1
ZEALOT_POSTGRES_PORT=5432
ZEALOT_POSTGRES_USERNAME=postgres
ZEALOT_POSTGRES_PASSWORD=ze@l0t
ZEALOT_POSTGRES_DB_NAME=zealot
ZEALOT_POSTGRES_SSLMODE=disable/allow/prefer/verify-ca/verify-full
```

SSL モードの詳細については https://www.postgresql.org/docs/current/libpq-ssl.html を参照してください。

## デフォルト言語の設定

言語パック | 値
---|---
zh-CN | 簡体字中国語（デフォルト）
en | 英語

```bash
DEFAULT_LOCALE=en
```

## デフォルト外観の設定

外観 | 値
---|---
light | ライトモード（デフォルト）
dark | ダークモード
auto | システム自動

```bash
ZEALOT_APPEARANCE=dark
```

## デフォルト管理者の設定

以下の設定を行わない場合でも、デフォルトで以下のアカウントとパスワードが管理者権限を持つアカウントとして生成されます。
設定後はパスワードを変更することを推奨します。

```bash
ZEALOT_ADMIN_EMAIL=admin@zealot.com
ZEALOT_ADMIN_PASSWORD=ze@l0t
```

## メールの設定

現在、メール通知サービスの設定には `smtp` のみがサポートされています。
メール通知は主にユーザー登録、アクティベーションメールの送信、パスワード変更機能に影響しますが、有効にしなくても基本機能の利用には支障ありません。

```bash
# SMTP settings
SMTP_DOMAIN=zealot.example.com
SMTP_ADDRESS=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=you@gmail.com
SMTP_PASSWORD=your_app_password
SMTP_AUTH_METHOD=plain
SMTP_ENABLE_STARTTLS=true

# Sender and email address by default
ACTION_MAILER_DEFAULT_FROM=notification@zealot.com
ACTION_MAILER_DEFAULT_TO=noreply-to@zealot.com
```

:::caution

Google は安全性の低いアプリからの[サインインをブロック](https://support.google.com/accounts/answer/6010255)する場合があります。
[こちら](https://www.google.com/settings/security/lesssecureapps)から Gmail の設定を変更してアクセスを許可できます。
Gmail アカウントで 2 段階認証プロセスを有効にしている場合は、通常のパスワードの代わりに
[アプリパスワード](https://myaccount.google.com/apppasswords)を生成して使用する必要があります。

:::

## 機能の切り替え

### 新規ユーザー登録の有効化

新規登録を無効にした場合、管理者は管理パネルのユーザー管理画面から手動でユーザーを追加できます。

```bash
# 登録を有効にする
ZEALOT_REGISTER_ENABLED=true

# 登録を無効にする
ZEALOT_REGISTER_ENABLED=false
```

### 組み込みユーザー認証の有効化

:::info

6.1.0 以降で利用可能です。

:::

組み込み認証システムによるユーザーログインを有効または無効にします。無効にした場合、サードパーティ認証のみが利用可能になります。

```bash
# 組み込み認証システムを有効にする
ZEALOT_LOGIN_ENABLED=true

# 組み込み認証システムを無効にする
ZEALOT_LOGIN_ENABLED=false
```

### パスワードレスログインの有効化

:::info

6.2.0 以降で利用可能です。

:::

メールリンクによるパスワードレスログインを有効または無効にします。

```bash
# デフォルトは無効
ZEALOT_PASSWORDLESS_LOGIN_ENABLED=true

# メールリンクトークンの有効期限（分）
ZEALOT_PASSWORDLESS_TOKEN_EXPIRY_MINUTES=20
```

### ゲストモードの有効化

ゲストモードを有効にすると、ログインなしでアプリケーションの閲覧・ダウンロード・インストールが可能になります。
社内利用などで厳密な権限管理が不要な環境での利用におすすめです。
詳細な権限比較については、[こちらを参照してください](/docs/user-guide/administrator/permissions)。

```bash
# ゲストモードを有効にする
ZEALOT_GUEST_MODE=true

# ゲストモードを無効にする
ZEALOT_GUEST_MODE=false
```

### レガシー developer バックフィルのスキップ

7.0 の初回起動時に、従来のグローバル `developer` ロールを持つアカウントはアプリごとの `developer` 権限へ変換されます。`off` に設定するとこの変換をスキップでき、該当アカウントは読み取り専用のメンバーのまま維持されます。

```bash
# バックフィルは起動ごとに実行され、レガシー developer が残っていない場合は何もしません
ZEALOT_LEGACY_DEVELOPER_BACKFILL=on

# バックフィルをスキップする
ZEALOT_LEGACY_DEVELOPER_BACKFILL=off
```

## アナリティクスの設定

### Google Analytics

Google Analytics は Google が提供するウェブサイト解析サービスです。Universal Analytics のみサポートしており、GA4 には対応していません。

```bash
GOOGLE_ANALYTICS_ID=UA-12345678-9
```

### Umami

Umami はオープンソースのウェブサイト解析ツールで、セルフホストまたは公式サービスを利用できます。`UMAMI_SCRIPT_URL` を設定しない場合は公式サービスがデフォルトで有効になります。

```bash
UMAMI_SCRIPT_URL=https://analytics.us.umami.is/script.js
UMAMI_WEBSITE_ID=12345678-9
```

### Clarity

Clarity は Microsoft が提供するウェブサイト解析サービスです。

```bash
CLARITY_ANALYTICS_ID=12345678-9
```

## ログ出力形式

ログ形式には [lograge](https://github.com/roidrage/lograge) を使用しており、以下の出力形式を選択できます。

名称 | 説明 | 備考
-----|-------------|-----
`rails` | Rails 組み込み形式 | [ドキュメント](https://guides.rubyonrails.org/debugging_rails_applications.html#sending-messages)
`json` | JSON | キーと値の内容を JSON データに変換
`graylog2` | Graylog2 形式 | JSON 形式の別バリエーション
`ltsv` | LTSV 形式 | キーと値をコロンで結合し `\t` で区切る形式
`keyvalue` | Key-value 形式 | キーと値をイコールで結合しスペースで区切る形式。**デフォルト形式**

```bash
ZEALOT_LOG_FORMAT=json
```
