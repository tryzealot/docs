# WeCom (WeChat Work)

## When this applies

A WeCom (WeChat Work) group has a bot and should receive Zealot build notifications. Bot setup is described in [WeCom group robots](https://work.weixin.qq.com/api/doc/90000/90136/91770).

## Prerequisites

- A group bot has been added and its webhook URL saved.
- The app is not archived, and you have an effective `developer` role or higher on it or are a system admin. See the [main webhook page](/docs/next/user-guide/webhooks) for general setup.

## Steps

1. Create a webhook from the app or channel page (create and edit use modal forms) and paste the bot URL into `URL`.
2. Copy the `text` or `markdown` template below into `Body`. Leaving `Body` empty sends the default JSON payload, which WeCom will not render as a bot message.
3. Select the channels and events, then save. At least one channel is required.
4. Send an `upload_events` test from the inline dropdown and confirm the message arrives in the group.

## Payload templates

Templates use `@key` or `{{key}}` placeholders.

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
Templates in 7.0 do not evaluate Ruby interpolation; write only `@key` or `{{key}}`. Values are escaped as JSON strings.
:::

## Expected result

The group receives a text or Markdown message with the title, platform, install URL and QR code URL.
