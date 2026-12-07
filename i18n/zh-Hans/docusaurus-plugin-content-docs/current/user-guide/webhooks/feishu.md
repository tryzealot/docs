# 飞书

## 适用场景

飞书群已经添加自定义机器人，需要收到 Zealot 的版本通知。机器人配置见[飞书自定义机器人](https://open.feishu.cn/document/ukTMukTMukTM/ucTM5YjL3ETO24yNxkjN)。

## 前提

- 已在飞书群添加自定义机器人并拿到网络钩子URL。
- 由于飞书的接收限制，建议同时配置关键词或 IP 地址白名单。
- 目标应用未归档，且你有该应用的 `developer` 或更高权限，或者是系统管理员。通用配置见 [网络钩子主文档](/docs/next/user-guide/webhooks)。

## 步骤

1. 在应用或渠道页面新建网络钩子（新建和编辑都是弹窗表单），把飞书机器人的 URL 填入 `URL`。
2. 从下方复制 `text` 或 `interactive` 模板到 `Body`；留空会发送默认 JSON，飞书不会按机器人消息渲染。
3. 勾选目标渠道与事件后保存；至少选择一个渠道。
4. 用测试下拉菜单发送 `upload_events`，确认群里收到消息。

## 消息体模板

模板使用 `@key` 或 `{{key}}` 占位符。

### 文本

```json
{
  "msg_type": "text",
  "text": {
    "content": "@title\n\n安装地址: @install_url\n上传时间: @uploaded_at"
  }
}
```

### 卡片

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
              "content": "**平台**\n@device_type"
            }
          },
          {
            "is_short": true,
            "text": {
              "tag": "lark_md",
              "content": "**版本**\n@release_version (@build_version)"
            }
          },
          {
            "is_short": true,
            "text": {
              "tag": "lark_md",
              "content": "**上传者**\n@username"
            }
          },
          {
            "is_short": true,
            "text": {
              "tag": "lark_md",
              "content": "**上传时间**\n@uploaded_at"
            }
          }
        ]
      },
      {
        "tag": "div",
        "text": {
          "tag": "lark_md",
          "content": "**变更历史**\n@changelog"
        }
      },
      {
        "tag": "action",
        "actions": [
          {
            "tag": "button",
            "text": {
              "tag": "lark_md",
              "content": "版本详情"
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
卡片只支持部分 Markdown 语法，外链图片不会展示。7.0 的模板不会执行 Ruby 插值，请只写 `@key` 或 `{{key}}`。
:::

## 结果

飞书群收到文本消息或可点击版本详情的卡片，内容包含平台、版本、上传者和变更日志。
