# Lark (Feishu)

## When this applies

A Lark (Feishu) group has a custom bot and should receive Zealot build notifications. Bot setup is described in [Lark custom bot webhooks](https://open.feishu.cn/document/ukTMukTMukTM/ucTM5YjL3ETO24yNxkjN).

## Prerequisites

- A custom bot has been added to the group and its webhook URL saved.
- Because of Lark's receiving restrictions, a keyword or IP allowlist is recommended as well.
- The app is not archived, and you have an effective `developer` role or higher on it or are a system admin. See the [main webhook page](/docs/next/user-guide/webhooks) for general setup.

## Steps

1. Create a webhook from the app or channel page (create and edit use modal forms) and paste the bot URL into `URL`.
2. Copy the `text` or `interactive` template below into `Body`. Leaving `Body` empty sends the default JSON payload, which Lark will not render as a bot message.
3. Select the channels and events, then save. At least one channel is required.
4. Send an `upload_events` test from the inline dropdown and confirm the message arrives in the group.

## Payload templates

Templates use `@key` or `{{key}}` placeholders.

### Text

```json
{
  "msg_type": "text",
  "text": {
    "content": "@title\n\nInstall URL: @install_url\nUploaded at: @uploaded_at"
  }
}
```

### Interactive card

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
Cards support only part of Markdown, and external images are not displayed. Templates in 7.0 do not evaluate Ruby interpolation; write only `@key` or `{{key}}`.
:::

## Expected result

The group receives a text message or a card with a release-details button, showing the platform, version, uploader and changelog.
