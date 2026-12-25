# サードパーティ認証

Zealot は対応するサードパーティサービスを利用したログイン認証をサポートしています。以下の環境変数、または管理パネルの設定ページから設定できます。

サービス | プロバイダー
---|---
Feishu | `feishu`
Github | `github`
Gitlab | `gitlab`
Gitea  | `gitea`
Google | `google_oauth2`
LDAP | `ldap`
OpenID Connect | `openid_connect`

上記のサービスでコールバックアドレスを設定する必要がある場合は、以下の形式で統一して設定してください。

```
https://zealot.example.com/users/auth/:provider/callback
```

ここで `:provider` は上記の対応サードパーティサービスの識別子です。例：

```bash
# Google を有効にする場合は `:provider` を `google_oauth2` に置き換えます。
https://zealot.example.com/users/auth/google_oauth2/callback
```

## Github

1. [Github](http://github.com) アカウントを登録するか、セルフホストサービスを用意します。
1. Developer Settings -> OAuth Apps ページでアプリケーションを作成します。
1. `Redirect URI` に `https://zealot.example.com/users/auth/github/callback` のように設定します（ドメインは環境に合わせて置き換えてください）。
1. スコープ `user` をチェックします。デフォルトでは Zealot はこのスコープのみを使用します。組織検証を行う場合はスコープに `read:org` を追加し、`GITHUB_REQUIRED_ORG` を設定してください。

```bash
GITHUB_ENABLED=true
GITHUB_SITE=https://github.com/login/oauth/authorize
GITHUB_SCOPE=user,read:org
GITHUB_APP_ID=
GITHUB_SECRET=
GITHUB_REQUIRED_ORG=
```

## Gitlab

1. [Gitlab](http://gitlab.com) アカウントを登録するか、セルフホストサービスを用意します。
1. Preferences -> Applications ページでアプリケーションを作成します。
1. `Redirect URI` に `https://zealot.example.com/users/auth/gitlab/callback` のように設定します（ドメインは環境に合わせて置き換えてください）。
1. スコープ `read_user` をチェックします。デフォルトでは Zealot はこのスコープのみを使用しますが、`api` スコープを有効にしても動作します。

```bash
GITLAB_ENABLED=true
GITLAB_SITE=https://gitlab.com/api/v4
GITLAB_SCOPE=read_user
GITLAB_APP_ID=
GITLAB_SECRET=
```

## Gitea

1. [Gitea](http://gitea.com) アカウントを登録するか、セルフホストサービスを用意します。
1. Settings -> Application ページで OAuth2 アプリケーションを作成します。
1. `Redirect URI` に `https://zealot.example.com/users/auth/gitea/callback` のように設定します（ドメインは環境に合わせて置き換えてください）。
1. スコープ `user` をチェックします。デフォルトでは Zealot はこのスコープのみを使用します。

```bash
GITEA_ENABLED=true
GITEA_SITE=https://gitea.com
GITEA_SCOPE=user
GITEA_APP_ID=
GITEA_SECRET=
```

## Google

1. Google アカウントを登録します。
1. [Google Cloud Platform](https://console.cloud.google.com/apis/dashboard) サービスを有効にします。
1. プロジェクトを選択または作成し、認証情報（Credentials）ページへ移動します。
1. ウェブアプリケーションとして OAuth クライアント ID を作成し、承認済みのリダイレクト URI に `https://zealot.example.com/users/auth/google_oauth2/callback` のように設定します（ドメインは環境に合わせて置き換えてください）。

```bash
GOOGLE_OAUTH_ENABLED=true
GOOGLE_CLIENT_ID=
GOOGLE_SECRET=
```

## Feishu (Lark)

1. Feishu (Lark) アカウントを登録し、モバイルアプリをダウンロードします。
1. [Open platform](https://open.feishu.cn/app/) を有効にしてアプリケーションを作成し、`app_id` と `app_secret` を取得します。
1. コールバック URL に `https://zealot.example.com/users/auth/feishu/callback` のように設定します（ドメインは環境に合わせて置き換えてください）。
1. ユーザー情報フィールドのスコープで `email address` をチェックします（任意）。
1. バージョンを作成して公開します。

```bash
FEISHU_ENABLED=true
FEISHU_APP_ID=
FEISHU_APP_SECRET=
```

## LDAP

```bash
LDAP_ENABLED=true
LDAP_HOST=10.0.0.1
LDAP_PORT=389
LDAP_METHOD=plain
LDAP_BIND_DN="cn=Manager,dc=example,dc=com"
LDAP_PASSWORD=password
LDAP_BASE="ou=People,dc=example,dc=com"
LDAP_UID=uid
```

## OpenID Connect

自動検出モード（Auto-discovery）と手動設定の両方をサポートしています。

### 自動検出

自動検出モードを有効にすると、`[OIDC_ISSUER_URL]/.well-known/openid-configuration` から設定を自動的に取得します。

```bash
OIDC_ENABLED=true
OIDC_NAME=OIDC Provider
OIDC_CLIENT_ID=
OIDC_CLIENT_SECRET=
OIDC_SCOPE=openid,email,profile
OIDC_RESPONSE_TYPE=code
OIDC_UID_FIELD=preferred_username
OIDC_ISSUER_URL=https://oidc.example.com
OIDC_DISCOVERY=true
```

### 手動設定

```
OIDC_ENABLED=true
OIDC_NAME=OIDC Provider
OIDC_CLIENT_ID=
OIDC_CLIENT_SECRET=
OIDC_SCOPE=openid,email,profile
OIDC_RESPONSE_TYPE=code
OIDC_UID_FIELD=preferred_username
OIDC_ISSUER_URL=https://oidc.example.com
OIDC_AUTH_URI=/authorize
OIDC_TOKEN_URI=/token
OIDC_USERINFO_URI=/userinfo
```

上記の `OIDC_AUTH_URI`、`OIDC_TOKEN_URI`、`OIDC_USERINFO_URI` は未設定の場合、上記のデフォルトパスが使用されます。
