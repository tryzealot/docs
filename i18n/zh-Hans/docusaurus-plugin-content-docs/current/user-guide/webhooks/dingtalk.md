# 钉钉

## 适用场景

钉钉群已经添加自定义机器人，需要收到 Zealot 的版本通知。机器人配置见[钉钉自定义机器人](https://developers.dingtalk.com/document/robots/custom-robot-access#section-e4x-4y8-9k0)。

## 前提

- 已在钉钉群添加自定义机器人并拿到网络钩子URL。
- 由于钉钉的接收限制，建议同时配置关键词或 IP 地址白名单。
- 目标应用未归档，且你有该应用的 `developer` 或更高权限，或者是系统管理员。通用配置见 [网络钩子主文档](/docs/next/user-guide/webhooks)。

## 步骤

1. 在应用或渠道页面新建网络钩子（新建和编辑都是弹窗表单），把钉钉机器人的 URL 填入 `URL`。
2. 从下方复制 `text` 或 `markdown` 模板到 `Body`；留空会发送默认 JSON，钉钉不会按机器人消息渲染。
3. 勾选目标渠道与事件后保存；至少选择一个渠道。
4. 用测试下拉菜单发送 `upload_events`，确认群里收到消息。

## 消息体模板

模板使用 `@key` 或 `{{key}}` 占位符。

### 文本

```json
{
  "msgtype": "text",
  "text": {
    "content": "@title\n\n安装地址: @install_url\n上传时间: @uploaded_at"
  }
}
```

### Markdown

```json
{
  "msgtype": "markdown",
  "markdown": {
    "title": "@title",
    "text": "## @title\n平台: @device_type\n上传时间: @uploaded_at\n安装二维码: @qrcode_url"
  }
}
```

:::note
`title` 只在对话列表中展示，进入会话后看到的是 `text` 字段。7.0 的模板不会执行 Ruby 插值，请只写 `@key` 或 `{{key}}`。
:::

## 结果

钉钉群收到文本或 Markdown 消息，包含标题、平台、安装地址和二维码地址。
