---
sidebar_label: Pro 许可证配置
---

# Pro 许可证配置

Zealot Pro 为你的自托管 Zealot 实例解锁多组织隔离、Linux 平台更快的原生安装包解析、优先支持以及后续持续推出的 Pro 功能。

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

## 3. 激活与自动续订

- **自动激活**：首次启动时，Zealot 会自动激活 License Token 并绑定到当前部署。
- **一个 Token 对应一个部署**：同一个 License Token 同一时间只能在一个 Zealot 部署上使用。
- **自动续订**：激活后，Zealot 会在后台自动续订许可证。短暂的网络中断不会影响 Pro 功能。

正常使用不需要额外配置。

## 4. 订阅到期与降级

订阅到期后，Pro 功能仍可继续使用 14 天宽限期。宽限期结束后，Zealot 会回退到社区版行为：

- 只显示默认组织。其他组织会被隐藏，但不会被删除。
- 仅 Pro 可用的操作（例如新建组织）将不可用。
- 你的应用、发布版本、用户和其他数据都会保留。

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
