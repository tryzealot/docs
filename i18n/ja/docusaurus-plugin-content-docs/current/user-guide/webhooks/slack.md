# Slack

## 対象となるケース

Slack チャンネルへビルド通知を送りたい場合で、チャンネルの Incoming Webhook URL をすでに取得しているときに使用します。Zealot は JSON の POST リクエストのみを送信するため、ボディは [Slack Incoming Webhooks](https://api.slack.com/messaging/webhooks) がサポートする形式に合わせてください。

## 前提条件

- Slack で Incoming Webhook を作成し、その URL を控えていること。
- アプリがアーカイブされておらず、対象アプリで実効 `developer` ロール以上またはシステム管理者であること。一般的な設定手順は [Webhook メインページ](/docs/user-guide/webhooks)を参照してください。

## 手順

1. アプリまたはチャンネルのページから Webhook を作成し（作成・編集はモーダルフォームで開きます）、Slack の URL を `URL` に貼り付けます。
2. 下記のテンプレートのいずれかを `Body` にコピーするか、デフォルト JSON ペイロードを送る場合は `Body` を空のままにします。
3. チャンネルとイベントを選択して保存します（チャンネルは 1 つ以上必須）。
4. インラインドロップダウンから `upload_events` のテストを送信し、Slack にメッセージが届くことを確認します。

## ペイロードテンプレート

テンプレートでは `@key` プレースホルダーを使用します（`{{key}}` も同様に利用できます）。

### Text

```json
{
  "text": "@title\nPlatform: @device_type\nUploaded at: @uploaded_at"
}
```

### Blocks

```json
{
  "blocks": [
    {
      "type": "section",
      "text": {
        "type": "mrkdwn",
        "text": "@title\nPlatform: @device_type\nUploaded at: @uploaded_at"
      },
      "accessory": {
        "type": "image",
        "image_url": "@qrcode_url",
        "alt_text": "install qrcode"
      }
    },
    {
      "type": "section",
      "fields": [
        {
          "type": "mrkdwn",
          "text": "*Version:*\n@release_version (@build_version)"
        },
        {
          "type": "mrkdwn",
          "text": "*Source:*\n@source"
        }
      ]
    }
  ]
}
```

:::note
`@key` と `{{key}}` の値は JSON 文字列としてエスケープされるため、テンプレート自体は有効な JSON オブジェクトである必要があります。旧来の `#{@title}` 構文は Ruby の式展開であり、7.0 では評価されません。
:::

## 期待される結果

Slack チャンネルに、タイトル、プラットフォーム、バージョン、インストール QR コードを含むメッセージが届きます。
