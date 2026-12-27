# 变更日志

## 未发布

:::tip

这里罗列的变更是还未发布的列表，代码变更历史：[未发布]

:::

#### 安全

- `Web/API` 锁定用户账号后，该用户的个人访问令牌会立即在 REST 与 GraphQL 请求中失效。
- `Web` 一次性展示的个人访问令牌在离开开发者页面后不再可从浏览器历史中恢复。

#### 新增

- `Web/API` 为开发者账号新增个人访问令牌（Personal Access Token）：可创建多个令牌并添加可选描述、选择权限范围和有效期，支持按令牌单独重新生成或吊销，且仅展示脱敏后的令牌前缀。Zealot Pro 中还可将令牌限定为仅访问指定应用。
- `Web` 账号设置拆分为个人资料、外观、安全与开发者专用页面，并新增账号侧边栏。
- `Web` 在 `/admin` 新增管理控制台概览页，集中展示平台统计、运行环境信息和管理快捷入口，并新增独立的管理侧边栏与账号菜单入口。

#### 修复

- `Web` 修复开启 CSRF 防护时表单登录返回 `422`（CSRF 校验晚于租户回调触发）的问题。
- `Web` 修复在管理后台用户编辑页点击停用、启用或保存修改时，整个编辑页被误替换为列表行的问题。
- `Web` 修复在后台修改网站域名（`site_domain`）后未重启服务时，发出的邮件链接仍指向旧域名/端口的问题。
- `Web` 修复应用活动页的类型与渠道联动筛选：选择渠道时不再清空已选类型，渠道下拉按已选类型过滤，并在已选类型时省略冗余的类型前缀。
- `Web` 修复账号安全页面空表单提交绕过密码校验的问题。

## 7.0.0 (2026-12-26)

详细[代码变更记录][7.0.0]。

#### 安全

