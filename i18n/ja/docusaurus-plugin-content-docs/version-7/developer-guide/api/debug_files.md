---
sidebar_label: "デバッグファイル"
---

# デバッグファイル API

## デバッグファイルのアップロード

単一の iOS または Android のデバッグファイルをアップロードします。

対応しているデバッグファイル形式は以下の通りです。

- iOS: ZIP 圧縮された dSYM ファイル
- Android: `mapping.txt`、`R.txt`、または `AndroidManifest.xml` ファイルを含む ZIP 圧縮ファイル

```
POST /api/debug_files/upload
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要です。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| channel_key | `String` | true | チャンネルキー |
| file | `File` | true | ZIP 形式でアーカイブされたファイル |
| release_version | `String` | true | リリースバージョン（iOS アプリの場合は無視されます） |
| build_version | `String` | true | ビルドバージョン（iOS アプリの場合は無視されます） |

### レスポンスボディ

```json
{
  "id": 1,
  "app_name": "Demo App",
  "device_type": "ios",
  "release_version": "1.14.0",
  "build_version": "980",
  "file_url": "https://tryzealot.ews.im/download/debug_files/1",
  "metadata": [
    {
      "id": 1,
      "debug_file_id": 1,
      "uuid": "34656552-21ae-3722-a7fb-3582bc9b1d98",
      "type": "arm64",
      "object": "AppName",
      "data": {},
      "size": 4137941,
      "created_at": "2022-11-25T15:53:15.157+08:00",
      "updated_at": "2022-11-25T15:53:15.157+08:00"
    }
  ]
}
```

## デバッグファイルのダウンロード

単一の iOS または Android のデバッグファイルをダウンロードします。

```
GET /api/debug_files/download
```

### パラメーター

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| channel_key | `String` | true | チャンネルキー |
| release_version | `String` | true | リリースバージョン（iOS アプリの場合は無視されます） |
| build_version | `String` | false | ビルドバージョン（iOS アプリの場合は無視されます） |
| order | `String` | false | 並び順<br />`version` = 最新バージョン、`upload_date` = 最終アップロード日時<br />**`release_version` が `latest` の場合に有効です** |

### レスポンスボディ

- バージョンが存在する場合は `200` ステータスコードを返し、`302` ステータスコードでダウンロード先アドレスへリダイレクトします。
- バージョンが存在しない場合は `404` ステータスコードを返します。

## デバッグファイル一覧の取得

デバッグファイルの一覧を取得します。

このエンドポイントでは、ページネーションパラメーター `page` と `per_page` を指定して一覧を絞り込むことができます。

```
GET /api/debug_files
```

### パラメーター

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| channel_key | `String` | true | チャンネルキー |
| page | `Integer` | false | ページ番号（デフォルト: `1`） |
| per_page | `Integer` | false | 1 ページあたりの表示件数（デフォルト: `25`、最大: `100`） |

### レスポンスボディ

```json
[
  {
    "id": 1,
    "app_name": "Demo App",
    "device_type": "ios",
    "release_version": "1.14.0",
    "build_version": "980",
    "file_url": "https://tryzealot.ews.im/download/debug_files/1",
    "metadata": [
      {
        "id": 1,
        "debug_file_id": 1,
        "uuid": "34656552-21ae-3722-a7fb-3582bc9b1d98",
        "type": "arm64",
        "object": "AppName",
        "data": {},
        "size": 4137941,
        "created_at": "2022-11-25T15:53:15.157+08:00",
        "updated_at": "2022-11-25T15:53:15.157+08:00"
      }
    ]
  }
]
```

## デバッグファイルの取得

名前、ファイルサイズ、UUID（iOS のみ）、プラットフォーム（iOS のみ）、ファイル一覧（Android のみ）など、デバッグファイルに関する情報を取得します。

```
GET /api/debug_files/:id
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要です。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| channel_key | `String` | true | チャンネルキー |
| id | `Integer` | true | ID |

### レスポンスボディ

```json
{
  "id": 1,
  "app_name": "Demo App",
  "device_type": "ios",
  "release_version": "1.14.0",
  "build_version": "980",
  "file_url": "https://tryzealot.ews.im/download/debug_files/1",
  "metadata": [
    {
      "id": 1,
      "debug_file_id": 1,
      "uuid": "34656552-21ae-3722-a7fb-3582bc9b1d98",
      "type": "arm64",
      "object": "AppName",
      "data": {},
      "size": 4137941,
      "created_at": "2022-11-25T15:53:15.157+08:00",
      "updated_at": "2022-11-25T15:53:15.157+08:00"
    }
  ]
}
```

## 既存デバッグファイルの更新

既存のデバッグファイルを更新します。

```
PUT /api/debug_files/:id
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要です。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| channel_key | `String` | true | チャンネルキー |
| id | `Integer` | true | ID |
| file | `File` | true | ZIP 圧縮されたデバッグファイル |
| release_version | `String` | true | リリースバージョン（iOS アプリの場合は無視されます） |
| build_version | `String` | true | ビルドバージョン（iOS アプリの場合は無視されます） |

### レスポンスボディ

```json
{
  "id": 1,
  "app_name": "Demo App",
  "device_type": "ios",
  "release_version": "1.14.0",
  "build_version": "980",
  "file_url": "https://tryzealot.ews.im/download/debug_files/1",
  "metadata": [
    {
      "id": 1,
      "debug_file_id": 1,
      "uuid": "34656552-21ae-3722-a7fb-3582bc9b1d98",
      "type": "arm64",
      "object": "AppName",
      "data": {},
      "size": 4137941,
      "created_at": "2022-11-25T15:53:15.157+08:00",
      "updated_at": "2022-11-25T15:53:15.157+08:00"
    }
  ]
}
```

## デバッグファイルの削除

デバッグファイルを削除します。

```
DELETE /api/debug_files/:id
```

### パラメーター

:::info

[認証](/docs/developer-guide/api#authentication)が必要です。

:::

| 属性 | 型 | 必須 | 説明 |
|---|---|---|---|
| channel_key | `String` | true | チャンネルキー |
| id | `Integer` | true | ID |

### レスポンスボディ

```json
{
  "mesage": "OK"
}
```
