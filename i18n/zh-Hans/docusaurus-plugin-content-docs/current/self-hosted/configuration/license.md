---
sidebar_label: Pro 许可证配置
---

# Pro 许可证配置

Zealot Pro 为你的自托管 Zealot 实例解锁多组织隔离、Linux 平台更快的原生安装包解析、优先支持以及后续持续推出的 Pro 功能。

:::tip 在哪里体验

在[托管 Pro demo](https://tryzealot.ews.im)上体验 Zealot Pro，或使用免费自托管的[社区版](/docs/next/self-hosted)。

:::

## 1. 获取 License Token

在 [价格方案](/pricing) 页面完成购买后：

- 支付确认页会立即展示你的 **License Token**。
- 系统同时会向你的购买邮箱发送一封确认邮件，30 天内可通过邮件中的专属链接在 [管理许可证](/claim) 页面随时查看 License Token、订阅状态和历史订单。

## 2. 配置 `ZEALOT_PRO_LICENSE`

在部署环境中添加 `ZEALOT_PRO_LICENSE` 环境变量并重启 Zealot 即可生效。

### Docker Compose

```yaml
services:
  zealot:
    image: ghcr.io/tryzealot/zealot:latest
    environment:
      ZEALOT_PRO_LICENSE: "your_license_token_here"
```

### `.env` 文件

```bash
ZEALOT_PRO_LICENSE=your_license_token_here
```

重启服务使配置生效：

```bash
docker compose up -d
```

### 支持的 Docker 安装与升级路径

商用支持路径是官方 Docker 镜像。

- **全新社区版**：按上文设置 `ZEALOT_PRO_LICENSE` 后启动容器。启动时 Zealot 会安装 Pro gem、执行 Pro 数据库迁移并激活许可证。
- **已有社区版部署**：先将部署升级到 Zealot 7.0，再设置 `ZEALOT_PRO_LICENSE` 并重启。Pro 迁移会回填默认组织和成员关系；已有应用、用户、协作者和全局角色会保留。

手工源码安装仅为尽力而为，不属于商用支持承诺。

如果在 Pro 中使用组织子域名，规范的 `ZEALOT_DOMAIN` 主站域名、真实通配 DNS/TLS 与保留 `Host` 头的反向代理是必要前提；见[环境变量](/docs/next/self-hosted/configuration/environment-variables)与[组织与角色](/docs/next/user-guide/organizations)。

## 3. 激活与自动续订

- **自动激活**：首次启动时，Zealot 会自动激活 License Token 并绑定到当前部署。
- **一个 Token 对应一个部署**：同一个 License Token 同一时间只能在一个 Zealot 部署上使用。
- **自动续订**：激活后，Zealot 会在后台自动续订许可证。短暂的网络中断不会影响 Pro 功能。

正常使用不需要额外配置。

## 4. 订阅到期与降级

授权状态取决于 License Token 对应的 Paddle 订阅状态：

- **`trialing` 或 `active`**：保有 Pro 授权，所有 Pro 功能可用。
- **`canceled` 或 `paused`**：失去 Pro 授权。服务器在线时，部署会在下一次成功的每日许可证刷新后降级为社区版行为，最多 24 小时；服务器离线时，Pro 功能最多可用到当前 14 天租约快照到期，届时部署会降级。
- **`past_due`**：授权保留到计费周期结束后再加 14 天，留出修复付款失败的时间。

降级后，Zealot 会回退到社区版行为：

- 只显示默认组织。其他组织会被隐藏但不会被删除；既有非默认 slug 或子域名返回 404（系统管理员仍可跨组织访问）。
- 仅 `Pro` 可用的操作（例如新建组织）将不可用。组织成员关系与角色会被忽略，授权回退到归一化后的全局角色。
- 你的应用、发布版本、用户、组织、成员关系和其他数据都会保留。
- 重新激活后无需迁移即可恢复组织、路由和角色。

### 主动停用 Pro

如需主动停用 Pro，移除 `ZEALOT_PRO_LICENSE` 并重启 Zealot 即可。环境变量是权威开关：即使磁盘上存在缓存租约，Pro 也会被停用，所有已有数据都会保留。重新添加有效 License Token 并重启即可恢复 Pro（缓存租约仍有效时恢复同一绑定租约）。

安装期 Pro 组件（例如原生安装包解析器）会保持加载，直到容器被重建或在没有有效许可证的情况下重新安装。

## 5. 续费

可以在[管理许可证](/claim)页面或购买邮件中的链接续费。付款成功后，Pro 功能会自动恢复，不需要更换 License Token，也不需要重新激活。

如果一天内 Pro 没有恢复，请重启 Zealot 服务。如果仍未恢复，请使用购买邮箱通过[联系页面](/contact)联系我们。

## 6. 迁移到新服务器

一个 License Token 只绑定一个部署。如果将 Zealot 迁移到新服务器或更换了部署身份，新部署会被拒绝，直到旧绑定被清除。

请使用购买邮箱通过[联系页面](/contact)解绑旧部署，并获取新的 License Token。旧部署会在下一次许可证检查时停止使用 Pro。

## 7. 常见问题

| 现象 | 处理方式 |
| --- | --- |
| 付款失败后 Pro 停止工作 | 在[管理许可证](/claim)页面查看订阅状态。付款成功后 Pro 会恢复。 |
| 续费后 Pro 没有恢复 | 重启 Zealot 服务。如果仍未恢复，请联系我们。 |
| 更换服务器后 Pro 停止工作 | License Token 仍绑定在旧部署上。请联系我们解绑并获取新 Token。 |
| 两个部署共用同一个 Token | 同一时间只有一个部署能使用该 Token。请为每个部署申请独立的 Token。 |
