# DingTalk（釘釘）

## 対象となるケース

DingTalk グループにカスタムボットがあり、Zealot のビルド通知を受信させたい場合に使用します。ボットのセットアップ方法は [DingTalk カスタムボット連携](https://developers.dingtalk.com/document/robots/custom-robot-access#section-e4x-4y8-9k0)を参照してください。

## 前提条件

- グループにカスタムボットを追加し、その Webhook URL を控えていること。
- DingTalk の受信制限のため、キーワード設定または IP 許可リストも併用することを推奨します。
- アプリがアーカイブされておらず、対象アプリで実効 `developer` ロール以上またはシステム管理者であること。一般的な設定手順は [Webhook メインページ](/docs/user-guide/webhooks)を参照してください。

## 手順

1. アプリまたはチャンネルのページから Webhook を作成し（作成・編集はモーダルフォームで開きます）、ボットの URL を `URL` に貼り付けます。
2. 下記の `text` または `markdown` テンプレートを `Body` にコピーします。`Body` を空のままにするとデフォルト JSON ペイロードが送信され、DingTalk ではボットメッセージとして表示されません。
3. チャンネルとイベントを選択して保存します（チャンネルは 1 つ以上必須）。
4. インラインドロップダウンから `upload_events` のテストを送信し、グループにメッセージが届くことを確認します。

## ペイロードテンプレート

テンプレートでは `@key` または `{{key}}` プレースホルダーを使用します。

### Text

```json
{
  "msgtype": "text",
  "text": {
    "content": "@title\n\nInstall URL: @install_url\nUploaded at: @uploaded_at"
  }
}
```

### Markdown

```json
{
  "msgtype": "markdown",
  "markdown": {
    "title": "@title",
    "text": "## @title\nPlatform: @device_type\nUploaded at: @uploaded_at\nInstall QR code: @qrcode_url"
  }
}
```

:::note
`title` フィールドは会話リスト上のみに表示され、チャット画面内では `text` が表示されます。7.0 のテンプレートでは Ruby の式展開は評価されないため、`@key` または `{{key}}` のみを記述してください。
:::

## 期待される結果

グループにタイトル、プラットフォーム、インストール URL、QR コード URL を含むテキストまたは Markdown メッセージが届きます。
