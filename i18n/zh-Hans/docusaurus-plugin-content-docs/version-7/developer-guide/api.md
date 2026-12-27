# API 接口

Zealot 提供提供开发接口服务可用于控制应用、调试文件、用户和其他资源的增删改查。

目前接口划分为两个版本：`REST API` 和 `GraphQL`

## REST API

这是 Zealot 当前的核心接口版本是 `1.x`，需要注意的是接口无需显性传递版本参数。

[查看接口文档](/api/v1)。

### 接口认证 {#authentication}

在 **账号 → 开发者** 中创建个人访问令牌并选择 **REST API** 权限范围，通过 `Authorization` 请求头发送令牌：

```text
Authorization: Bearer YOUR_TOKEN
```

为兼容旧集成，仍支持 `token` 查询参数，但推荐使用请求头方式。读取请求需要 `api:read`，写入请求需要 `api:write`；已吊销、已过期或所属用户已被锁定的令牌会被拒绝并返回 `401`。

> 示例：`curl -H "Authorization: Bearer YOUR_TOKEN" https://YOUR_ZEALOT_URL/api/users/me`

## GraphQL

GraphGL 接口也在逐步开发中，虽然已经开发了很久很久也没有完成 100% 覆盖所有功能。
