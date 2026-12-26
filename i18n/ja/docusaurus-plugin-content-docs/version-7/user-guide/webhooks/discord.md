# Discord

## 対象となるケース

Discord チャンネルへビルド通知を送りたい場合で、チャンネルの Incoming Webhook URL をすでに取得しているときに使用します。Zealot はその URL へ JSON の POST リクエストを送信し、`Body` テンプレートがメッセージの見た目を決めます。Discord のネイティブ Webhook 形式では、旧ガイドで推奨されていた Slack 互換の `text`/`blocks` 構造ではなく、`content` と `embeds` を使用します。

ネイティブメッセージの各フィールド仕様については [Discord Webhooks Guide](https://birdie0.github.io/discord-webhooks-guide)、Webhook 自体の作成方法については [Discord の Webhook ドキュメント](https://support.discord.com/hc/en-us/articles/228383668-Intro-to-Webhooks)を参照してください。

## 前提条件

- Discord で Webhook を作成し、ネイティブ URL（`https://discord.com/api/webhooks/...`）を控えていること。
- アプリがアーカイブされておらず、対象アプリで実効 `developer` ロール以上またはシステム管理者であること。一般的な設定手順は [Webhook メインページ](/docs/user-guide/webhooks)を参照してください。

## 手順

1. アプリまたはチャンネルのページから Webhook を作成し（作成・編集はモーダルフォームで開きます）、Discord の URL を `URL` に貼り付けます。
2. 下記のテンプレートのいずれかを `Body` にコピーします。`Body` を空のままにするとデフォルトのフラットな JSON ペイロードが送信されますが、`content` も `embeds` も含まないため Discord メッセージとして表示されません。
3. チャンネルとイベントを選択して保存します（チャンネルは 1 つ以上必須）。
4. インラインドロップダウンから `upload_events` のテストを送信し、メッセージを確認します。

## メッセージ形式

Discord は Webhook ボディのトップレベルフィールドとして、`content`（最大 2000 文字のプレーンテキスト）、`embeds`（embed オブジェクトの配列）、`poll`、`tts`、`allowed_mentions`、さらに送信者名を上書きする `username` と `avatar_url` を受け付けます。リクエストには `content`、`embeds`、`poll`、または添付ファイルのいずれか 1 つ以上が必須です。各 embed には `title`、`url`、`description`、`color`（10 進数）、`fields`、`author`、`thumbnail`、`image`、`footer`、`timestamp` を指定できます。完全な構造は [Discord Webhooks Guide](https://birdie0.github.io/discord-webhooks-guide) を参照してください。

テンプレートでは `@key` または `{{key}}` プレースホルダーを使用します。値は挿入前に JSON エスケープされるため、展開後の `Body` も有効な JSON オブジェクトである必要があります。利用可能なキーは[カスタムペイロード](/docs/user-guide/webhooks#custom-payload)を参照してください。

### テキストメッセージ

```json
{
  "username": "@app_name",
  "content": "@title\nPlatform: @device_type\nUploaded at: @uploaded_at\n@install_url"
}
```

### リッチ Embed

```json
{
  "username": "@app_name",
  "avatar_url": "@icon_url",
  "content": "@title",
  "embeds": [
    {
      "title": "@title",
      "url": "@release_url",
      "description": "@changelog",
      "color": 3447003,
      "fields": [
        { "name": "Platform", "value": "@device_type", "inline": true },
        { "name": "Version", "value": "@release_version (@build_version)", "inline": true },
        { "name": "Source", "value": "@source", "inline": true }
      ],
      "thumbnail": { "url": "@icon_url" },
      "image": { "url": "@qrcode_url" },
      "footer": { "text": "Uploaded at @uploaded_at" }
    }
  ]
}
```

:::note
プレースホルダーは JSON 文字列として挿入されるため、`color` にはプレースホルダーではなく 10 進数の数値を直接指定します。任意の 10 進カラーコードを選んでください（ガイド内に 16 進→10 進コンバーターへのリンクがあります）。
:::

### レガシー Slack 互換形式（非推奨）

旧版の Zealot ガイドでは、Slack 互換の Discord Webhook URL と Slack の `text`/`blocks` ボディを組み合わせていました。Discord では上記のネイティブ形式に置き換えられているため、新規 Webhook では使用しないでください。既存フックからの移行参考としてのみ記載しています。

```json
{
  "text": "@title\nPlatform: @device_type\nUploaded at: @uploaded_at"
}
```

## 期待される結果

Discord チャンネルに、リリースタイトル、フィールド、インストール QR コードを含むネイティブメッセージが届き、Webhook の送信者名とアバターがアプリ名とアイコンで上書きされます。
