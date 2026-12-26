---
sidebar_label: "アプリ"
---

# アプリ API

## アプリのアップロード

単一の iOS、Android、または macOS のアプリファイルをアップロードします。

```
POST /api/apps/upload
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要です。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| file | `File` | true | アプリファイル |
| channel_key | `String` | false | チャンネルキー<br />空のままにすると新しいアプリを作成します |
| name | `String` | false | アプリ名<br />空のままにすると、指定されたファイルから解析されたメタデータのアプリ名を使用します |
| release_type | `String` | false | 例: debug、beta、adhoc、release、enterprise など |
| source | `String` | false | アップロード元（デフォルトは `api`） |
| changelog | `String` | false | 変更履歴（Changelog）<br />プレーンテキストまたは JSON 形式の構造体が利用可能です |
| branch | `String` | false | Git のブランチ名 |
| git_commit | `String` | false | Git コミット |
| ci_url | `String` | false | CI のビルド URL |
| custom_fields | `String` | false | JSON 形式のカスタムフィールド<br />アプリのリリースページにタイトル、値、<br />および Font Awesome のアイコンを設定・表示できます |

`changelog` 属性では、`プレーンテキスト` と `JSON` 形式の両方のコンテンツを受け付けます。

**プレーンテキスト**:

```
message 1\nmessage 2
```

**JSON**:

```json
[
  {
    "message": "message 1",
    "author": "admin",
    "email": "admin@zealot.com",
    "date": "2021-11-11 11:11:11"
  },
  {
    "message": "message 1",
    "author": "developer",
    "email": "developer@zealot.com",
    "date": "2021-11-11 11:11:11"
  }
]
```

`custom_fields` 属性は、`JSON` 形式の構造体を使用して各キーと値から構成します。たとえば、国名を `country=China` として [flag](https://fontawesome.com/v5.15/icons/flag?style=solid) アイコン付きで表示する場合は次のようにします。

```diff
curl -X POST \
  'https://YOUR_ZEALOT_URL/api/apps/upload' \
   --form 'token="token"' \
   --form 'channel_key="channel_key"' \
+  --form 'custom_fields="[{"name":"country","value":"China","icon":"fas fa-flag"}]"' \
   --form 'file=@/path/to/your/app'
