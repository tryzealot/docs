# Discord

## 适用场景

Discord 频道需要接收版本通知，且已经有该频道的 Incoming Webhook URL。Zealot 向这个 URL 发送 JSON POST，`Body` 模板决定消息长什么样。Discord 原生网络钩子格式用 `content` 和 `embeds`，不是老文档推荐的 Slack 兼容 `text`/`blocks` 结构。

字段逐项说明见[非官方文档 Discord Webhooks Guide](https://birdie0.github.io/discord-webhooks-guide)，创建网络钩子本身见 [Discord 官方文档](https://support.discord.com/hc/en-us/articles/228383668-Intro-to-Webhooks)。

## 前提

- 已在 Discord 创建网络钩子，并拿到原生 URL（`https://discord.com/api/webhooks/...`）。
- 目标应用未归档，且你有该应用的 `developer` 或更高权限，或者是系统管理员。通用配置见[网络钩子主文档](/docs/next/user-guide/webhooks)。

## 步骤

1. 在应用或渠道页面新建网络钩子（新建和编辑都是弹窗表单），把 Discord 的 URL 填入 `URL`。
2. 从下方复制一个模板到 `Body`。`Body` 留空会发送默认的扁平 JSON，里面没有 `content` 或 `embeds`，Discord 不会把它渲染成消息。
3. 勾选目标渠道与事件后保存；至少选择一个渠道。
4. 用测试下拉菜单发送 `upload_events` 验证消息。

## 消息格式

Discord 网络钩子的请求体支持这些顶层字段：`content`（纯文本，最多 2000 字符）、`embeds`（嵌入对象数组）、`poll`、`tts`、`allowed_mentions`，另有 `username` 和 `avatar_url` 用于覆盖发送者名称与头像。一个请求至少要包含 `content`、`embeds`、`poll` 或附件之一。每个 embed 可以带 `title`、`url`、`description`、`color`（十进制数字）、`fields`、`author`、`thumbnail`、`image`、`footer` 和 `timestamp`。完整结构见[非官方文档 Discord Webhooks Guide](https://birdie0.github.io/discord-webhooks-guide)。

模板使用 `@key` 或 `{{key}}` 占位符。值会以 JSON 转义后插入，因此渲染后的 `Body` 必须仍是合法 JSON 对象。可用字段见[网络钩子主文档的自定义消息体](/docs/next/user-guide/webhooks#custom-payload)一节。

### 文本消息

```json
{
  "username": "@app_name",
  "content": "@title\n平台: @device_type\n上传时间: @uploaded_at\n@install_url"
}
```

### 富文本嵌入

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
        { "name": "平台", "value": "@device_type", "inline": true },
        { "name": "版本", "value": "@release_version (@build_version)", "inline": true },
        { "name": "来源", "value": "@source", "inline": true }
      ],
      "thumbnail": { "url": "@icon_url" },
      "image": { "url": "@qrcode_url" },
      "footer": { "text": "上传时间: @uploaded_at" }
    }
  ]
}
```

:::note
`color` 必须是十进制数字，不能写占位符，因为占位符会作为 JSON 字符串插入。颜色取值可自行选择，指南里附了十六进制转十进制的工具。
:::

### 旧版 Slack 兼容格式（已废弃）

老文档用 Slack 的 `text`/`blocks` 消息体配合 Slack 兼容的 Discord URL。Discord 已用上面的原生格式取代它，新网络钩子不要再用。这里只保留示例，方便迁移已有的钩子。

```json
{
  "text": "@title\n平台: @device_type\n上传时间: @uploaded_at"
}
```

## 结果

Discord 频道收到一条原生消息，包含版本标题、字段和安装二维码，发送者名称与头像被应用名称与图标覆盖。
