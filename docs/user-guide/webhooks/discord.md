# Discord

## When this applies

A Discord channel needs build notifications and you already have the channel's Incoming Webhook URL. Zealot sends a JSON POST to that URL; the `Body` template decides how the message looks. Discord's native webhook format uses `content` and `embeds`, not the Slack-compatible `text`/`blocks` structure that older guides recommended.

Use the [Discord Webhooks Guide](https://birdie0.github.io/discord-webhooks-guide) as the field-by-field reference for native messages, and [Discord's webhook documentation](https://support.discord.com/hc/en-us/articles/228383668-Intro-to-Webhooks) for creating the webhook itself.

## Prerequisites

- A webhook has been created in Discord and its native URL (`https://discord.com/api/webhooks/...`) saved.
- The app is not archived, and you have an effective `developer` role or higher on it or are a system admin. See the [main webhook page](/docs/next/user-guide/webhooks) for general setup.

## Steps

1. Create a webhook from the app or channel page (create and edit use modal forms) and paste the Discord URL into `URL`.
2. Copy one of the templates below into `Body`. Leaving `Body` empty sends the default flat JSON payload, which has no `content` or `embeds` and will not render as a Discord message.
3. Select the channels and events, then save. At least one channel is required.
4. Send an `upload_events` test from the inline dropdown to verify the message.

## Message formats

Discord accepts these top-level fields in a webhook body: `content` (plain text, up to 2000 characters), `embeds` (an array of embed objects), `poll`, `tts`, `allowed_mentions`, plus `username` and `avatar_url` to override the sender. A request must contain at least one of `content`, `embeds`, `poll` or an attachment. Each embed can carry `title`, `url`, `description`, `color` (a decimal number), `fields`, `author`, `thumbnail`, `image`, `footer` and `timestamp`. See the [Discord Webhooks Guide](https://birdie0.github.io/discord-webhooks-guide) for the complete structure.

Templates use `@key` or `{{key}}` placeholders. Values are JSON-escaped before insertion, so the rendered `Body` must still be a valid JSON object. Available keys are listed under [Custom payload](/docs/next/user-guide/webhooks#custom-payload).

### Text message

```json
{
  "username": "@app_name",
  "content": "@title\nPlatform: @device_type\nUploaded at: @uploaded_at\n@install_url"
}
```

### Rich embed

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
`color` is a decimal number, not a placeholder, because placeholders are inserted as JSON strings. Pick any decimal colour value; the guide links to a hex-to-decimal converter.
:::

### Legacy Slack-compatible format (deprecated)

Older Zealot guides used Slack's `text`/`blocks` body with a Slack-compatible Discord webhook URL. Discord has replaced this with the native format above, so do not use it for new webhooks. It is kept here only to help migrate existing hooks.

```json
{
  "text": "@title\nPlatform: @device_type\nUploaded at: @uploaded_at"
}
```

## Expected result

The Discord channel receives a native message with the release title, fields and install QR code, and the webhook name and avatar are overridden by the app's name and icon.
