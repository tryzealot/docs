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

## 3. 自动激活、实例绑定与后台续约

- **自动激活**：首次携带 `ZEALOT_PRO_LICENSE` 启动时，Zealot 会自动校验签名并将该 License Token 绑定到当前实例。
- **单实例绑定**：每个 Pro License Token 同一时间仅绑定一个活跃的 Zealot 实例。实例标识默认由 `SECRET_KEY_BASE` 确定性派生，因此正常的容器升级和重建不会导致实例标识变化。
- **离线租约与自动续约**：激活后，Zealot 会在本地缓存一份短期签名租约，并在后台按日自动刷新。短暂的网络波动不会影响 Pro 功能的正常使用。

## 4. 常用可选环境变量

绝大多数部署只需要配置 `ZEALOT_PRO_LICENSE`。如有需要，还可以通过以下环境变量进行微调：

| 变量名                      | 说明                                                                                                         | 默认值                    |
| --------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------- |
| `ZEALOT_PRO_LICENSE`        | 购买确认页或确认邮件中获取的签名 License Token。                                                             | 启用 Pro 必填             |
| `ZEALOT_PRO_INSTANCE_NAME`  | 便于识别的实例名称（例如 `prod-ap-northeast`）。                                                             | —                         |
| `ZEALOT_PRO_SUB_GRACE_DAYS` | 订阅到期后的宽限天数，超过后 Pro 专属功能会平滑降级。                                                        | `14`                      |
| `ZEALOT_PRO_REFRESH_CRON`   | 后台自动刷新租约的 Cron 表达式。                                                                             | `0 3 * * *`               |

## 5. 服务器迁移与到期说明

### 迁移到新服务器

如果你将 Zealot 迁移至新服务器并更换了 `SECRET_KEY_BASE`，新实例激活时会因已绑定旧实例而被拒绝。请使用购买邮箱通过[联系页面](/contact)解绑旧实例并获取新的 License Token。

### 订阅到期与平滑降级

Pro 订阅到期后，系统仍会在 14 天宽限期内保持正常运行。宽限期结束后，Pro 专属功能会平滑回退到 Community 社区版行为，不会删除你已有的应用、发布版本或用户数据。
