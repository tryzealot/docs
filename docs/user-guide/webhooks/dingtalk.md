# DingTalk (Dingding)

## When this applies

A DingTalk group has a custom bot and should receive Zealot build notifications. Bot setup is described in [DingTalk custom bot access](https://developers.dingtalk.com/document/robots/custom-robot-access#section-e4x-4y8-9k0).

## Prerequisites

- A custom bot has been added to the group and its webhook URL saved.
- Because of DingTalk's receiving restrictions, a keyword or IP allowlist is recommended as well.
- The app is not archived, and you have an effective `developer` role or higher on it or are a system admin. See the [main webhook page](/docs/next/user-guide/webhooks) for general setup.

## Steps

1. Create a webhook from the app or channel page (create and edit use modal forms) and paste the bot URL into `URL`.
2. Copy the `text` or `markdown` template below into `Body`. Leaving `Body` empty sends the default JSON payload, which DingTalk will not render as a bot message.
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
    "title": "@title",
    "text": "## @title\nPlatform: @device_type\nUploaded at: @uploaded_at\nInstall QR code: @qrcode_url"
  }
}
```

:::note
The `title` field appears only in the conversation list; inside the conversation, `text` is shown. Templates in 7.0 do not evaluate Ruby interpolation; write only `@key` or `{{key}}`.
:::

## Expected result

The group receives a text or Markdown message with the title, platform, install URL and QR code URL.
