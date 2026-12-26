---
sidebar_label: "チャンネル"
---

# チャンネル API

## チャンネル一覧の取得

指定したスキーム ID に紐づくチャンネルの一覧を取得します。

```
GET /api/schemes/:id/channels
```

### パラメーター

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | `Integer` | true | スキーム ID |

### レスポンスボディ

```json
[
  {
    "slug": "PLHUv",
    "name": "Android",
    "device_type": "android",
    "bundle_id": "*",
    "git_url": null,
    "has_password": false,
    "key": "0f1d47d61f165643e5391e1b5df0ef92"
  },
  {
    "slug": "nnP1s",
    "name": "iOS",
    "device_type": "ios",
    "bundle_id": "*",
    "git_url": null,
    "has_password": true,
    "key": "82acfdb50f8490f70f5e01a5a30ea6e0"
  }
]
```

## チャンネルの作成

指定したスキーム ID にチャンネルを作成します。

```
POST /api/schemes/:id/channels
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要です。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | `Integer` | true | スキーム ID |
| name | `String` | true | チャンネル名 |
| device_type | `String` | true | 指定可能な値: `ios`、`android`、`macos`、`linux`、`windows` |
| slug | `String` | false | チャンネルのスラッグ（未指定の場合はランダム生成） |
| bundle_id | `String` | false | iOS の場合は `bundle_id`、Android の場合は `package name`、`*` はワイルドカード |
| git_url | `String` | false | Git リポジトリの URL |
| password | `String` | false | アクセス用パスワード |

### レスポンスボディ

- `name` が未指定または空の場合は `422` を返します。
- 成功時は `201` とレスポンスボディを返します。

```json
{
  "slug": "PLHUv",
  "name": "Android",
  "device_type": "android",
  "bundle_id": "*",
  "git_url": null,
  "has_password": false,
  "key": "0f1d47d61f165643e5391e1b5df0ef92"
}
```

## チャンネルの取得

指定したチャンネル ID のチャンネル情報を取得します。

```
GET /api/channels/:id
```

### パラメーター

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | `Integer` | true | ID |

### レスポンスボディ

```json
{
  "slug": "PLHUv",
  "name": "Android",
  "device_type": "android",
  "bundle_id": "*",
  "git_url": null,
  "has_password": false,
  "key": "0f1d47d61f165643e5391e1b5df0ef92"
}
```

## チャンネルの更新

指定した ID のチャンネルのメタデータを更新します。

```
PUT /api/channels/:id
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要です。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | `Integer` | true | ID |
| name | `String` | true | チャンネル名 |
| device_type | `String` | true | 指定可能な値: `ios`、`android`、`macos`、`linux`、`windows` |
| slug | `String` | false | チャンネルのスラッグ（未指定の場合はランダム生成） |
| bundle_id | `String` | false | iOS の場合は `bundle_id`、Android の場合は `package name`、`*` はワイルドカード |
| git_url | `String` | false | Git リポジトリの URL |
| password | `String` | false | アクセス用パスワード |

### レスポンスボディ

- チャンネルが存在しない場合は `404` を返します。
- 成功時は `200` とレスポンスボディを返します。

```json
{
  "slug": "zealot",
  "name": "Android",
  "device_type": "android",
  "bundle_id": "com.ews.im",
  "git_url": "https://github.com/tryzealot/zealot",
  "has_password": true,
  "key": "0f1d47d61f165643e5391e1b5df0ef92"
}
```

## チャンネルの削除

指定した ID のチャンネルを削除します。関連するすべてのリリースも同時に削除されます。

```
DELETE /api/channels/:id
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要です。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | `Integer` | true | ID |

### レスポンスボディ

- チャンネルが存在しない場合は `404` を返します。
- 成功時は `200` を返します。
