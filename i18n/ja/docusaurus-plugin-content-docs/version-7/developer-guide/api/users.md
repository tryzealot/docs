---
sidebar_label: "ユーザー"
---

# ユーザー API

:::note
グローバルロールは `member` と `admin` です。`developer` はレガシーな値であり、API では書き込み時に拒否され、読み取り時には `member` に正規化されます。アプリ単位の `developer` 権限は[アプリのコラボレーター](/docs/user-guide/collaborators)を通じて管理されます。
:::

## ユーザー一覧

ユーザーの一覧を取得します。

```
GET /api/users
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要であり、ユーザーはグローバル管理者の[権限](/docs/user-guide/administrator/permissions)を持っている必要があります。

:::

#### レスポンスボディ

```json
[
  {
    "id": 6,
    "username": "foo",
    "email": "foo@zealot.com",
    "locale": "en",
    "appearance": "dark",
    "timezone": "Etc/UTC",
    "role": "member"
  },
  {
    "id": 7,
    "username": "bar",
    "email": "bar@zealot.com",
    "locale": "zh-CN",
    "appearance": "auto",
    "timezone": "Asia/Shanghai",
    "role": "admin"
  }
]
```

## 現在のユーザー詳細

認証済みユーザーの情報を取得します。

```
GET /api/users/me
```

#### レスポンスボディ

```json
{
  "id": 6,
  "username": "foo",
  "email": "foo@zealot.com",
  "locale": "en",
  "appearance": "dark",
  "timezone": "Etc/UTC",
  "role": "member"
}
```

## ユーザーの検索

メールアドレスでユーザーを検索します。

```
GET /api/users/search
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要であり、ユーザーはグローバル管理者の[権限](/docs/user-guide/administrator/permissions)を持っている必要があります。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| email | `String` | true | メールアドレス |

#### レスポンスボディ

```json
[
  {
    "id": 6,
    "username": "foo",
    "email": "foo@zealot.com",
    "locale": "en",
    "appearance": "dark",
    "timezone": "Etc/UTC",
    "role": "member"
  },
  {
    "id": 7,
    "username": "bar",
    "email": "bar@zealot.com",
    "locale": "zh-CN",
    "appearance": "auto",
    "timezone": "Asia/Shanghai",
    "role": "admin"
  }
]
```

## ユーザーの作成

必要なパラメーターを指定してユーザーを作成します。

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要であり、ユーザーはグローバル管理者の[権限](/docs/user-guide/administrator/permissions)を持っている必要があります。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| username | `String` | true | ユーザー名 |
| email | `String` | true | メールアドレス |
| local | `String` | false | ユーザーの言語を設定します（デフォルトはグローバル設定を使用、選択肢は `en` / `zh-CN`） |
| appearance | `String` | false | ユーザーの外観を設定します（デフォルトはグローバル設定を使用、選択肢は `light` / `dark` / `auto`） |
| timezone | `String` | false | ユーザーのタイムゾーンを設定します（デフォルトはグローバル設定を使用、利用可能な値は[リファレンス](https://api.rubyonrails.org/v7.1.3/classes/ActiveSupport/TimeZone.html#MAPPING)の `MAPPING` 定数を参照） |
| role | `String` | false | ユーザーロール（デフォルトは `"member"`、選択肢は `member` / `admin`） |

### レスポンスボディ

- 名前が未指定または空の場合は `422` を返します。
- 成功時は `201` とレスポンスボディを返します。

```json
{
  "id": 8,
  "username": "user",
  "email": "user@zealot.com",
  "locale": "en",
  "appearance": "auto",
  "timezone": "Etc/GMT+12",
  "role": "admin"
}
```

## ユーザー情報の編集

指定したユーザー ID のユーザー名、メールアドレス、またはロールを編集します。

```
PUT /api/users/:id
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要であり、ユーザーはグローバル管理者の[権限](/docs/user-guide/administrator/permissions)を持っている必要があります。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | `String` | true | ユーザー ID |
| username | `String` | true | ユーザー名 |
| email | `String` | true | メールアドレス |
| local | `String` | false | ユーザーの言語を設定します（デフォルトはグローバル設定を使用、選択肢は `en` / `zh-CN`） |
| appearance | `String` | false | ユーザーの外観を設定します（デフォルトはグローバル設定を使用、選択肢は `light` / `dark` / `auto`） |
| timezone | `String` | false | ユーザーのタイムゾーンを設定します（デフォルトはグローバル設定を使用、利用可能な値は[リファレンス](https://api.rubyonrails.org/v7.1.3/classes/ActiveSupport/TimeZone.html#MAPPING)の `MAPPING` 定数を参照） |
| role | `String` | false | ユーザーロール（デフォルトは `"member"`、選択肢は `member` / `admin`） |

### レスポンスボディ

```json
{
  "id": 6,
  "username": "foo",
  "email": "foo@zealot.com",
  "locale": "en",
  "appearance": "light",
  "timezone": "America/Los_Angeles",
  "role": "member"
}
```

## ユーザーの削除

Zealot システムからユーザーを削除します。

```
DELETE /api/users/:id
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要であり、ユーザーはグローバル管理者の[権限](/docs/user-guide/administrator/permissions)を持っている必要があります。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | `Integer` | true | ユーザー ID |

### レスポンスボディ

- ユーザーが存在しない場合は `404` を返します。
- 成功時は `200` を返します。

## ユーザーのロック

ユーザーを無効化し、ログインできないようにします。ユーザーが退職した場合などに便利です。

```
POST /api/users/:id/lock
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要であり、ユーザーはグローバル管理者の[権限](/docs/user-guide/administrator/permissions)を持っている必要があります。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | `Integer` | true | ユーザー ID |

### レスポンスボディ

- ユーザーが存在しない場合は `404` を返します。
- 成功時は `202` を返します。

## ユーザーのロック解除

ユーザーを有効化し、ログインできるようにします。

```
DELETE /api/users/:id/unlock
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要であり、ユーザーはグローバル管理者の[権限](/docs/user-guide/administrator/permissions)を持っている必要があります。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | `Integer` | true | ユーザー ID |

### レスポンスボディ

- ユーザーが存在しない場合は `404` を返します。
- 成功時は `202` を返します。
