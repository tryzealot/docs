---
sidebar_label: "网络钩子"
---

# 网络钩子（WebHook）

## 适用场景

版本上传、下载或变更日志更新后需要通知外部服务时，配置网络钩子。Zealot 向目标 URL 发送 JSON POST 请求，消息体可以是默认的事件摘要，也可以按 Slack、Discord、飞书、钉钉、企业微信等服务的格式自定义。各服务的模板见 [Slack](/docs/next/user-guide/webhooks/slack)、[Discord](/docs/next/user-guide/webhooks/discord)、[飞书](/docs/next/user-guide/webhooks/feishu)、[钉钉](/docs/next/user-guide/webhooks/dingtalk) 和 [企业微信](/docs/next/user-guide/webhooks/wecom)。

7.0 有三个网络钩子入口：

| 入口 | 位置 | 能做什么 |
| --- | --- | --- |
| 渠道网络钩子卡片 | 渠道详情页的网络钩子卡片（网络钩子记录位于 `/channels/:id/web_hooks`），含「已启用」「共享」「新建」三个标签 | 新建；启用或停用共享网络钩子；测试；删除当前渠道拥有的网络钩子 |
| 应用网络钩子页面（7.0 新增） | `/apps/:app_id/web_hooks`，应用上下文侧边栏 | 新建、编辑、删除、测试；渠道多选只限当前应用 |
| 全局管理页 | 系统管理 → 网络钩子（`/admin/web_hooks`），见[管理设置](/docs/next/user-guide/administrator/settings) | 仅系统管理员可查看全部、编辑、删除；不能新建或测试 |

全局管理页为空时会提示从应用渠道里新建网络钩子。

社区版里所有应用都属于隐式的 `Default` 组织。管理权限来自[应用协作者](/docs/next/user-guide/collaborators)授权、系统管理员，或在 `Pro` 中的组织角色；多组织和组织角色属于 `Pro`，详见[组织与角色](/docs/next/user-guide/organizations)。未登录且开启访客模式的用户按 `guest` 处理，只有只读权限；系统管理员拥有全部权限。完整规则见[权限矩阵](/docs/next/user-guide/administrator/permissions)。

## 前提

- 目标应用已创建且未归档。归档应用是只读的，创建、更新、删除和测试网络钩子都会被拒绝；要继续修改请先[恢复归档](/docs/next/user-guide/apps/archive)。
- 你持有目标应用的 `developer` 或更高授权，或者是系统管理员（或拥有专业版组织角色）。
- 接收端有可访问的 URL，并能处理 `Content-Type: application/json` 的 POST 请求。
- 全局管理页只对系统管理员开放，而且只能编辑或删除已有网络钩子；新建要从应用或渠道里进行。

## 步骤

1. 从侧边栏进入应用，再打开[方案与渠道](/docs/next/user-guide/apps/schemes-channels)中的目标渠道。渠道详情页的网络钩子卡片有「已启用」「共享」「新建」三个标签；也可以从应用侧边栏打开「网络钩子」进入 `/apps/:app_id/web_hooks`。新建和编辑都使用覆盖当前页面的弹窗表单，保存后列表自动更新。
2. 在 `New` 标签或应用页面的 `新建网络钩子` 中填写字段（见下表）。渠道表单固定为当前渠道；应用表单可以勾选多个渠道，至少要选一个。
3. 保存后，渠道卡片的「启用」列出当前渠道的网络钩子，「共享」 列出其他渠道共享过来的网络钩子；应用页面列出该应用下所有网络钩子。系统管理员可以在全局管理页查看和编辑全部网络钩子。
4. 需要验证时，从行内的测试下拉菜单选择一个事件名发送测试事件。测试会立即入队，使用渠道中最新版本；渠道没有版本时使用示例版本 `Example App`、`1.0.0`、build `5`。测试不要求对应事件开关已打开。应用页面的测试使用网络钩子的第一个关联渠道，渠道页面的测试使用当前渠道。
5. 不再需要通知时，在应用页面编辑或删除；在渠道卡片可以删除当前渠道拥有的网络钩子，或对共享网络钩子执行停用、启用。归档应用不允许以上任何写操作。

## 字段说明

