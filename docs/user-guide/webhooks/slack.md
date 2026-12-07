# Slack

## When this applies

A Slack channel needs build notifications and you already have the channel's Incoming Webhook URL. Zealot only sends a JSON POST; the body should follow the format supported by [Slack Incoming Webhooks](https://api.slack.com/messaging/webhooks).

## Prerequisites

- An Incoming Webhook has been created in Slack and its URL saved.
- The app is not archived, and you have an effective `developer` role or higher on it or are a system admin. See the [main webhook page](/docs/next/user-guide/webhooks) for general setup.

## Steps

1. Create a webhook from the app or channel page (create and edit use modal forms) and paste the Slack URL into `URL`.
2. Copy one of the templates below into `Body`, or leave `Body` empty to send the default JSON payload.
3. Select the channels and events, then save. At least one channel is required.
4. Send an `upload_events` test from the inline dropdown and confirm the message arrives in Slack.

## Payload templates

Templates use `@key` placeholders; `{{key}}` works too.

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
Values for `@key` and `{{key}}` are escaped as JSON strings, so the template itself must be a valid JSON object. The old `#{@title}` syntax was Ruby interpolation and is not evaluated in 7.0.
:::

## Expected result

The Slack channel receives a message with the title, platform, version and install QR code.