```

### レスポンスボディ

```json
{
  "id": 50,
  "version": 7,
  "app_name": "Test Android",
  "bundle_id": "com.test.app",
  "release_version": "1.0",
  "build_version": "1",
  "source": "SOURCE",
  "branch": "master",
  "git_commit": "e9de48513dbb6abfbxxxxxxxxxxxxxxxxxxxxxxxx",
  "ci_url": "",
  "size": 1565486,
  "icon_url": "/uploads/apps/a1/r1/icons/app_icon.png",
  "release_url": "https://YOUR_ZEALOT_URL/channels/1XmpC/releases/1",
  "install_url": "https://YOUR_ZEALOT_URL/download/releases/1",
  "qrcode_url": "https://YOUR_ZEALOT_URL/channels/1XmpC/releases/1/qrcode?size=thumb",
  "changelog": [
    {
      "message": "Changelog message 1"
    },
    {
      "message": "Changelog message 2"
    }
  ],
  "text_changelog": "- Changelog message 1\n- Changelog message 2",
  "custom_fields": [],
  "created_at": "2021-09-01T11:43:33.977+08:00",
  "app": {
    "id": 1,
    "name": "App name"
  },
  "scheme": {
    "id": 8,
    "name": "Test"
  },
  "channel": {
    "slug": "1XmpC",
    "name": "Android",
    "device_type": "android",
    "bundle_id": "*",
    "git_url": null,
    "has_password": false
  }
}
```

## アプリ一覧の取得

アプリの一覧を取得します。

このエンドポイントでは、ページネーションパラメーター `page` と `per_page` を指定して一覧を絞り込むことができます。

```
GET /api/apps
```

### パラメーター

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| page | `Integer` | false | ページ番号（デフォルト: `1`） |
| per_page | `Integer` | false | 1 ページあたりの表示件数（デフォルト: `25`、最大: `100`） |

### レスポンスボディ

```json
[
  {
    "id": 1,
    "name": "Zealot",
    "schemes": [
      {
        "id": 1,
        "name": "Adhoc",
        "channels": [
          {
            "slug": "X1IXN",
            "name": "Android",
            "device_type": "android",
            "bundle_id": "*",
            "git_url": null,
            "has_password": false
          },
          {
            "slug": "O1qHk",
            "name": "iOS",
            "device_type": "ios",
            "bundle_id": "*",
            "git_url": null,
            "has_password": false
          }
        ]
      },
      {
        "id": 2,
        "name": "Production",
        "channels": [
          {
            "slug": "l19Tl",
            "name": "Android",
            "device_type": "android",
            "bundle_id": "*",
            "git_url": null,
            "has_password": false
          },
          {
            "slug": "8selv",
            "name": "iOS",
            "device_type": "ios",
            "bundle_id": "*",
            "git_url": null,
            "has_password": false
          }
        ]
      }
    ]
  }
]
```

## アプリの取得

アプリの名前、スキーム、チャンネルなどの情報を取得します。

```
GET /api/apps/:id
```

### パラメーター

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | `Integer` | true | ID |

### レスポンスボディ

```json
{
  "id": 1,
  "name": "Zealot",
  "schemes": [
    {
      "id": 5,
      "name": "Test App",
      "channels": [
        {
          "slug": "X1IXN",
          "name": "Android",
          "device_type": "android",
          "bundle_id": "*",
          "git_url": null,
          "has_password": false
        },
        {
          "slug": "O1qHk",
          "name": "iOS",
          "device_type": "ios",
          "bundle_id": "*",
          "git_url": null,
          "has_password": false
        }
      ]
    }
  ]
}
```

## アプリのバージョン一覧の取得

指定したチャンネルキーに紐づくアプリのバージョン一覧を取得します。

```
GET /api/apps/versions
```

### パラメーター

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| channel_key | `String` | true | チャンネルキー |
| page | `Integer` | false | ページ番号（デフォルト: `1`） |
| per_page | `Integer` | false | 1 ページあたりの表示件数（デフォルト: `25`、最大: `100`） |

### レスポンスボディ

```json
{
  "app_name": "Zealot iOS",
  "bundle_id": "*",
  "git_url": null,
  "app": {
    "id": 3,
    "name": "Zealot"
  },
  "scheme": {
    "id": 5,
    "name": "AdHoc"
  },
  "releases": [
    {
      "version": 2,
      "app_name": "Zealot iOS",
      "bundle_id": "im.ews.zealot",
      "release_version": "1.0.0",
      "build_version": "10292024",
      "source": "Web",
      "branch": "",
      "git_commit": "",
      "ci_url": "",
      "size": 79712596,
      "icon_url": "https://tryzealot.ews.im/uploads/apps/a3/r21/icons/8ab13dc08321f9f3412a9fa98689d9c3.png",
      "install_url": "itms-services://?action=download-manifest&url=https://tryzealot.ews.im/api/apps/O1qHk/1/install",
      "changelog": [],
      "created_at": "2019-12-25T14:26:06.608+08:00"
    },
    {
      "version": 1,
      "app_name": "Zealot iOS",
      "bundle_id": "im.ews.zealot",
      "release_version": "1.0.0",
      "build_version": "10291524",
      "source": "Web",
      "branch": "",
      "git_commit": "",
      "ci_url": "",
      "size": 79712596,
      "icon_url": "https://tryzealot.ews.im/uploads/apps/a3/r21/icons/8ab13dc08321f9f3412a9fa98689d9c3.png",
      "install_url": "itms-services://?action=download-manifest&url=https://tryzealot.ews.im/api/apps/O1qHk/1/install",
      "changelog": [],
      "created_at": "2019-12-25T14:26:06.608+08:00"
    },
  ]
}
```

## アプリの最新バージョンの取得

アプリのメタデータ、変更履歴、アイコン URL、インストール（ダウンロード）URL など、最新リリースの情報を取得します。

```
GET /api/apps/latest
```

### パラメーター

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| channel_key | `String` | true | チャンネルキー |
| release_version | `String` | true | リリースバージョン |
| build_version | `String` | true | ビルドバージョン |

### レスポンスボディ

```json
{
  "app_name": "Zealot iOS",
  "bundle_id": "*",
  "git_url": null,
  "app": {
    "id": 3,
    "name": "Zealot"
  },
  "scheme": {
    "id": 5,
    "name": "AdHoc"
  },
  "releases": {
    "version": 1,
    "app_name": "Zealot iOS",
    "bundle_id": "im.ews.zealot",
    "release_version": "1.0.0",
    "build_version": "10291524",
    "source": "Web",
    "branch": "",
    "git_commit": "",
    "ci_url": "",
    "size": 79712596,
    "icon_url": "https://tryzealot.ews.im/uploads/apps/a3/r21/icons/8ab13dc08321f9f3412a9fa98689d9c3.png",
    "install_url": "itms-services://?action=download-manifest&url=https://tryzealot.ews.im/api/apps/O1qHk/1/install",
    "changelog": [],
    "created_at": "2019-12-25T14:26:06.608+08:00"
  }
}
```

## バージョンの存在確認

指定したクエリでリリースが存在するかどうかを確認します。クエリは次の 2 つの組み合わせを受け付けます。

- `bundle_id`、`release_version`、および `build_version`
- `bundle_id` および `git_commit`

```
GET /api/apps/version_exist
```

### パラメーター

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| channel_key | `String` | true | チャンネルキー |
| bundle_id | `String` | true | `bundle_id` または `package_name` |
| release_version | `String` | false | リリースバージョン |
| build_version | `String` | false | ビルドバージョン |
| git_commit | `String` | false | Git コミットハッシュ |

### レスポンスボディ

- リリースが存在する場合は `200` を返します。
- リリースが存在しない場合は `404` を返します。

成功時のレスポンス:

```json
{
  "version": 1,
  "app_name": "Zealot iOS",
  "bundle_id": "im.ews.zealot",
  "release_version": "4.1.1",
  "build_version": "10291524",
  "source": "Web",
  "branch": "",
  "git_commit": "",
  "ci_url": "",
  "size": 79712596,
  "icon_url": "https://tryzealot.ews.im/uploads/apps/a3/r21/icons/8ab13dc08321f9f3412a9fa98689d9c3.png",
  "install_url": "itms-services://?action=download-manifest&url=https://tryzealot.ews.im/api/apps/O1qHk/1/install",
  "changelog": [],
  "created_at": "2019-12-25T14:26:06.608+08:00"
}
```

見つからない場合のレスポンス:

```json
{
    "error": "Not found release"
}
```

## アプリの作成

指定した名前でアプリを作成します。

```
POST /api/apps
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要です。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| name | `String` | true | アプリ名 |

### レスポンスボディ

- `name` が未指定または空の場合は `422` を返します。
- 成功時は `201` とレスポンスボディを返します。

```json
[
  {
    "id": 1,
    "name": "Zealot",
    "schemes": []
  }
]
```

## アプリの更新

指定した ID のアプリのメタデータを更新します。

```
PUT /api/apps/:id
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要です。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | `Integer` | true | ID |
| name | `String` | true | アプリ名 |

### レスポンスボディ

- アプリが存在しない場合は `404` を返します。
- 成功時は `200` とレスポンスボディを返します。

```json
[
  {
    "id": 1,
    "name": "New Zealot",
    "schemes": []
  }
]
```

## アプリの削除

指定した ID のアプリを削除します。関連するすべてのスキーム、チャンネル、およびリリースも同時に削除されます。

```
DELETE /api/apps/:id
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要です。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | `Integer` | true | ID |

### レスポンスボディ

- アプリが存在しない場合は `404` を返します。
- 成功時は `200` を返します。
