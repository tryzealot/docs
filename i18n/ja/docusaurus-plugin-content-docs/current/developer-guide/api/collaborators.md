---
sidebar_label: "コラボレーター"
---

# コラボレーター API

## コラボレーターの取得

アプリのコラボレーターの詳細情報を取得します。

```
GET /api/apps/:app_id/collaborators/:user_id
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要であり、ユーザーはグローバル開発者またはアプリ開発者の[権限](/docs/user-guide/administrator/permissions)を持っている必要があります。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| app_id | `Integer` | true | アプリ ID |
| user_id | `Integer` | true | ユーザー ID |

### レスポンスボディ

```json
{
  "id": 6,
  "username": "foo",
  "email": "foo@zealot.com",
  "role": "user"
}
```

## コラボレーターの追加

既存のユーザーをアプリのコラボレーター一覧に追加します。

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要であり、ユーザーはグローバル開発者またはアプリ開発者の[権限](/docs/user-guide/administrator/permissions)を持っている必要があります。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| app_id | `Integer` | true | アプリ ID |
| user_id | `Integer` | true | ユーザー ID |

### レスポンスボディ

- チャンネルが存在しない場合は `404` を返します。
- 成功時は `201` とレスポンスボディを返します。

```json
{
  "id": 6,
  "username": "foo",
  "email": "foo@zealot.com",
  "role": "user"
}
```

## コラボレーターのロール編集

コラボレーターのロールを編集します。

```
PUT /api/apps/:app_id/collaborators/:user_id
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要であり、ユーザーはグローバル開発者またはアプリ開発者の[権限](/docs/user-guide/administrator/permissions)を持っている必要があります。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| app_id | `Integer` | true | アプリ ID |
| user_id | `Integer` | true | ユーザー ID |
| role | `String` | true | ユーザーロール（デフォルトは "user"、選択肢は user / developer / admin） |

### レスポンスボディ

```json
{
  "id": 6,
  "username": "foo",
  "email": "foo@zealot.com",
  "role": "developer"
}
```

## コラボレーターの削除

アプリからコラボレーターを削除します。

```
DELETE /api/apps/:app_id/collaborators/:user_id
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要であり、ユーザーはグローバル開発者またはアプリ開発者の[権限](/docs/user-guide/administrator/permissions)を持っている必要があります。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| app_id | `Integer` | true | アプリ ID |
| user_id | `Integer` | true | ユーザー ID |

### レスポンスボディ

- アプリが存在しない場合は `404` を返します。
- 成功時は `200` を返します。
