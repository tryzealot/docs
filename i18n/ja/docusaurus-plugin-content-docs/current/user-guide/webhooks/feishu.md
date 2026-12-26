# Lark（Feishu）

## 対象となるケース

Lark（Feishu）グループにカスタムボットがあり、Zealot のビルド通知を受信させたい場合に使用します。ボットのセットアップ方法は [Lark カスタムボット Webhook](https://open.feishu.cn/document/ukTMukTMukTM/ucTM5YjL3ETO24yNxkjN) を参照してください。

## 前提条件

- グループにカスタムボットを追加し、その Webhook URL を控えていること。
- Lark の受信制限のため、キーワード設定または IP 許可リストも併用することを推奨します。
- アプリがアーカイブされておらず、対象アプリで実効 `developer` ロール以上またはシステム管理者であること。一般的な設定手順は [Webhook メインページ](/docs/user-guide/webhooks)を参照してください。

## 手順

1. アプリまたはチャンネルのページから Webhook を作成し（作成・編集はモーダルフォームで開きます）、ボットの URL を `URL` に貼り付けます。
2. 下記の `text` または `interactive` テンプレートを `Body` にコピーします。`Body` を空のままにするとデフォルト JSON ペイロードが送信され、Lark ではボットメッセージとして表示されません。
3. チャンネルとイベントを選択して保存します（チャンネルは 1 つ以上必須）。
4. インラインドロップダウンから `upload_events` のテストを送信し、グループにメッセージが届くことを確認します。

## ペイロードテンプレート

テンプレートでは `@key` または `{{key}}` プレースホルダーを使用します。

### Text

```json
{
  "msg_type": "text",
  "text": {
    "content": "@title\n\nInstall URL: @install_url\nUploaded at: @uploaded_at"
  }
}
```

### インタラクティブカード

```json
{
  "msg_type": "interactive",
  "card": {
    "config": {
      "wide_screen_mode": true,
      "enable_forward": true
    },
    "elements": [
      {
        "tag": "div",
        "fields": [
          {
            "is_short": true,
            "text": {
              "tag": "lark_md",
              "content": "**Platform**\n@device_type"
            }
          },
          {
            "is_short": true,
            "text": {
              "tag": "lark_md",
              "content": "**Version**\n@release_version (@build_version)"
            }
          },
          {
            "is_short": true,
            "text": {
              "tag": "lark_md",
              "content": "**Uploader**\n@username"
            }
          },
          {
            "is_short": true,
            "text": {
              "tag": "lark_md",
              "content": "**Uploaded at**\n@uploaded_at"
            }
          }
        ]
      },
      {
        "tag": "div",
        "text": {
          "tag": "lark_md",
          "content": "**Changelog**\n@changelog"
        }
      },
      {
        "tag": "action",
        "actions": [
          {
            "tag": "button",
            "text": {
              "tag": "lark_md",
              "content": "Release details"
            },
            "url": "@release_url",
            "type": "primary"
          }
        ]
      }
    ],
    "header": {
      "title": {
        "tag": "plain_text",
        "content": "@title"
      }
    }
  }
}
```

:::note
カードは一部の Markdown 記法にのみ対応しており、外部画像は表示されません。7.0 のテンプレートでは Ruby の式展開は評価されないため、`@key` または `{{key}}` のみを記述してください。
:::

## 期待される結果

グループにテキストメッセージ、またはプラットフォーム・バージョン・アップローダー・変更履歴とリリース詳細ボタンを備えたカードが届きます。