- `CVE-2026-85396`（高危）修复应用包解析中的 Zip-Slip 路径穿越漏洞，可能将文件写到临时目录之外并导致远程代码执行。通过将包解析器升级到 `app-info` 3.4.1 修复。感谢 [hackchang](https://github.com/hackchang)。
- `CVE-2026-144268`（高危）修复协作者接口缺失授权的问题，已认证用户可将自己添加为应用管理员。
- `CVE-2026-144269`（中危）修复版本接口缺失授权的问题。
- `CVE-2026-144270`（中危）修复类型接口的授权判断错误，导致可读取不属于自己应用的渠道密钥。
- `CVE-2026-144271`（中危）修复应用接口的授权判断错误，导致 member 用户可创建本无权创建的应用。
- `API` 在应用、类型、渠道、版本、协作者和调试文件上强制执行 fail-closed 授权（`verify_authorized`、`show?` 以及保存前校验）。
- `API` GraphQL 查询现在要求有效的 Bearer Token，携带租户上下文执行 Pundit 授权，并移除无效的字段级授权钩子。
- `API` 修复下载接口密码绕过。
- `API` 调试文件存在性查询（`GET /api/debug_files/exists/binary` 与 `GET /api/debug_files/exists/uuid`）现在强制要求传入 `channel_key`、限定在渠道所属应用范围内，并改用标准序列化结构返回（不再暴露内部原始列）。
- `Web` 全站浏览器控制器默认开启 CSRF 防护（`protect_from_forgery`），仅对非浏览器端点（`/graphql` 与 `POST /udid/retrieve`）保留显式豁免。
- `Web` 强制 `Collaborator`、`Channel`、`Scheme`、`Release`、`DebugFile` 创建后归属键不可变，封堵跨应用协作者篡改与跨类型渠道迁移。
- `Web` 加固 UDID 注册模块：`GET /udid/:udid` 对非系统管理员仅展示无状态 URL 参数，不再查询或泄露 `Device` 与 `AppleTeam` 数据；`POST /udid/:udid/register` 现在要求系统管理员授权。
- `Web` 补全拆解（Teardown）创建时的授权校验，命中已有 checksum 记录时不再覆写原归属用户或应用。
- `Web` 将只读配置与 Demo 模式敏感配置的可编辑性校验下沉到 `Setting` 模型与策略层，封堵 `PATCH /admin/settings/:id` 绕过。
- `Web` 渠道密码不再作为渠道 `/versions`、`/branches`、`/release_types` 页面的访问授权放行条件。
- `Web` 对 Markdown 变更日志渲染结果进行 HTML 净化，修复版本页面的存储型 XSS 风险。
- `Webhook` 通过用安全的载荷构建器与校验器替换内联 `jb` 渲染，修复模板 RCE。

#### 新增

- `Web/API` 新增可插拔的组织架构。社区版运行单个隐式默认组织，Zealot Pro 在此基础上提供多组织工作区以及叠加在应用协作者之上的组织角色（`member`、`developer`、`admin`、`owner`）。
- `Web` 全新界面：应用感知的多级侧边栏、自动面包屑、亮/暗主题设置、响应式移动端表格、应用活动快捷筛选，以及本地化的确认弹窗。
- `Web` 新增日语（`ja`）本地化。
- `Web/API` 新增 Android APK v2/v3 签名校验。
- `Web` 新增 macOS 拆解元数据，调试文件按平台分组，并实时推送拆解元数据更新。
- `Web/API` 应用列表新增范围筛选（全部、活跃、已归档）。
- `Web` 新增网络钩子重试与失败通知。
- `API` 新增 `X-Accel-Buffering` 响应头，抑制下游代理缓冲。
- `Docker` 迁移到 s6-overlay v3，使用原生 s6-rc 监管，并恢复 server 与 worker 服务日志。
- `Docker` Caddy 现在保护存储路径并注入 `X-Accel-Mapping`，实现 sendfile 加速下载。
- `Docker` 备份新增并发控制、实时监控和更快的查询。

#### 修复

- `Web` 修复版本变更日志被渲染为纯文本而非 Markdown 的问题。
- `Web` 兼容旧版 Ruby 哈希风格的 Webhook 模板（`{ event: @event }`）并保留载荷中的反斜杠，同时在 Webhook 校验失败时回滚渠道关联修改。
- `Web` 修复后台服务重启与 SMTP 测试请求缺失 CSRF Token 的问题，限制示例设备与 Apple Key 仅在 Demo 模式生成，并将 UDID 控制器中的 Bootstrap `d-none` 替换为 Tailwind `hidden`。
- `Web` 修复 macOS 拆解页面卡片局部变量以及已登录用户的拆解索引。
- `API` 修复调试文件下载崩溃，并将调试文件上传改为异步。
- `Docker` 修复多数据库 schema 备份。
- `Docker` 修复 s6-rc oneshot 脚本执行以及 user-bundles 弃用问题。

#### 变更

- `Permissions` 遗留的全局 `developer` 账号会在 7.0 首次启动时转换成应用级 `developer` 授权；可用 `zealot:permissions:backfill DRY_RUN=1` 预览，或设置 `ZEALOT_LEGACY_DEVELOPER_BACKFILL=off` 跳过。
- `API` 不兼容变更：使用 `GET /api/debug_files/exists/binary` 或 `GET /api/debug_files/exists/uuid` 的 CI 与崩溃符号化脚本现在必须补传 `channel_key`。
- `Web` 网络钩子现在通过 `WebHookService` 门面执行。
- `API` 版本上传现在通过统一的 `ReleaseUploadService` 解析上下文执行。
- `Development` Ruby 升级到 4.0，Rails 升级到 8.1。
- `Development` 前端迁移到 Vite、Tailwind CSS 和 daisyUI；移除旧的 AdminLTE 样式和未使用的 JavaScript。
- `Development` 移除内置的数据库分析页面。
- `Development` Docker 镜像改用 Alpine 的 musl 原生 gem 构建。

---

查看 `6.x` 及更早版本的变更记录，请访问 [6.x 变更日志](/docs/6/user-guide/changelog)。

[未发布]: https://github.com/tryzealot/zealot/compare/7.0.0...HEAD
[7.0.0]: https://github.com/tryzealot/zealot/compare/6.2.2...7.0.0
