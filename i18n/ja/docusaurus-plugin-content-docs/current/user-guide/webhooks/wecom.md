# WeCom（企業微信 / WeChat Work）

## 対象となるケース

WeCom（企業微信 / WeChat Work）グループにボットがあり、Zealot のビルド通知を受信させたい場合に使用します。ボットのセットアップ方法は [WeCom グループロボット](https://work.weixin.qq.com/api/doc/90000/90136/91770)を参照してください。

## 前提条件

- グループボットを追加し、その Webhook URL を控えていること。
- アプリがアーカイブされておらず、対象アプリで実効 `developer` ロール以上またはシステム管理者であること。一般的な設定手順は [Webhook メインページ](/docs/user-guide/webhooks)を参照してください。

## 手順

1. アプリまたはチャンネルのページから Webhook を作成し（作成・編集はモーダルフォームで開きます）、ボットの URL を `URL` に貼り付けます。
2. 下記の `text` または `markdown` テンプレートを `Body` にコピーします。`Body` を空のままにするとデフォルト JSON ペイロードが送信され、WeCom ではボットメッセージとして表示されません。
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
    "content": "## @title\nPlatform: @device_type\nUploaded at: @uploaded_at\nInstall QR code: @qrcode_url"
  }
}
```

:::note
7.0 のテンプレートでは Ruby の式展開は評価されないため、`@key` または `{{key}}` のみを記述してください。値は JSON 文字列としてエスケープされます。
:::

## 期待される結果

グループにタイトル、プラットフォーム、インストール URL、QR コード URL を含むテキストまたは Markdown メッセージが届きます。
