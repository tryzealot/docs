---
sidebar_label: "スキーム"
---

# スキーム API

## スキーム一覧の取得

指定したアプリ ID に紐づくスキームの一覧を取得します。

```
GET /api/apps/:id/schemes
```

### パラメーター

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | `Integer` | true | アプリ ID |

### レスポンスボディ

```json
[
  {
    "id": 2,
    "name": "Adhoc",
    "new_build_callout": true,
    "retained_builds": 0,
    "app": {
      "id": 2,
      "name": "Zealot"
    },
    "channels": [
      {
        "slug": "nv1lO",
        "name": "Android",
        "device_type": "android",
        "bundle_id": "*",
        "git_url": null,
        "has_password": false,
        "key": "5cf466ef268d7b5b9d408c26889d8abc"
      },
      {
        "slug": "eTjDL",
        "name": "iOS",
        "device_type": "ios",
        "bundle_id": "*",
        "git_url": null,
        "has_password": false,
        "key": "b2d167b423a382587a20a242c5122354"
      }
    ]
  },
  {
    "id": 3,
    "name": "Production",
    "new_build_callout": true,
    "retained_builds": 0,
    "app": {
      "id": 2,
      "name": "Zealot"
    },
    "channels": [
      {
        "slug": "5MZ8B",
        "name": "Android",
        "device_type": "android",
        "bundle_id": "*",
        "git_url": null,
        "has_password": false,
        "key": "b723fcf4d179bd3cd85325d66262e0c6"
      }
    ]
  }
]
```

## スキームの作成

指定したアプリ ID にスキームを作成します。

```
POST /api/apps/:id/schemes
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要です。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | `Integer` | true | アプリ ID |
| name | `String` | true | スキーム名 |
| new_build_callout | `Boolean` | false | 新しいビルドが利用可能になった際に通知を送信するかどうか |
| retained_builds | `Integer` | false | このスキームで保持するビルド数（`0` を設定すると無効化） |

### レスポンスボディ

- `name` が未指定または空の場合は `422` を返します。
- 成功時は `201` とレスポンスボディを返します。

```json
{
  "id": 2,
  "name": "Adhoc",
  "new_build_callout": true,
  "retained_builds": 0,
  "app": {
    "id": 2,
    "name": "Zealot"
  },
  "channels": []
}
```

## スキームの取得

指定したスキーム ID のスキーム情報を取得します。

```
GET /api/schemes/:id
```

### パラメーター

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | `Integer` | true | ID |

### レスポンスボディ

```json
{
  "id": 2,
  "name": "Adhoc",
  "new_build_callout": true,
  "retained_builds": 0,
  "app": {
    "id": 2,
    "name": "Zealot"
  },
  "channels": [
    {
      "slug": "nv1lO",
      "name": "Android",
      "device_type": "android",
      "bundle_id": "*",
      "git_url": null,
      "has_password": false,
      "key": "5cf466ef268d7b5b9d408c26889d8abc"
    },
    {
      "slug": "eTjDL",
      "name": "iOS",
      "device_type": "ios",
      "bundle_id": "*",
      "git_url": null,
      "has_password": false,
      "key": "b2d167b423a382587a20a242c5122354"
    }
  ]
}
```

## スキームの更新

指定した ID のスキームのメタデータを更新します。

```
PUT /api/schemes/:id
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要です。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | `Integer` | true | ID |
| name | `String` | true | スキーム名 |
| new_build_callout | `Boolean` | false | 新しいビルドが利用可能になった際に通知を送信するかどうか |
| retained_builds | `Integer` | false | このスキームで保持するビルド数 |

### レスポンスボディ

- スキームが存在しない場合は `404` を返します。

成功時のレスポンス:

```json
{
  "id": 2,
  "name": "Adhoc",
  "new_build_callout": false,
  "retained_builds": 10,
  "app": {
    "id": 2,
    "name": "Zealot"
  },
  "channels": []
}
```

## スキームの削除

指定した ID のスキームを削除します。関連するすべてのチャンネルおよびリリースも同時に削除されます。

```
DELETE /api/schemes/:id
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要です。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | `Integer` | true | ID |

### レスポンスボディ

- スキームが存在しない場合は `404` を返します。
- 成功時は `200` を返します。