| 字段 | 含义 |
| --- | --- |
| `URL` | 接收通知的地址，必填 |
| `Body`（消息体） | 自定义 JSON 对象模板；留空则发送默认消息体 |
| `启用的渠道` | 决定哪些渠道会触发该网络钩子；应用表单可多选，至少选一个 |
| `upload_events` | 构建上传并解析成功后触发 |
| `download_events` | 用户真正下载安装包时触发，版本详情展示和密码校验不触发 |
| `changelog_events` | 变更日志事件；7.0 没有生产触发，只用于测试 |

## 事件

| 事件 | 触发时机 |
| --- | --- |
| `upload_events` | 构建上传并解析成功 |
| `download_events` | 实际下载安装包，包括历史版本；打开详情页或输入密码不算下载 |
| `changelog_events` | 语义上是变更日志更新；7.0 中只有测试按钮会发送，没有生产触发 |

:::note
`changelog_events` 可以勾选和单独测试，但不要依赖它做自动化通知。
:::

## 默认消息体

`Body` 留空时，Zealot 直接生成下面的 JSON 对象：

```ruby
{
  event: @event,
  username: @username,
  email: @email,
  title: @title,
  name: @app_name,
  app_name: @app_name,
  device_type: @device_type,
  release_type: @release_type,
  release_version: @release_version,
  build_version: @build_version,
  size: @file_size,
  branch: @branch,
  source: @source,
  changelog: @changelog,
  release_url: @release_url,
  install_url: @install_url,
  icon_url: @icon_url,
  qrcode_url: @qrcode_url,
  ci_url: @ci_url,
  uploaded_at: @uploaded_at
}
```

输出示例：

```json
{
  "event": "upload_events",
  "username": "foobar",
  "email": "foobar@example.com",
  "title": "Zealot 上传了 1.0.0 版本",
  "name": "Zealot 样例 iOS 内测版",
  "app_name": "Zealot 样例 iOS 内测版",
  "device_type": "iOS",
  "release_type": "adhoc",
  "release_version": "1.0.0",
  "build_version": "1",
  "size": "30 MB",
  "branch": "develop",
  "source": "API",
  "changelog": "- 新增了 A 功能\n- 修复了 B 问题\n- 发布 1.0.0 版本",
  "release_url": "https://zealot.example.com/apps/x3gd/100",
  "install_url": "https://zealot.example.com/api/apps/download/12354",
  "icon_url": "https://zealot.example.com/api/apps/icon.png",
  "qrcode_url": "https://zealot.example.com/api/apps/354/qrcode",
  "ci_url": "https://github.com/tryzealot/zealot/actions/runs/some-id",
  "uploaded_at": "2019-12-30 11:33:00"
}
```

## 自定义消息体 {#custom-payload}

自定义 `Body` 必须是合法的 JSON 对象。用 `@key` 或 `{{key}}` 插入变量，插入前会对值做 JSON 转义，替换后整段文本必须仍能解析为 JSON 对象。可用变量：

```text
event username email title name app_name device_type release_version build_version file_size changelog release_url install_url icon_url qrcode_url uploaded_at ci_url branch source release_type size
```

`name` 和 `app_name` 都取应用名，`size` 和 `file_size` 都取文件大小。模板里没有 Ruby 插值、ERB 或条件逻辑；不在上面的变量不会被替换。

:::note
`@key` 会替换模板中所有出现的位置。如果变量名后面紧跟其他字母，改用 `{{key}}` 可以避免歧义。
:::

## 投递与失败

`WebHookService` 找出启用了对应事件的网络钩子，交给 `AppWebHookJob` 在 `webhook` 队列里以 `Content-Type: application/json` 发送 POST。非 2xx 响应会抛出 `Faraday::Error`，最多重试 3 次，间隔按指数退避增长。最终失败时，触发操作的用户会收到站内通知，其中包含 URL 和错误信息。URL 或版本缺失会直接中止并通知；访客下载时没有用户可通知，`username` 为 `guest`。

## 结果

目标服务收到对应事件的 JSON 通知，渠道卡片的「启用」 / 「共享」 标签反映当前渠道的启用与共享状态，系统管理员在全局管理页能看到所有网络钩子。
