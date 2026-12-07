# Slack

## 适用场景

Slack 频道需要收到 Zealot 的版本通知，并且已经拿到该频道的 Incoming Webhook URL。Zealot 只负责发送 JSON POST，消息体按 [Slack Incoming Webhook](https://api.slack.com/messaging/webhooks) 支持的格式填写。

## 前提

- 已在 Slack 创建 Incoming Webhook 并保存 URL。
- 目标应用未归档，且你有该应用的 `developer` 或更高权限，或者是系统管理员。通用配置见 [网络钩子主文档](/docs/next/user-guide/webhooks)。

## 步骤

1. 在应用或渠道页面新建网络钩子（新建和编辑都是弹窗表单），把 Slack 的 URL 填入 `URL`。
2. 从下方复制一个模板到 `Body`，或者留空使用默认 JSON 消息体。
3. 勾选目标渠道与事件后保存；至少选择一个渠道。
4. 用行内测试下拉菜单发送 `upload_events`，确认 Slack 频道收到消息。

## 消息体模板

模板使用 `@key` 占位符，也可以写成 `{{key}}`。

### 文本

```json
{
  "text": "@title\n平台: @device_type\n上传时间: @uploaded_at"
}
```

### block 富文本

```json
{
  "blocks": [
    {
      "type": "section",
      "text": {
        "type": "mrkdwn",
        "text": "@title\n平台: @device_type\n上传时间: @uploaded_at"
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
          "text": "*版本:*\n@release_version (@build_version)"
        },
        {
          "type": "mrkdwn",
          "text": "*来源:*\n@source"
        }
      ]
    }
  ]
}
```

:::note
`@key` 与 `{{key}}` 的值会按 JSON 字符串规则转义，模板本身必须是合法 JSON 对象。旧文档里的 `#{@title}` 属于 Ruby 插值，在 7.0 中不会被求值，请勿使用。
:::

## 结果

Slack 频道收到包含标题、平台、版本和安装二维码的通知。
